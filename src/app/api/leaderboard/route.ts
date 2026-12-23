import { NextResponse } from "next/server";
import { LeaderboardEntry } from "@/core/types";
import { getCurrentSessionUser } from "@/server/auth-store";
import { readJsonFileSafe, writeJsonFileSafe } from "@/server/storage-path";

const LB_FILENAME = "leaderboard-data.json";
let memoryLeaderboard: LeaderboardEntry[] | null = null;

const INITIAL_ENTRIES: LeaderboardEntry[] = [
  {
    id: "seed-1",
    playerName: "Alex Ciobanu (IRPG)",
    levelId: "tux-q4",
    interpreter: "tux",
    stars: 3,
    steps: 17,
    codeLines: 19,
    createdAt: "2026-11-26T10:00:00Z"
  },
  {
    id: "seed-2",
    playerName: "Ion Popov",
    levelId: "kng-q4",
    interpreter: "kng",
    stars: 3,
    steps: 24,
    codeLines: 7,
    createdAt: "2026-11-26T10:05:00Z"
  },
  {
    id: "seed-3",
    playerName: "Sebastian Onofrei",
    levelId: "ant-q4",
    interpreter: "ant",
    stars: 3,
    steps: 9,
    codeLines: 9,
    createdAt: "2026-11-26T10:10:00Z"
  }
];

function readLeaderboard(): LeaderboardEntry[] {
  const fromDisk = readJsonFileSafe<LeaderboardEntry[]>(LB_FILENAME);
  if (Array.isArray(fromDisk)) {
    memoryLeaderboard = fromDisk;
    return fromDisk;
  }
  if (memoryLeaderboard) return memoryLeaderboard;
  memoryLeaderboard = [...INITIAL_ENTRIES];
  writeJsonFileSafe(LB_FILENAME, memoryLeaderboard);
  return memoryLeaderboard;
}

export async function GET() {
  const actor = await getCurrentSessionUser();
  if (!actor) {
    return NextResponse.json({ ok: false, error: "Требуется авторизация." }, { status: 401 });
  }
  const entries = readLeaderboard();
  entries.sort((a, b) => b.stars - a.stars || a.steps - b.steps || a.codeLines - b.codeLines);
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  const actor = await getCurrentSessionUser();
  if (!actor) {
    return NextResponse.json({ ok: false, error: "Требуется авторизация." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const entries = readLeaderboard();
    const displayName = actor.className
      ? `${actor.fullName} (${actor.className})`
      : actor.fullName;

    const newEntry: LeaderboardEntry & { userId?: string; classId?: string | null } = {
      id: `lb-${Date.now()}`,
      userId: actor.id,
      classId: actor.classId,
      playerName: displayName.slice(0, 48),
      levelId: String(body.levelId || "ant-q1"),
      interpreter: body.interpreter || "ant",
      stars: Math.max(1, Math.min(3, Number(body.stars) || 1)),
      steps: Math.max(1, Number(body.steps) || 1),
      codeLines: Math.max(1, Number(body.codeLines) || 1),
      createdAt: new Date().toISOString()
    };
    entries.push(newEntry);
    entries.sort((a, b) => b.stars - a.stars || a.steps - b.steps || a.codeLines - b.codeLines);
    const trimmed = entries.slice(0, 100);
    memoryLeaderboard = trimmed;
    writeJsonFileSafe(LB_FILENAME, trimmed);
    return NextResponse.json({ ok: true, entry: newEntry, entries: trimmed });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message || "Invalid payload" }, { status: 400 });
  }
}
