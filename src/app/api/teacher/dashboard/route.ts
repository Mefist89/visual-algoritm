import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { getCurrentSessionUser, readAuthDb, toSafeUser } from "@/server/auth-store";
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
  if (!actor || (actor.role !== "teacher" && actor.role !== "admin")) {
    return NextResponse.json({ ok: false, error: "Доступ только для учителей и администраторов." }, { status: 403 });
  }

  const db = readAuthDb();
  const classes =
    actor.role === "admin"
      ? db.classes
      : db.classes.filter((c) => c.teacherId === actor.id);

  const classIdSet = new Set(classes.map((c) => c.id));
  const leaderboard = readLeaderboardSafe();

  const students = db.users
    .filter((u) => {
      if (u.role !== "student") return false;
      if (actor.role === "admin") return true;
      return u.createdBy === actor.id || (u.classId !== null && classIdSet.has(u.classId));
    })
    .map((u) => {
      const safe = toSafeUser(u, db.classes);
      // Calculate best stars across completed levels for this student
      const studentRuns = leaderboard.filter(
        (e: any) => e.userId === u.id || e.playerName === safe.fullName || e.playerName?.startsWith(`${safe.fullName} (`)
      );
      const bestByLevel = new Map<string, number>();
      for (const run of studentRuns) {
        bestByLevel.set(run.levelId, Math.max(bestByLevel.get(run.levelId) || 0, run.stars || 0));
      }
      let totalStars = 0;
      bestByLevel.forEach((v) => {
        totalStars += v;
      });
      return {
        ...safe,
        solvedLevels: bestByLevel.size,
        totalStars
      };
    });

  const classesWithCounts = classes.map((c) => ({
    ...c,
    studentsCount: students.filter((s) => s.classId === c.id).length
  }));

  return NextResponse.json({
    ok: true,
    classes: classesWithCounts,
    students
  });
}
