import { SafeUser } from "@/core/auth-types";
import { InterpreterId, LevelProgressRecord } from "@/core/types";

const STUDENT_KEY = "eduka_saved_student_v1";
const STAFF_KEY = "eduka_saved_staff_v1";
const PROGRESS_PREFIX = "eduka_progress_v1:";

export interface SavedStudentProfile {
  fullName: string;
  className: string;
}

export interface SavedStaffCredentials {
  username: string;
  password: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadSavedStudentProfile(): SavedStudentProfile | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.fullName === "string" && typeof parsed?.className === "string") {
      return { fullName: parsed.fullName, className: parsed.className };
    }
  } catch {}
  return null;
}

export function saveStudentProfile(profile: SavedStudentProfile): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STUDENT_KEY, JSON.stringify(profile));
  } catch {}
}

export function clearSavedStudentProfile(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STUDENT_KEY);
  } catch {}
}

export function loadSavedStaffCredentials(): SavedStaffCredentials | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(STAFF_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.username === "string" && typeof parsed?.password === "string") {
      return { username: parsed.username, password: parsed.password };
    }
  } catch {}
  return null;
}

export function saveStaffCredentials(creds: SavedStaffCredentials): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STAFF_KEY, JSON.stringify(creds));
  } catch {}
}

export function clearSavedStaffCredentials(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STAFF_KEY);
  } catch {}
}

export function getUserProgressStorageKey(user: SafeUser): string {
  if (user.role === "student") {
    const nameKey = user.fullName.trim().replace(/\s+/g, " ").toLowerCase();
    const clsKey = (user.className || "").replace(/\s+/g, "").toLowerCase();
    return `${PROGRESS_PREFIX}student:${clsKey}:${nameKey}`;
  }
  return `${PROGRESS_PREFIX}${user.role}:${user.username.toLowerCase()}`;
}

export function loadLocalUserProgress(user: SafeUser): Record<string, LevelProgressRecord> {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(getUserProgressStorageKey(user));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed as Record<string, LevelProgressRecord>;
    }
  } catch {}
  return {};
}

export function mergeProgressMaps(
  a: Record<string, LevelProgressRecord>,
  b: Record<string, LevelProgressRecord>
): Record<string, LevelProgressRecord> {
  const out: Record<string, LevelProgressRecord> = { ...a };
  for (const [levelId, rec] of Object.entries(b)) {
    const prev = out[levelId];
    if (!prev) {
      out[levelId] = rec;
    } else {
      out[levelId] = {
        levelId,
        stars: Math.max(prev.stars || 0, rec.stars || 0),
        bestSteps: Math.min(prev.bestSteps || 9999, rec.bestSteps || 9999),
        bestLines: Math.min(prev.bestLines || 9999, rec.bestLines || 9999),
        completedAt: rec.completedAt > prev.completedAt ? rec.completedAt : prev.completedAt
      };
    }
  }
  return out;
}

export function saveLocalUserProgressMap(
  user: SafeUser,
  progress: Record<string, LevelProgressRecord>
): Record<string, LevelProgressRecord> {
  const merged = mergeProgressMaps(loadLocalUserProgress(user), progress);
  if (isBrowser()) {
    try {
      window.localStorage.setItem(getUserProgressStorageKey(user), JSON.stringify(merged));
    } catch {}
  }
  return merged;
}

export function saveLocalLevelProgress(
  user: SafeUser,
  record: LevelProgressRecord
): Record<string, LevelProgressRecord> {
  return saveLocalUserProgressMap(user, { [record.levelId]: record });
}

export function getLocalAppStars(user: SafeUser, appId: InterpreterId): number {
  const progress = loadLocalUserProgress(user);
  let total = 0;
  for (const [levelId, rec] of Object.entries(progress)) {
    if (levelId.startsWith(`${appId}-`)) {
      total += rec.stars || 0;
    }
  }
  return total;
}
