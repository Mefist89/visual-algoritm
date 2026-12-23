export type InterpreterId = "ant" | "kng" | "tux";
export type LanguageId = "ru" | "ro" | "en";
export type GameModeId = "quest" | "classic" | "exercises" | "sandbox";

export type ObstacleType =
  | "wall"
  | "pit"
  | "bridge"
  | "plate"
  | "door"
  | "spike"
  | "thin_ice"
  | "water"
  | "gate";

export interface GridLetter {
  x: number;
  y: number;
  char: string;
}

export interface GridLineSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface GridBeacon {
  x: number;
  y: number;
  activated?: boolean;
}

export interface GridObstacle {
  x: number;
  y: number;
  type: ObstacleType;
  keyChar?: string;
  word?: string;
  open?: boolean;
}

export interface GridEnemy {
  id: string;
  type: "patrol" | "scorpion" | "eraser" | "drone";
  name: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
  neutralized?: boolean;
}

export interface WorldConfig {
  interpreter: InterpreterId;
  gridSize: number;
  gridScale?: number;
  heroStart: { x: number; y: number; dx: number; dy: number };
  heroGoal?: { x: number; y: number; dx?: number; dy?: number } | null;
  letters?: GridLetter[];
  targetLetters?: GridLetter[];
  lines?: GridLineSegment[];
  targetLines?: GridLineSegment[];
  requiredBeacons?: GridBeacon[];
  obstacles?: GridObstacle[];
  enemies?: GridEnemy[];
  pocket?: string | null;
  canonicalCode?: string;
  descriptions?: Record<string, { title: string; description: string; restrictions: string }>;
  author?: string;
  durationMinutes?: number;
  skillLevel?: number;
  fileType?: string;
}

export interface WorldState {
  interpreter: InterpreterId;
  gridSize: number;
  gridScale: number;
  hero: { x: number; y: number; dx: number; dy: number };
  heroGoal: { x: number; y: number } | null;
  letters: GridLetter[];
  targetLetters: GridLetter[];
  lines: GridLineSegment[];
  targetLines: GridLineSegment[];
  beacons: GridBeacon[];
  obstacles: GridObstacle[];
  enemies: GridEnemy[];
  pocket: string | null;
  memories: Record<string, Array<{ x: number; y: number }>>;
  stepCount: number;
  lastEvent: string | null;
}

export interface VMSnapshot {
  stepIndex: number;
  line: number;
  description: string;
  world: WorldState;
  solved?: boolean | null;
}

export interface QuestMission {
  id: string;
  interpreter: InterpreterId;
  stage?: 1 | 2;
  difficulty: string;
  parSteps: number;
  parLines: number;
  gridSize: number;
  heroStart: { x: number; y: number; dx: number; dy: number };
  heroGoal: { x: number; y: number } | null;
  letters: GridLetter[];
  targetLetters: GridLetter[];
  requiredBeacons?: GridBeacon[];
  obstacles: GridObstacle[];
  enemies: GridEnemy[];
  title: Record<LanguageId, string>;
  description: Record<LanguageId, string>;
  hint: Record<LanguageId, string>;
  starterCode: string;
  solutionCode?: string;
}

export interface LevelProgressRecord {
  levelId: string;
  stars: number; // 1..3
  bestSteps: number;
  bestLines: number;
  completedAt: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  levelId: string;
  interpreter: InterpreterId;
  stars: number;
  steps: number;
  codeLines: number;
  createdAt: string;
}
