import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import {
  getCurrentSessionUser,
  readAuthDb,
  registerUserManual,
  toSafeUser
} from "@/server/auth-store";
import { getUserProgress } from "@/server/progress-store";
import { LeaderboardEntry } from "@/core/types";

const LB_PATH = path.join(process.cwd(), "leaderboard-data.json");

function readLeaderboardSafe(): LeaderboardEntry[] {
  try {
    if (!fs.existsSync(LB_PATH)) return [];
    return JSON.parse(fs.readFileSync(LB_PATH, "utf8"));
  } catch {
    return [];
  }
}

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

  const leaderboard = readLeaderboardSafe();
  const students = db.users
    .filter((u) => u.role === "student")
    .map((u) => {
      const safe = toSafeUser(u, db.classes);
      const progress = getUserProgress(u.id);
      const bestByLevel = new Map<string, number>();
      for (const [levelId, rec] of Object.entries(progress)) {
        bestByLevel.set(levelId, Math.max(bestByLevel.get(levelId) || 0, rec.stars || 0));
      }
      const studentRuns = leaderboard.filter(
        (e: any) =>
          e.userId === u.id ||
          e.playerName === safe.fullName ||
          e.playerName?.startsWith(`${safe.fullName} (`)
      );
      for (const run of studentRuns) {
        bestByLevel.set(run.levelId, Math.max(bestByLevel.get(run.levelId) || 0, run.stars || 0));
      }
      let totalStars = 0;
      bestByLevel.forEach((stars) => {
        totalStars += stars;
      });
      return {
        ...safe,
        solvedLevels: bestByLevel.size,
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
