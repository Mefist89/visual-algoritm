import fs from "node:fs";
import path from "node:path";
import { InterpreterId, LevelProgressRecord } from "@/core/types";

const PROGRESS_PATH = path.join(process.cwd(), "progress-data.json");

// Record<userId, Record<levelId, LevelProgressRecord>>
type ProgressStore = Record<string, Record<string, LevelProgressRecord>>;

function readStore(): ProgressStore {
  try {
    if (!fs.existsSync(PROGRESS_PATH)) return {};
    return JSON.parse(fs.readFileSync(PROGRESS_PATH, "utf8"));
  } catch {
    return {};
  }
}

function writeStore(store: ProgressStore) {
  fs.writeFileSync(PROGRESS_PATH, JSON.stringify(store, null, 2), "utf8");
}

export function getUserProgress(userId: string): Record<string, LevelProgressRecord> {
  const store = readStore();
  return store[userId] || {};
}

export function saveUserLevelProgress(
  userId: string,
  record: LevelProgressRecord
): Record<string, LevelProgressRecord> {
  const store = readStore();
  if (!store[userId]) store[userId] = {};
  const prev = store[userId][record.levelId];
  store[userId][record.levelId] = {
    levelId: record.levelId,
    stars: Math.max(record.stars, prev?.stars ?? 0),
    bestSteps: prev ? Math.min(record.bestSteps, prev.bestSteps) : record.bestSteps,
    bestLines: prev ? Math.min(record.bestLines, prev.bestLines) : record.bestLines,
    completedAt: record.completedAt
  };
  writeStore(store);
  return store[userId];
}

export function getUserAppStars(userId: string, appId: InterpreterId): number {
  const progress = getUserProgress(userId);
  let total = 0;
  for (const [levelId, rec] of Object.entries(progress)) {
    if (levelId.startsWith(`${appId}-`)) {
      total += rec.stars || 0;
    }
  }
  return total;
}
