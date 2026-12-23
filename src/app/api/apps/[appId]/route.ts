import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/server/auth-store";
import { getUserProgress, saveUserLevelProgress } from "@/server/progress-store";
import { EDUKA_QUESTS_2_0 } from "@/data/quests-2.0";
import { EDUKA_CLASSIC_BUNDLE } from "@/data/classic-bundle";
import { parseAlgorithmFile, parseExerciseFile } from "@/core/files";
import { InterpreterId } from "@/core/types";

const VALID_APPS = new Set<InterpreterId>(["ant", "kng", "tux"]);

export async function GET(
  _request: Request,
  context: { params: Promise<{ appId: string }> }
) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Требуется авторизация." }, { status: 401 });
  }

  const { appId } = await context.params;
  if (!VALID_APPS.has(appId as InterpreterId)) {
    return NextResponse.json({ ok: false, error: "Мини-приложение не найдено." }, { status: 404 });
  }
  const hero = appId as InterpreterId;

  const quests = EDUKA_QUESTS_2_0.filter((q) => q.interpreter === hero).map((q) => {
    if (user.role === "student") {
      const { solutionCode: _hidden, ...studentQuest } = q;
      return studentQuest;
    }
    return q;
  });

  const classicSamples = ((EDUKA_CLASSIC_BUNDLE as any).samples || [])
    .filter((s: any) => s.interpreter === hero)
    .map((s: any) => ({
      id: s.id,
      name: s.name,
      ext: s.ext,
      parsed: parseAlgorithmFile(s.raw, s.id)
    }));

  const exercises = ((EDUKA_CLASSIC_BUNDLE as any).exercises || [])
    .map((ex: any) => ({
      id: ex.id,
      name: ex.name,
      parsed: parseExerciseFile(ex.raw)
    }))
    .filter((ex: any) => ex.parsed.interpreter === hero);

  const allProgress = getUserProgress(user.id);
  const appProgress: Record<string, any> = {};
  for (const [k, v] of Object.entries(allProgress)) {
    if (k.startsWith(`${hero}-`) || exercises.some((e: any) => e.id === k)) {
      appProgress[k] = v;
    }
  }

  return NextResponse.json({
    ok: true,
    appId: hero,
    quests,
    classicSamples,
    exercises,
    progress: appProgress
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ appId: string }> }
) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Требуется авторизация." }, { status: 401 });
  }

  const { appId } = await context.params;
  if (!VALID_APPS.has(appId as InterpreterId)) {
    return NextResponse.json({ ok: false, error: "Мини-приложение не найдено." }, { status: 404 });
  }

  try {
    const body = await request.json();
    const updated = saveUserLevelProgress(user.id, {
      levelId: String(body.levelId || `${appId}-q1`),
      stars: Math.max(1, Math.min(3, Number(body.stars) || 1)),
      bestSteps: Math.max(1, Number(body.bestSteps) || 1),
      bestLines: Math.max(1, Number(body.bestLines) || 1),
      completedAt: new Date().toISOString()
    });
    return NextResponse.json({ ok: true, progress: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректные данные прогресса." }, { status: 400 });
  }
}
