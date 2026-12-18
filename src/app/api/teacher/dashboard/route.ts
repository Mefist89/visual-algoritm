import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { getCurrentSessionUser, readAuthDb, toSafeUser } from "@/server/auth-store";
import { getUserProgress } from "@/server/progress-store";
import { EDUKA_QUESTS_2_0 } from "@/data/quests-2.0";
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
    return NextResponse.json(
      { ok: false, error: "Доступ только для учителей и администраторов." },
      { status: 403 }
    );
  }

  const db = readAuthDb();
  const classes =
    actor.role === "admin"
      ? db.classes
      : db.classes.filter((c) => c.teacherId === actor.id);

  const classIdSet = new Set(classes.map((c) => c.id));
  const leaderboard = readLeaderboardSafe();

  const antMax = EDUKA_QUESTS_2_0.filter((q) => q.interpreter === "ant").length * 3;
  const kngMax = EDUKA_QUESTS_2_0.filter((q) => q.interpreter === "kng").length * 3;
  const tuxMax = EDUKA_QUESTS_2_0.filter((q) => q.interpreter === "tux").length * 3;
  const totalMax = antMax + kngMax + tuxMax;

  const students = db.users
    .filter((u) => {
      if (u.role !== "student") return false;
      if (actor.role === "admin") return true;
      return u.createdBy === actor.id || (u.classId !== null && classIdSet.has(u.classId));
    })
    .map((u) => {
      const safe = toSafeUser(u, db.classes);
      const progress = getUserProgress(u.id);
      const bestByLevel = new Map<string, number>();
      let lastActivityAt: string | null = null;

      // Primary source: per-user progress-data.json
      for (const [levelId, rec] of Object.entries(progress)) {
        bestByLevel.set(levelId, Math.max(bestByLevel.get(levelId) || 0, rec.stars || 0));
        if (rec.completedAt && (!lastActivityAt || rec.completedAt > lastActivityAt)) {
          lastActivityAt = rec.completedAt;
        }
      }

      // Secondary merge: leaderboard entries
      const studentRuns = leaderboard.filter(
        (e: any) =>
          e.userId === u.id ||
          e.playerName === safe.fullName ||
          e.playerName?.startsWith(`${safe.fullName} (`)
      );
      for (const run of studentRuns) {
        bestByLevel.set(run.levelId, Math.max(bestByLevel.get(run.levelId) || 0, run.stars || 0));
        if (run.createdAt && (!lastActivityAt || run.createdAt > lastActivityAt)) {
          lastActivityAt = run.createdAt;
        }
      }

      let antStars = 0;
      let kngStars = 0;
      let tuxStars = 0;
      let totalStars = 0;

      bestByLevel.forEach((stars, levelId) => {
        totalStars += stars;
        if (levelId.startsWith("ant-")) antStars += stars;
        else if (levelId.startsWith("kng-")) kngStars += stars;
        else if (levelId.startsWith("tux-")) tuxStars += stars;
      });

      return {
        ...safe,
        solvedLevels: bestByLevel.size,
        totalStars,
        antStars,
        kngStars,
        tuxStars,
        lastActivityAt
      };
    });

  const classesWithCounts = classes.map((c) => {
    const classStudents = students.filter((s) => s.classId === c.id);
    const classStars = classStudents.reduce((acc, s) => acc + s.totalStars, 0);
    return {
      ...c,
      studentsCount: classStudents.length,
      totalStars: classStars
    };
  });

  return NextResponse.json({
    ok: true,
    maxStars: {
      ant: antMax,
      kng: kngMax,
      tux: tuxMax,
      total: totalMax
    },
    classes: classesWithCounts,
    students
  });
}
