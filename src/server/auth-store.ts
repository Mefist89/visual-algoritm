import crypto from "node:crypto";
import { cookies } from "next/headers";
import { AuthDatabase, SafeUser, SchoolClass, UserRecord, UserRole } from "@/core/auth-types";
import { isServerlessEphemeralEnv, readJsonFileSafe, writeJsonFileSafe } from "@/server/storage-path";

const AUTH_FILENAME = "auth-data.json";
export const SESSION_COOKIE_NAME = "eduka_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days
const FALLBACK_SERVERLESS_SECRET =
  process.env.EDUKA_SESSION_SECRET || "eduka-web-2-serverless-session-hmac-key-2026";

let memoryAuthDb: AuthDatabase | null = null;

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, actualSalt, 64).toString("hex");
  return { salt: actualSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function createInitialDatabase(): AuthDatabase {
  const { salt, hash } = hashPassword("admin123");
  const now = new Date().toISOString();
  return {
    sessionSecret: crypto.randomBytes(32).toString("hex"),
    users: [
      {
        id: "user-admin-root",
        username: "admin",
        fullName: "Главный Администратор",
        role: "admin",
        classId: null,
        createdBy: "system",
        createdAt: now,
        passwordSalt: salt,
        passwordHash: hash
      }
    ],
    classes: []
  };
}

export function readAuthDb(): AuthDatabase {
  const fromDisk = readJsonFileSafe<AuthDatabase>(AUTH_FILENAME);
  if (fromDisk && fromDisk.sessionSecret && Array.isArray(fromDisk.users) && Array.isArray(fromDisk.classes)) {
    if (!fromDisk.users.some((u) => u.role === "admin")) {
      const init = createInitialDatabase();
      fromDisk.users.unshift(init.users[0]);
      writeJsonFileSafe(AUTH_FILENAME, fromDisk);
    }
    memoryAuthDb = fromDisk;
    return fromDisk;
  }

  if (memoryAuthDb) {
    return memoryAuthDb;
  }

  const init = createInitialDatabase();
  memoryAuthDb = init;
  writeJsonFileSafe(AUTH_FILENAME, init);
  return init;
}

export function writeAuthDb(db: AuthDatabase): void {
  memoryAuthDb = db;
  writeJsonFileSafe(AUTH_FILENAME, db);
}

function getSigningSecret(db: AuthDatabase): string {
  if (process.env.EDUKA_SESSION_SECRET) return process.env.EDUKA_SESSION_SECRET;
  if (isServerlessEphemeralEnv()) return FALLBACK_SERVERLESS_SECRET;
  return db.sessionSecret;
}

export function toSafeUser(user: UserRecord, classes: SchoolClass[]): SafeUser {
  const cls = user.classId ? classes.find((c) => c.id === user.classId) : null;
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
    classId: user.classId,
    className: cls ? cls.name : null,
    createdBy: user.createdBy,
    createdAt: user.createdAt
  };
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadB64).digest("hex");
}

export function createSessionToken(userOrId: string | SafeUser): string {
  const db = readAuthDb();
  let safeUser: SafeUser | null = null;
  let userId: string;

  if (typeof userOrId === "string") {
    userId = userOrId;
    const found = db.users.find((u) => u.id === userId);
    if (found) safeUser = toSafeUser(found, db.classes);
  } else {
    userId = userOrId.id;
    safeUser = userOrId;
  }

  const payload = {
    uid: userId,
    user: safeUser || undefined,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(payloadB64, getSigningSecret(db));
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SafeUser | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const db = readAuthDb();
  const expectedSig = signPayload(payloadB64, getSigningSecret(db));
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      uid: string;
      user?: SafeUser;
      exp: number;
    };
    if (!parsed.uid || Date.now() > parsed.exp) return null;
    const user = db.users.find((u) => u.id === parsed.uid);
    if (user) {
      return toSafeUser(user, db.classes);
    }
    // Serverless cold-start fallback: trust the HMAC-signed SafeUser embedded in the cookie
    if (parsed.user && parsed.user.id === parsed.uid && parsed.user.role) {
      return parsed.user;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getCurrentSessionUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function authenticateCredentials(username: string, password: string): SafeUser | null {
  const cleanLogin = username.trim().toLowerCase();
  if (!cleanLogin || !password) return null;
  const db = readAuthDb();
  const user = db.users.find((u) => u.username.toLowerCase() === cleanLogin);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordSalt, user.passwordHash)) return null;
  return toSafeUser(user, db.classes);
}

function validateUsernameAndPassword(username: string, password: string, fullName: string): string | null {
  const cleanName = fullName.trim();
  const cleanUser = username.trim();
  if (cleanName.length < 2 || cleanName.length > 80) {
    return "ФИО должно содержать от 2 до 80 символов.";
  }
  if (!/^[a-zA-Z0-9._-]{3,32}$/.test(cleanUser)) {
    return "Логин должен содержать 3–32 символа (латиница, цифры, точки, дефисы, подчёркивания).";
  }
  if (password.length < 4 || password.length > 64) {
    return "Пароль должен содержать от 4 до 64 символов.";
  }
  return null;
}

export function registerUserManual(params: {
  actor: SafeUser;
  role: UserRole;
  fullName: string;
  username: string;
  password: string;
  classId?: string | null;
}): { ok: true; user: SafeUser } | { ok: false; error: string; status: number } {
  const { actor, role, fullName, username, password, classId } = params;

  // Enforce strict role hierarchy:
  // - Only admin can register teachers
  // - Teachers (or admin) can register students
  if (role === "admin") {
    return { ok: false, error: "Нельзя создавать дополнительных администраторов.", status: 403 };
  }
  if (role === "teacher" && actor.role !== "admin") {
    return { ok: false, error: "Только администратор может регистрировать учителей.", status: 403 };
  }
  if (role === "student" && actor.role !== "teacher" && actor.role !== "admin") {
    return { ok: false, error: "Только учитель может регистрировать учеников.", status: 403 };
  }

  const validationErr = validateUsernameAndPassword(username, password, fullName);
  if (validationErr) {
    return { ok: false, error: validationErr, status: 400 };
  }

  const db = readAuthDb();
  const cleanLogin = username.trim().toLowerCase();
  if (db.users.some((u) => u.username.toLowerCase() === cleanLogin)) {
    return { ok: false, error: `Логин "${username.trim()}" уже занят.`, status: 409 };
  }

  let resolvedClassId: string | null = null;
  if (role === "student") {
    const cleanClassId = classId ? classId.trim() : "";
    if (!cleanClassId) {
      if (actor.role !== "admin") {
        return { ok: false, error: "Выберите класс для ученика.", status: 400 };
      }
      resolvedClassId = null;
    } else {
      const cls = db.classes.find((c) => c.id === cleanClassId);
      if (!cls) {
        return { ok: false, error: "Указанный класс не найден.", status: 404 };
      }
      if (actor.role === "teacher" && cls.teacherId !== actor.id) {
        return { ok: false, error: "Вы можете добавлять учеников только в свои классы.", status: 403 };
      }
      resolvedClassId = cls.id;
    }
  }

  const { salt, hash } = hashPassword(password);
  const newUser: UserRecord = {
    id: `user-${role}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    username: username.trim(),
    fullName: fullName.trim(),
    role,
    classId: resolvedClassId,
    createdBy: actor.id,
    createdAt: new Date().toISOString(),
    passwordSalt: salt,
    passwordHash: hash
  };

  db.users.push(newUser);
  writeAuthDb(db);
  return { ok: true, user: toSafeUser(newUser, db.classes) };
}

export function createSchoolClass(
  actor: SafeUser,
  name: string,
  description = "",
  ownerTeacherId?: string
): { ok: true; schoolClass: SchoolClass } | { ok: false; error: string; status: number } {
  if (actor.role !== "teacher" && actor.role !== "admin") {
    return { ok: false, error: "Только учитель может создавать классы.", status: 403 };
  }
  const cleanName = name.trim();
  if (cleanName.length < 1 || cleanName.length > 40) {
    return { ok: false, error: "Название класса должно содержать от 1 до 40 символов.", status: 400 };
  }

  const db = readAuthDb();
  let resolvedTeacherId = actor.id;
  if (actor.role === "admin" && ownerTeacherId && ownerTeacherId.trim()) {
    const teacherExists = db.users.find(
      (u) => u.id === ownerTeacherId.trim() && (u.role === "teacher" || u.role === "admin")
    );
    if (!teacherExists) {
      return { ok: false, error: "Выбранный учитель не найден.", status: 404 };
    }
    resolvedTeacherId = teacherExists.id;
  }

  const duplicate = db.classes.find(
    (c) => c.teacherId === resolvedTeacherId && c.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, error: `Класс "${cleanName}" уже существует.`, status: 409 };
  }

  const newClass: SchoolClass = {
    id: `cls-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    name: cleanName,
    description: description.trim().slice(0, 140),
    teacherId: resolvedTeacherId,
    createdAt: new Date().toISOString()
  };

  db.classes.push(newClass);
  writeAuthDb(db);
  return { ok: true, schoolClass: newClass };
}

export function deleteSchoolClass(
  actor: SafeUser,
  classId: string
): { ok: true } | { ok: false; error: string; status: number } {
  const db = readAuthDb();
  const cls = db.classes.find((c) => c.id === classId);
  if (!cls) {
    return { ok: false, error: "Класс не найден.", status: 404 };
  }
  if (actor.role !== "admin" && cls.teacherId !== actor.id) {
    return { ok: false, error: "Нет прав для удаления чужого класса.", status: 403 };
  }

  db.classes = db.classes.filter((c) => c.id !== classId);
  // Unassign students from deleted class
  db.users.forEach((u) => {
    if (u.classId === classId) u.classId = null;
  });
  writeAuthDb(db);
  return { ok: true };
}

export function updateUserManual(
  actor: SafeUser,
  targetUserId: string,
  updates: { fullName?: string; password?: string; classId?: string | null }
): { ok: true; user: SafeUser } | { ok: false; error: string; status: number } {
  const db = readAuthDb();
  const target = db.users.find((u) => u.id === targetUserId);
  if (!target) {
    return { ok: false, error: "Пользователь не найден.", status: 404 };
  }

  if (actor.role === "teacher") {
    const ownedClassIds = new Set(db.classes.filter((c) => c.teacherId === actor.id).map((c) => c.id));
    const isMyStudent =
      target.role === "student" &&
      (target.createdBy === actor.id || (target.classId !== null && ownedClassIds.has(target.classId)));
    if (!isMyStudent) {
      return { ok: false, error: "Вы можете изменять только своих учеников.", status: 403 };
    }
  } else if (actor.role !== "admin") {
    return { ok: false, error: "Недостаточно прав.", status: 403 };
  }

  if (updates.fullName !== undefined) {
    const clean = updates.fullName.trim();
    if (clean.length < 2 || clean.length > 80) {
      return { ok: false, error: "ФИО должно содержать от 2 до 80 символов.", status: 400 };
    }
    target.fullName = clean;
  }

  if (updates.password !== undefined && updates.password.length > 0) {
    if (updates.password.length < 4 || updates.password.length > 64) {
      return { ok: false, error: "Новый пароль должен содержать от 4 до 64 символов.", status: 400 };
    }
    const { salt, hash } = hashPassword(updates.password);
    target.passwordSalt = salt;
    target.passwordHash = hash;
  }

  if (updates.classId !== undefined && target.role === "student") {
    if (updates.classId === null || updates.classId === "") {
      target.classId = null;
    } else {
      const cls = db.classes.find((c) => c.id === updates.classId);
      if (!cls) return { ok: false, error: "Класс не найден.", status: 404 };
      if (actor.role === "teacher" && cls.teacherId !== actor.id) {
        return { ok: false, error: "Нельзя перевести ученика в чужой класс.", status: 403 };
      }
      target.classId = cls.id;
    }
  }

  writeAuthDb(db);
  return { ok: true, user: toSafeUser(target, db.classes) };
}

export function deleteUserManual(
  actor: SafeUser,
  targetUserId: string
): { ok: true } | { ok: false; error: string; status: number } {
  const db = readAuthDb();
  const target = db.users.find((u) => u.id === targetUserId);
  if (!target) {
    return { ok: false, error: "Пользователь не найден.", status: 404 };
  }
  if (target.id === actor.id || target.role === "admin") {
    return { ok: false, error: "Нельзя удалить учётную запись администратора.", status: 403 };
  }

  if (actor.role === "teacher") {
    const ownedClassIds = new Set(db.classes.filter((c) => c.teacherId === actor.id).map((c) => c.id));
    const isMyStudent =
      target.role === "student" &&
      (target.createdBy === actor.id || (target.classId !== null && ownedClassIds.has(target.classId)));
    if (!isMyStudent) {
      return { ok: false, error: "Вы можете удалять только своих учеников.", status: 403 };
    }
  } else if (actor.role !== "admin") {
    return { ok: false, error: "Недостаточно прав.", status: 403 };
  }

  db.users = db.users.filter((u) => u.id !== targetUserId);
  writeAuthDb(db);
  return { ok: true };
}

function normalizeClassKey(name: string): string {
  return name.replace(/\s+/g, "").toLowerCase();
}

function formatClassName(name: string): string {
  const collapsed = name.trim().replace(/\s+/g, " ");
  // Compact standard school class codes like "7 а" -> "7А", "10 b" -> "10B"
  const shortClass = collapsed.match(/^(\d{1,2})\s*([a-zA-Zа-яА-ЯёЁăâîșțĂÂÎȘȚ]{1,2})$/u);
  if (shortClass) {
    return `${shortClass[1]}${shortClass[2].toUpperCase()}`;
  }
  return collapsed;
}

export function listPublicClassNames(): string[] {
  const db = readAuthDb();
  return Array.from(new Set(db.classes.map((c) => c.name))).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
  );
}

export function quickSignInStudent(
  fullName: string,
  className: string
): { ok: true; user: SafeUser; isNew: boolean } | { ok: false; error: string; status: number } {
  const cleanName = fullName.trim().replace(/\s+/g, " ");
  if (cleanName.length < 2 || cleanName.length > 80) {
    return { ok: false, error: "Имя и фамилия должны содержать от 2 до 80 символов.", status: 400 };
  }

  const formattedClass = formatClassName(className);
  if (formattedClass.length < 1 || formattedClass.length > 40) {
    return { ok: false, error: "Укажите класс (например, 7А).", status: 400 };
  }

  const db = readAuthDb();
  const classKey = normalizeClassKey(formattedClass);

  // Find existing class ignoring whitespace & case, or create automatically
  let cls = db.classes.find((c) => normalizeClassKey(c.name) === classKey);
  let dbChanged = false;

  if (!cls) {
    const defaultOwner =
      db.users.find((u) => u.role === "teacher") ||
      db.users.find((u) => u.role === "admin");
    cls = {
      id: `cls-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
      name: formattedClass,
      description: "",
      teacherId: defaultOwner ? defaultOwner.id : "user-admin-root",
      createdAt: new Date().toISOString()
    };
    db.classes.push(cls);
    dbChanged = true;
  }

  // Reuse existing student with the same name in the same class to preserve progress
  const nameKey = cleanName.toLowerCase();
  const existing = db.users.find(
    (u) =>
      u.role === "student" &&
      u.classId === cls!.id &&
      u.fullName.trim().replace(/\s+/g, " ").toLowerCase() === nameKey
  );

  if (existing) {
    if (dbChanged) writeAuthDb(db);
    return { ok: true, user: toSafeUser(existing, db.classes), isNew: false };
  }

  // Create a new local student record automatically
  const randSuffix = crypto.randomBytes(3).toString("hex");
  const autoUsername = `st_${Date.now().toString(36)}_${randSuffix}`;
  const { salt, hash } = hashPassword(crypto.randomBytes(16).toString("hex"));

  const newUser: UserRecord = {
    id: `user-student-${Date.now()}-${randSuffix}`,
    username: autoUsername,
    fullName: cleanName,
    role: "student",
    classId: cls.id,
    createdBy: "quick-login",
    createdAt: new Date().toISOString(),
    passwordSalt: salt,
    passwordHash: hash
  };

  db.users.push(newUser);
  writeAuthDb(db);
  return { ok: true, user: toSafeUser(newUser, db.classes), isNew: true };
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS
};
