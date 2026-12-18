import { NextResponse } from "next/server";
import {
  getCurrentSessionUser,
  readAuthDb,
  registerUserManual,
  toSafeUser
} from "@/server/auth-store";
import { getUserProgress } from "@/server/progress-store";

export async function GET() {
  const actor = await getCurrentSessionUser();
  if (!actor || actor.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Доступ только для администратора." }, { status: 403 });
  }

  const db = readAuthDb();
  const teachers = db.users
    .filter((u) => u.role === "teacher")
    .map((t) => {
      const myClasses = db.classes.filter((c) => c.teacherId === t.id);
      const myClassIds = new Set(myClasses.map((c) => c.id));
      const myStudentsCount = db.users.filter(
        (s) => s.role === "student" && (s.createdBy === t.id || (s.classId && myClassIds.has(s.classId)))
      ).length;
      return {
        ...toSafeUser(t, db.classes),
        classesCount: myClasses.length,
        studentsCount: myStudentsCount
      };
    });

  const classes = db.classes.map((c) => {
    const teacher = db.users.find((u) => u.id === c.teacherId);
    const studentsCount = db.users.filter((u) => u.role === "student" && u.classId === c.id).length;
    return {
      ...c,
      teacherName: teacher ? teacher.fullName : "—",
      studentsCount
    };
  });

  const students = db.users
    .filter((u) => u.role === "student")
    .map((u) => {
      const safe = toSafeUser(u, db.classes);
      const progress = getUserProgress(u.id);
      let totalStars = 0;
      const solvedLevels = Object.keys(progress).length;
      for (const rec of Object.values(progress)) {
        totalStars += rec.stars || 0;
      }
      return {
        ...safe,
        solvedLevels,
        totalStars
      };
    });

  return NextResponse.json({
    ok: true,
    teachers,
    classes,
    students,
    stats: {
      teachersCount: teachers.length,
      classesCount: classes.length,
      studentsCount: students.length
    }
  });
}

export async function POST(request: Request) {
  const actor = await getCurrentSessionUser();
  if (!actor || actor.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Доступ только для администратора." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const res = registerUserManual({
      actor,
      role: "teacher",
      fullName: String(body.fullName || ""),
      username: String(body.username || ""),
      password: String(body.password || "")
    });
    if ("error" in res) {
      return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
    }
    return NextResponse.json({ ok: true, teacher: res.user }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректные данные." }, { status: 400 });
  }
}
