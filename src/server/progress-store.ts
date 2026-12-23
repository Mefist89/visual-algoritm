import { InterpreterId, LevelProgressRecord } from "@/core/types";
import { readJsonFileSafe, writeJsonFileSafe } from "@/server/storage-path";

const PROGRESS_FILENAME = "progress-data.json";

// Record<userId, Record<levelId, LevelProgressRecord>>
type ProgressStore = Record<string, Record<string, LevelProgressRecord>>;

let memoryProgressStore: ProgressStore | null = null;

function readStore(): ProgressStore {
  const fromDisk = readJsonFileSafe<ProgressStore>(PROGRESS_FILENAME);
  if (fromDisk && typeof fromDisk === "object") {
    memoryProgressStore = fromDisk;
    return fromDisk;
  }
  if (memoryProgressStore) {
    return memoryProgressStore;
  }
  memoryProgressStore = {};
  return memoryProgressStore;
}

function writeStore(store: ProgressStore) {
  memoryProgressStore = store;
  writeJsonFileSafe(PROGRESS_FILENAME, store);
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
