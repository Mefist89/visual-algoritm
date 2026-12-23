import { formatError } from "./i18n";
import {
  GridEnemy,
  GridLetter,
  GridLineSegment,
  GridObstacle,
  LanguageId,
  WorldConfig,
  WorldState
} from "./types";

export function gridScaleToSize(scale?: number): number {
  const s = Number(scale);
  if (s === 24) return 15;
  if (s === 36) return 10;
  if (s === 45) return 8;
  if (s >= 5 && s <= 20) return s;
  return 10;
}

export function sizeToGridScale(size: number): number {
  if (size >= 14) return 24;
  if (size >= 10) return 36;
  return 45;
}

export function normalizeSegment(x1: number, y1: number, x2: number, y2: number): GridLineSegment {
  if (x1 < x2 || (x1 === x2 && y1 <= y2)) {
    return { x1, y1, x2, y2 };
  }
  return { x1: x2, y1: y2, x2: x1, y2: y1 };
}

export function hasLineSegment(lines: GridLineSegment[], x1: number, y1: number, x2: number, y2: number): boolean {
  const seg = normalizeSegment(x1, y1, x2, y2);
  return lines.some((l) => l.x1 === seg.x1 && l.y1 === seg.y1 && l.x2 === seg.x2 && l.y2 === seg.y2);
}

export function addLineSegment(lines: GridLineSegment[], x1: number, y1: number, x2: number, y2: number) {
  if (!hasLineSegment(lines, x1, y1, x2, y2)) {
    lines.push(normalizeSegment(x1, y1, x2, y2));
  }
}

export function removeLinesAtNode(lines: GridLineSegment[], x: number, y: number) {
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i];
    if ((l.x1 === x && l.y1 === y) || (l.x2 === x && l.y2 === y)) {
      lines.splice(i, 1);
    }
  }
}

export function createWorldState(config: WorldConfig): WorldState {
  const gridSize = config.gridSize || gridScaleToSize(config.gridScale || 36);
  const interpreter = config.interpreter || "ant";

  return {
    interpreter,
    gridSize,
    gridScale: config.gridScale || sizeToGridScale(gridSize),
    hero: {
      x: config.heroStart?.x ?? 1,
      y: config.heroStart?.y ?? 1,
      dx: config.heroStart?.dx ?? 1,
      dy: config.heroStart?.dy ?? 0
    },
    heroGoal: config.heroGoal ? { x: config.heroGoal.x, y: config.heroGoal.y } : null,
    letters: (config.letters || []).map((l) => ({ x: l.x, y: l.y, char: String(l.char)[0] })),
    targetLetters: (config.targetLetters || []).map((l) => ({ x: l.x, y: l.y, char: String(l.char)[0] })),
    lines: (config.lines || []).map((ln) => normalizeSegment(ln.x1, ln.y1, ln.x2, ln.y2)),
    targetLines: (config.targetLines || []).map((ln) => normalizeSegment(ln.x1, ln.y1, ln.x2, ln.y2)),
    beacons: (config.requiredBeacons || []).map((b) => ({
      x: b.x,
      y: b.y,
      activated: b.x === (config.heroStart?.x ?? 1) && b.y === (config.heroStart?.y ?? 1)
    })),
    obstacles: (config.obstacles || []).map((o) => ({ ...o, open: Boolean(o.open) })),
    enemies: (config.enemies || []).map((e) => ({ ...e, neutralized: Boolean(e.neutralized) })),
    pocket: config.pocket ?? null,
    memories: {},
    stepCount: 0,
    lastEvent: null
  };
}

export function cloneWorldState(state: WorldState): WorldState {
  return JSON.parse(JSON.stringify(state));
}

export function getLetterAt(state: WorldState, x: number, y: number): GridLetter | null {
  return state.letters.find((l) => l.x === x && l.y === y) || null;
}

export function getObstacleAt(state: WorldState, x: number, y: number): GridObstacle | null {
  return state.obstacles.find((o) => o.x === x && o.y === y) || null;
}

export function getActiveEnemyAt(state: WorldState, x: number, y: number): GridEnemy | null {
  return state.enemies.find((e) => !e.neutralized && e.x === x && e.y === y) || null;
}

function isOutOfBounds(state: WorldState, x: number, y: number): boolean {
  return x < 1 || y < 1 || x > state.gridSize || y > state.gridSize;
}

function isBlockingObstacle(obs: GridObstacle | null): boolean {
  if (!obs) return false;
  if (obs.type === "wall") return true;
  if (obs.type === "door" && !obs.open) return true;
  if (obs.type === "gate" && !obs.open) return true;
  return false;
}

function isFatalHazard(obs: GridObstacle | null): boolean {
  if (!obs) return false;
  return obs.type === "pit" || obs.type === "spike" || obs.type === "water";
}

function checkLettersMatch(actual: GridLetter[], target: GridLetter[]): boolean {
  if (actual.length !== target.length) return false;
  for (const t of target) {
    const found = actual.find((a) => a.x === t.x && a.y === t.y && a.char === t.char);
    if (!found) return false;
  }
  return true;
}

function checkLinesMatch(actual: GridLineSegment[], target: GridLineSegment[]): boolean {
  if (actual.length !== target.length) return false;
  for (const t of target) {
    if (!hasLineSegment(actual, t.x1, t.y1, t.x2, t.y2)) return false;
  }
  return true;
}

export function updateMechanisms(state: WorldState) {
  const activeKeys = new Set<string>();
  for (const obs of state.obstacles) {
    if (obs.type === "plate") {
      const letter = getLetterAt(state, obs.x, obs.y);
      if (letter && (!obs.keyChar || letter.char.toUpperCase() === obs.keyChar.toUpperCase())) {
        activeKeys.add((obs.keyChar || "*").toUpperCase());
      }
    }
  }
  for (const obs of state.obstacles) {
    if (obs.type === "door") {
      const needed = (obs.keyChar || "*").toUpperCase();
      obs.open = activeKeys.has(needed) || activeKeys.has("*");
    }
    if (obs.type === "gate") {
      if (state.targetLetters && state.targetLetters.length > 0) {
        obs.open = checkLettersMatch(state.letters, state.targetLetters);
      }
    }
  }

  if (state.interpreter === "kng") {
    for (const b of state.beacons) {
      if (b.x === state.hero.x && b.y === state.hero.y) {
        b.activated = true;
      }
    }
    if (state.beacons.length >= 4 && state.beacons.every((b) => b.activated) && state.lines.length >= 12) {
      const xs = state.beacons.map((b) => b.x);
      const ys = state.beacons.map((b) => b.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      for (const enemy of state.enemies) {
        if (enemy.type === "eraser" && enemy.x >= minX && enemy.x <= maxX && enemy.y >= minY && enemy.y <= maxY) {
          enemy.neutralized = true;
        }
      }
    }
  }
}

function predictEnemyNextPos(state: WorldState, enemy: GridEnemy) {
  let nx = enemy.x + enemy.dx;
  let ny = enemy.y + enemy.dy;
  let ndx = enemy.dx;
  let ndy = enemy.dy;

  const minX = enemy.minX ?? 1;
  const maxX = enemy.maxX ?? state.gridSize;
  const minY = enemy.minY ?? 1;
  const maxY = enemy.maxY ?? state.gridSize;

  const hitBounds = nx < minX || nx > maxX || ny < minY || ny > maxY;
  const obsAhead = getObstacleAt(state, nx, ny);
  const letterAhead = state.interpreter === "ant" ? getLetterAt(state, nx, ny) : null;

  if (hitBounds || isBlockingObstacle(obsAhead) || letterAhead) {
    ndx = -enemy.dx;
    ndy = -enemy.dy;
    nx = enemy.x + ndx;
    ny = enemy.y + ndy;
    if (
      nx < minX ||
      nx > maxX ||
      ny < minY ||
      ny > maxY ||
      isBlockingObstacle(getObstacleAt(state, nx, ny)) ||
      (state.interpreter === "ant" && getLetterAt(state, nx, ny))
    ) {
      nx = enemy.x;
      ny = enemy.y;
    }
  }

  return { x: nx, y: ny, dx: ndx, dy: ndy };
}

export function evaluateCondition(state: WorldState, condNode: any, lang: LanguageId = "ru"): boolean {
  const { hero } = state;
  const nextX = hero.x + hero.dx;
  const nextY = hero.y + hero.dy;
  const nextObs = getObstacleAt(state, nextX, nextY);
  const currentLetterObj = getLetterAt(state, hero.x, hero.y);
  const currentChar = currentLetterObj ? currentLetterObj.char : null;

  let result = false;

  switch (condNode.kind) {
    case "IsBorder":
    case "IsObstacle": {
      result =
        isOutOfBounds(state, nextX, nextY) ||
        isBlockingObstacle(nextObs) ||
        Boolean(nextObs && nextObs.type === "water");
      break;
    }

    case "IsHazard": {
      result = isFatalHazard(nextObs) || Boolean(nextObs && nextObs.type === "thin_ice");
      break;
    }

    case "IsEnemyAhead": {
      const enemyNow = getActiveEnemyAt(state, nextX, nextY);
      const enemyNext = state.enemies.some((e) => {
        if (e.neutralized) return false;
        const pred = predictEnemyNextPos(state, e);
        return (pred.x === nextX && pred.y === nextY) || (e.x === nextX && e.y === nextY);
      });
      result = Boolean(enemyNow || enemyNext);
      break;
    }

    case "IsEnemyNear": {
      result = state.enemies.some(
        (e) => !e.neutralized && Math.abs(e.x - hero.x) + Math.abs(e.y - hero.y) <= 1
      );
      break;
    }

    case "IsGoal": {
      result = Boolean(state.heroGoal && hero.x === state.heroGoal.x && hero.y === state.heroGoal.y);
      break;
    }

    case "IsLine": {
      if (isOutOfBounds(state, nextX, nextY)) {
        result = false;
      } else {
        const edgeAhead = hasLineSegment(state.lines, hero.x, hero.y, nextX, nextY);
        const nodeTouchesLine = state.lines.some(
          (l) =>
            !(l.x1 === hero.x - hero.dx && l.y1 === hero.y - hero.dy && l.x2 === hero.x && l.y2 === hero.y) &&
            !(l.x2 === hero.x - hero.dx && l.y2 === hero.y - hero.dy && l.x1 === hero.x && l.y1 === hero.y) &&
            ((l.x1 === hero.x && l.y1 === hero.y) || (l.x2 === hero.x && l.y2 === hero.y))
        );
        result = edgeAhead || nodeTouchesLine;
      }
      break;
    }

    case "CellHasLetter":
      result = currentChar !== null;
      break;

    case "PocketHasLetter":
      result = state.pocket !== null;
      break;

    case "CanRemember": {
      const stack = state.memories[condNode.arg];
      result = Array.isArray(stack) && stack.length > 0;
      break;
    }

    case "CellEqPocket":
      result = currentChar !== null && state.pocket !== null && currentChar === state.pocket;
      break;

    case "CellGtPocket":
      result = currentChar !== null && state.pocket !== null && currentChar > state.pocket;
      break;

    case "CellLtPocket":
      result = currentChar !== null && state.pocket !== null && currentChar < state.pocket;
      break;

    case "CellEqChar":
      result = currentChar !== null && currentChar === condNode.arg;
      break;

    case "CellGtChar":
      result = currentChar !== null && currentChar > condNode.arg;
      break;

    case "CellLtChar":
      result = currentChar !== null && currentChar < condNode.arg;
      break;

    case "PocketEqChar":
      result = state.pocket !== null && state.pocket === condNode.arg;
      break;

    case "PocketGtChar":
      result = state.pocket !== null && state.pocket > condNode.arg;
      break;

    case "PocketLtChar":
      result = state.pocket !== null && state.pocket < condNode.arg;
      break;

    case "PocketIsUpper":
      result =
        state.pocket !== null &&
        state.pocket === state.pocket.toUpperCase() &&
        state.pocket !== state.pocket.toLowerCase();
      break;

    case "CellIsUpper":
      result =
        currentChar !== null &&
        currentChar === currentChar.toUpperCase() &&
        currentChar !== currentChar.toLowerCase();
      break;

    default:
      throw new Error(formatError(lang, "ERR_0x03", condNode.kind));
  }

  return condNode.negated ? !result : result;
}

function advanceEnemies(state: WorldState, lang: LanguageId = "ru") {
  for (const enemy of state.enemies) {
    if (enemy.neutralized) continue;

    if (enemy.x === state.hero.x && enemy.y === state.hero.y) {
      const err: any = new Error(formatError(lang, "ERR_ENEMY", enemy.name || enemy.type));
      err.code = "ERR_ENEMY";
      throw err;
    }

    const next = predictEnemyNextPos(state, enemy);
    enemy.x = next.x;
    enemy.y = next.y;
    enemy.dx = next.dx;
    enemy.dy = next.dy;

    if (enemy.type === "eraser" && state.interpreter === "kng") {
      removeLinesAtNode(state.lines, enemy.x, enemy.y);
    }

    if (enemy.x === state.hero.x && enemy.y === state.hero.y) {
      const err: any = new Error(formatError(lang, "ERR_ENEMY", enemy.name || enemy.type));
      err.code = "ERR_ENEMY";
      throw err;
    }
  }
}

function failRuntime(lang: LanguageId, code: string, line: number, ...args: any[]): never {
  const err: any = new Error(formatError(lang, code, ...args));
  err.code = code;
  err.line = line;
  throw err;
}

function onLeaveCell(state: WorldState, oldX: number, oldY: number) {
  const obs = getObstacleAt(state, oldX, oldY);
  if (obs && obs.type === "thin_ice") {
    obs.type = "water";
  }
}

export function executeAtomicCommand(state: WorldState, stmt: any, lang: LanguageId = "ru") {
  const { hero } = state;
  const line = stmt.line;

  if (stmt.type === "Command") {
    const cmd = stmt.command;

    if (cmd === "Wait") {
      state.lastEvent = "Wait";
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }

    if (cmd === "Rotate") {
      const oldDx = hero.dx;
      const oldDy = hero.dy;
      hero.dx = -oldDy;
      hero.dy = oldDx;
      state.lastEvent = "Rotate";
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }

    if (cmd === "Left" || cmd === "Right" || cmd === "Up" || cmd === "Down") {
      const dirMap: Record<string, { dx: number; dy: number }> = {
        Left: { dx: -1, dy: 0 },
        Right: { dx: 1, dy: 0 },
        Up: { dx: 0, dy: -1 },
        Down: { dx: 0, dy: 1 }
      };
      const d = dirMap[cmd];
      hero.dx = d.dx;
      hero.dy = d.dy;

      const targetX = hero.x + d.dx;
      const targetY = hero.y + d.dy;

      if (isOutOfBounds(state, targetX, targetY)) {
        failRuntime(lang, "ERR_0x0A", line);
      }
      const obsAhead = getObstacleAt(state, targetX, targetY);
      if (isBlockingObstacle(obsAhead)) {
        failRuntime(lang, "ERR_0x0A", line);
      }

      const letterObj = getLetterAt(state, targetX, targetY);
      if (letterObj) {
        const pushX = targetX + d.dx;
        const pushY = targetY + d.dy;
        if (isOutOfBounds(state, pushX, pushY)) {
          failRuntime(lang, "ERR_0x0A", line);
        }
        const pushObs = getObstacleAt(state, pushX, pushY);
        if (isBlockingObstacle(pushObs) || getLetterAt(state, pushX, pushY)) {
          failRuntime(lang, "ERR_0x0A", line);
        }

        if (pushObs && pushObs.type === "pit") {
          pushObs.type = "bridge";
          state.letters = state.letters.filter((l) => l !== letterObj);
        } else {
          letterObj.x = pushX;
          letterObj.y = pushY;
        }
      } else if (isFatalHazard(obsAhead)) {
        hero.x = targetX;
        hero.y = targetY;
        failRuntime(lang, "ERR_HAZARD", line);
      }

      onLeaveCell(state, hero.x, hero.y);
      hero.x = targetX;
      hero.y = targetY;
      state.lastEvent = cmd;
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }

    if (cmd === "Step") {
      const targetX = hero.x + hero.dx;
      const targetY = hero.y + hero.dy;
      if (isOutOfBounds(state, targetX, targetY)) {
        failRuntime(lang, "ERR_0x0A", line);
      }
      const obsAhead = getObstacleAt(state, targetX, targetY);
      if (isBlockingObstacle(obsAhead)) {
        failRuntime(lang, "ERR_0x0A", line);
      }
      if (isFatalHazard(obsAhead)) {
        hero.x = targetX;
        hero.y = targetY;
        failRuntime(lang, "ERR_HAZARD", line);
      }

      if (state.interpreter === "kng") {
        addLineSegment(state.lines, hero.x, hero.y, targetX, targetY);
      }
      onLeaveCell(state, hero.x, hero.y);
      hero.x = targetX;
      hero.y = targetY;
      state.lastEvent = "Step";
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }

    if (cmd === "Jump") {
      let targetX = hero.x + hero.dx;
      let targetY = hero.y + hero.dy;
      if (isOutOfBounds(state, targetX, targetY)) {
        failRuntime(lang, "ERR_0x0A", line);
      }
      const obsAhead = getObstacleAt(state, targetX, targetY);
      if (isBlockingObstacle(obsAhead)) {
        failRuntime(lang, "ERR_0x0A", line);
      }

      if (obsAhead && obsAhead.type === "spike") {
        const leapX = targetX + hero.dx;
        const leapY = targetY + hero.dy;
        if (isOutOfBounds(state, leapX, leapY) || isBlockingObstacle(getObstacleAt(state, leapX, leapY))) {
          failRuntime(lang, "ERR_0x0A", line);
        }
        targetX = leapX;
        targetY = leapY;
      }

      const landingObs = getObstacleAt(state, targetX, targetY);
      if (isFatalHazard(landingObs)) {
        hero.x = targetX;
        hero.y = targetY;
        failRuntime(lang, "ERR_HAZARD", line);
      }

      onLeaveCell(state, hero.x, hero.y);
      hero.x = targetX;
      hero.y = targetY;
      state.lastEvent = "Jump";
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }

    if (cmd === "Pick") {
      if (state.pocket !== null) {
        failRuntime(lang, "ERR_0x1B", line);
      }
      const cellLetter = getLetterAt(state, hero.x, hero.y);
      if (!cellLetter) {
        failRuntime(lang, "ERR_0x1C", line);
      }
      state.pocket = cellLetter.char;
      state.letters = state.letters.filter((l) => l !== cellLetter);
      state.lastEvent = "Pick";
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }

    if (cmd === "Drop") {
      if (state.pocket === null) {
        failRuntime(lang, "ERR_0x1A", line);
      }
      const cellLetter = getLetterAt(state, hero.x, hero.y);
      if (cellLetter) {
        failRuntime(lang, "ERR_0x1D", line);
      }
      state.letters.push({ x: hero.x, y: hero.y, char: state.pocket });
      state.pocket = null;
      state.lastEvent = "Drop";
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }

    if (cmd === "Swap") {
      if (state.pocket === null) {
        failRuntime(lang, "ERR_0x1A", line);
      }
      const cellLetter = getLetterAt(state, hero.x, hero.y);
      if (!cellLetter) {
        failRuntime(lang, "ERR_0x1C", line);
      }
      const tmp = state.pocket;
      state.pocket = cellLetter.char;
      cellLetter.char = tmp;
      state.lastEvent = "Swap";
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }
  }

  if (stmt.type === "MemoryCommand") {
    const mCmd = stmt.command;
    const mName = stmt.name;
    if (mCmd === "Memorize") {
      if (!state.memories[mName]) {
        state.memories[mName] = [];
      }
      state.memories[mName].push({ x: hero.x, y: hero.y });
      state.lastEvent = `Memorize ${mName}`;
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }

    if (mCmd === "Restore") {
      const stack = state.memories[mName];
      if (!stack || stack.length === 0) {
        failRuntime(lang, "ERR_0x1E", line, mName);
      }
      const top = stack[stack.length - 1];
      onLeaveCell(state, hero.x, hero.y);
      hero.x = top.x;
      hero.y = top.y;
      state.lastEvent = `Restore ${mName}`;
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }

    if (mCmd === "Forget") {
      const stack = state.memories[mName];
      if (!stack || stack.length === 0) {
        failRuntime(lang, "ERR_0x1E", line, mName);
      }
      stack.pop();
      if (stack.length === 0) {
        delete state.memories[mName];
      }
      state.lastEvent = `Forget ${mName}`;
      state.stepCount++;
      updateMechanisms(state);
      advanceEnemies(state, lang);
      return;
    }
  }
}

export function evaluateMissionGoal(state: WorldState): boolean | null {
  const checks: boolean[] = [];
  let hasAnyGoal = false;

  if (state.heroGoal && state.heroGoal.x > 0 && state.heroGoal.y > 0) {
    hasAnyGoal = true;
    checks.push(state.hero.x === state.heroGoal.x && state.hero.y === state.heroGoal.y);
  }

  if (state.targetLetters && state.targetLetters.length > 0) {
    hasAnyGoal = true;
    checks.push(checkLettersMatch(state.letters, state.targetLetters));
  }

  if (state.targetLines && state.targetLines.length > 0) {
    hasAnyGoal = true;
    checks.push(checkLinesMatch(state.lines, state.targetLines));
  }

  if (state.beacons && state.beacons.length > 0) {
    hasAnyGoal = true;
    checks.push(state.beacons.every((b) => b.activated));
  }

  if (!hasAnyGoal) return null;
  return checks.every(Boolean);
}
