import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { LeaderboardEntry } from "@/core/types";

const DB_PATH = path.join(process.cwd(), "leaderboard-data.json");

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
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_ENTRIES, null, 2), "utf8");
      return INITIAL_ENTRIES;
    }
    return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
  } catch {
    return INITIAL_ENTRIES;
  }
}

export async function GET() {
  const entries = readLeaderboard();
  entries.sort((a, b) => b.stars - a.stars || a.steps - b.steps || a.codeLines - b.codeLines);
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const entries = readLeaderboard();
    const newEntry: LeaderboardEntry = {
      id: `lb-${Date.now()}`,
      playerName: String(body.playerName || "Ученик").slice(0, 32),
      levelId: String(body.levelId || "ant-q1"),
      interpreter: body.interpreter || "ant",
      stars: Math.max(1, Math.min(3, Number(body.stars) || 1)),
      steps: Math.max(1, Number(body.steps) || 1),
      codeLines: Math.max(1, Number(body.codeLines) || 1),
      createdAt: new Date().toISOString()
    };
    entries.push(newEntry);
    entries.sort((a, b) => b.stars - a.stars || a.steps - b.steps || a.codeLines - b.codeLines);
    const trimmed = entries.slice(0, 50);
    fs.writeFileSync(DB_PATH, JSON.stringify(trimmed, null, 2), "utf8");
    return NextResponse.json({ ok: true, entry: newEntry, entries: trimmed });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message || "Invalid payload" }, { status: 400 });
  }
}
