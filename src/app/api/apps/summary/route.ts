import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/server/auth-store";
import { getUserAppStars } from "@/server/progress-store";
import { EDUKA_QUESTS_2_0 } from "@/data/quests-2.0";
import { EDUKA_CLASSIC_BUNDLE } from "@/data/classic-bundle";
import { parseExerciseFile } from "@/core/files";
import { InterpreterId } from "@/core/types";

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Требуется авторизация." }, { status: 401 });
  }

  const samples: any[] = (EDUKA_CLASSIC_BUNDLE as any).samples || [];
  const rawExercises: any[] = (EDUKA_CLASSIC_BUNDLE as any).exercises || [];
  const parsedExercises = rawExercises.map((ex) => ({
    id: ex.id,
    interpreter: parseExerciseFile(ex.raw).interpreter
  }));

  const appIds: InterpreterId[] = ["ant", "kng", "tux"];
  const apps = appIds.map((id) => {
    const questsCount = EDUKA_QUESTS_2_0.filter((q) => q.interpreter === id).length;
    const classicCount = samples.filter((s) => s.interpreter === id).length;
    const exercisesCount = parsedExercises.filter((e) => e.interpreter === id).length;
    const earnedStars = getUserAppStars(user.id, id);
    return {
      id,
      questsCount,
      classicCount,
      exercisesCount,
      earnedStars,
      maxStars: questsCount * 3
    };
  });

  return NextResponse.json({ ok: true, apps });
}
