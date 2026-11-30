// Eduka+ Web 2.0 — World Physics, 3 Executor Mechanics, Obstacles, Traps & Turn-Based Enemies
// Implements Movement.pas + World 2.0 extensions with deep-cloneable state for Time-Travel Debugging.

(function () {
  const { formatError } = window.EdukaI18n;

  function gridScaleToSize(scale) {
    const s = Number(scale);
    if (s === 24) return 15;
    if (s === 36) return 10;
    if (s === 45) return 8;
    if (s >= 5 && s <= 20) return s;
    return 10;
  }

  function sizeToGridScale(size) {
    if (size >= 14) return 24;
    if (size >= 10) return 36;
    return 45;
  }

  function createWorldState(config) {
    const gridSize = config.gridSize || gridScaleToSize(config.gridScale || 36);
    const interpreter = config.interpreter || "ant"; // 'ant' | 'kng' | 'tux'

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
      heroGoal: config.heroGoal ? { ...config.heroGoal } : null,
      // Letters on cells: Array<{ x, y, char }>
      letters: (config.letters || []).map((l) => ({ x: l.x, y: l.y, char: String(l.char)[0] })),
      targetLetters: (config.targetLetters || []).map((l) => ({ x: l.x, y: l.y, char: String(l.char)[0] })),
      // Drawn line segments for Kangaroo: Array<{ x1, y1, x2, y2 }> normalized so (x1,y1) <= (x2,y2)
      lines: (config.lines || []).map((ln) => normalizeSegment(ln.x1, ln.y1, ln.x2, ln.y2)),
      targetLines: (config.targetLines || []).map((ln) => normalizeSegment(ln.x1, ln.y1, ln.x2, ln.y2)),
      // Beacons for Kangaroo quests: Array<{ x, y, activated }>
      beacons: (config.requiredBeacons || []).map((b) => ({
        x: b.x,
        y: b.y,
        activated: b.x === (config.heroStart?.x ?? 1) && b.y === (config.heroStart?.y ?? 1)
      })),
      // Obstacles: Array<{ x, y, type: 'wall'|'pit'|'bridge'|'plate'|'door'|'spike'|'thin_ice'|'water'|'gate', keyChar?, word?, open? }>
      obstacles: (config.obstacles || []).map((o) => ({ ...o, open: Boolean(o.open) })),
      // Enemies: Array<{ id, type: 'patrol'|'eraser'|'drone', name, x, y, dx, dy, minX, maxX, minY, maxY, neutralized? }>
      enemies: (config.enemies || []).map((e) => ({ ...e, neutralized: Boolean(e.neutralized) })),
      // Penguin state
      pocket: config.pocket ?? null,
      memories: {}, // Record<string, Array<{ x, y }>>
      stepCount: 0,
      lastEvent: null
    };
  }

  function cloneWorldState(state) {
    return JSON.parse(JSON.stringify(state));
  }

  function normalizeSegment(x1, y1, x2, y2) {
    if (x1 < x2 || (x1 === x2 && y1 <= y2)) {
      return { x1, y1, x2, y2 };
    }
    return { x1: x2, y1: y2, x2: x1, y2: y1 };
  }

  function hasLineSegment(lines, x1, y1, x2, y2) {
    const seg = normalizeSegment(x1, y1, x2, y2);
    return lines.some((l) => l.x1 === seg.x1 && l.y1 === seg.y1 && l.x2 === seg.x2 && l.y2 === seg.y2);
  }

  function addLineSegment(lines, x1, y1, x2, y2) {
    if (!hasLineSegment(lines, x1, y1, x2, y2)) {
      lines.push(normalizeSegment(x1, y1, x2, y2));
    }
  }

  function removeLinesAtNode(lines, x, y) {
    for (let i = lines.length - 1; i >= 0; i--) {
      const l = lines[i];
      if ((l.x1 === x && l.y1 === y) || (l.x2 === x && l.y2 === y)) {
        lines.splice(i, 1);
      }
    }
  }

  function getLetterAt(state, x, y) {
    return state.letters.find((l) => l.x === x && l.y === y) || null;
  }

  function getObstacleAt(state, x, y) {
    return state.obstacles.find((o) => o.x === x && o.y === y) || null;
  }

  function getActiveEnemyAt(state, x, y) {
    return state.enemies.find((e) => !e.neutralized && e.x === x && e.y === y) || null;
  }

  function isOutOfBounds(state, x, y) {
    return x < 1 || y < 1 || x > state.gridSize || y > state.gridSize;
  }

  function isBlockingObstacle(obs) {
    if (!obs) return false;
    if (obs.type === "wall") return true;
    if (obs.type === "door" && !obs.open) return true;
    if (obs.type === "gate" && !obs.open) return true;
    return false;
  }

  function isFatalHazard(obs) {
    if (!obs) return false;
    return obs.type === "pit" || obs.type === "spike" || obs.type === "water";
  }

  // Update dynamic mechanisms: pressure plates unlocking doors & alphabetical/word gates unlocking
  function updateMechanisms(state) {
    // 1. Pressure plates
    const activeKeys = new Set();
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
      // 2. Ice Gates (open when targetLetters match current letters, or word before gate matches)
      if (obs.type === "gate") {
        if (state.targetLetters && state.targetLetters.length > 0) {
          obs.open = checkLettersMatch(state.letters, state.targetLetters);
        }
      }
    }

    // 3. Kangaroo Beacons & Contour trap check for Eraser enemies
    if (state.interpreter === "kng") {
      for (const b of state.beacons) {
        if (b.x === state.hero.x && b.y === state.hero.y) {
          b.activated = true;
        }
      }
      // If all beacons (at least 4) are activated and hero returned to start forming a closed contour,
      // neutralize any eraser enemies inside the bounding box of lines!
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

  // Evaluate condition AST node against current world state
  function evaluateCondition(state, condNode, lang = "ru") {
    const { hero, interpreter } = state;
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
          (nextObs && nextObs.type === "water");
        break;
      }

      case "IsHazard": {
        result = isFatalHazard(nextObs) || (nextObs && nextObs.type === "thin_ice");
        break;
      }

      case "IsEnemyAhead": {
        // True if an active enemy is currently at (nextX, nextY) OR will move into (nextX, nextY) next tick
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
        // Kangaroo: checks if there is already a line segment ahead from (x,y) to (nextX,nextY)
        // or if the current node already touches an existing line (classic 6.8.kng behavior)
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

  function predictEnemyNextPos(state, enemy) {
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

  function advanceEnemies(state, lang = "ru") {
    for (const enemy of state.enemies) {
      if (enemy.neutralized) continue;

      // Check collision before enemy moves
      if (enemy.x === state.hero.x && enemy.y === state.hero.y) {
        const err = new Error(formatError(lang, "ERR_ENEMY", enemy.name || enemy.type));
        err.code = "ERR_ENEMY";
        throw err;
      }

      const next = predictEnemyNextPos(state, enemy);
      enemy.x = next.x;
      enemy.y = next.y;
      enemy.dx = next.dx;
      enemy.dy = next.dy;

      // Eraser enemy erases lines touching its node
      if (enemy.type === "eraser" && state.interpreter === "kng") {
        removeLinesAtNode(state.lines, enemy.x, enemy.y);
      }

      // Check collision after enemy moves
      if (enemy.x === state.hero.x && enemy.y === state.hero.y) {
        const err = new Error(formatError(lang, "ERR_ENEMY", enemy.name || enemy.type));
        err.code = "ERR_ENEMY";
        throw err;
      }
    }
  }

  function failRuntime(lang, code, line, ...args) {
    const err = new Error(formatError(lang, code, ...args));
    err.code = code;
    err.line = line;
    throw err;
  }

  // Handle leaving a cell (e.g., Penguin leaving a Thin Ice cell turns it into open Water)
  function onLeaveCell(state, oldX, oldY) {
    const obs = getObstacleAt(state, oldX, oldY);
    if (obs && obs.type === "thin_ice") {
      obs.type = "water";
    }
  }

  // Execute one atomic command on world state
  function executeAtomicCommand(state, stmt, lang = "ru") {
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
        // 90 degrees clockwise: (1,0)->(0,1)->(-1,0)->(0,-1)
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

      // Ant directional commands: Left, Right, Up, Down
      if (cmd === "Left" || cmd === "Right" || cmd === "Up" || cmd === "Down") {
        const dirMap = {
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

        // Check if there is a letter at (targetX, targetY)
        const letterObj = getLetterAt(state, targetX, targetY);
        if (letterObj) {
          const pushX = targetX + d.dx;
          const pushY = targetY + d.dy;
          // Cannot push a letter outside the grid or into a second letter or wall
          if (isOutOfBounds(state, pushX, pushY)) {
            failRuntime(lang, "ERR_0x0A", line);
          }
          const pushObs = getObstacleAt(state, pushX, pushY);
          if (isBlockingObstacle(pushObs) || getLetterAt(state, pushX, pushY)) {
            failRuntime(lang, "ERR_0x0A", line);
          }

          // If pushed into a water pit ('pit'), the box fills the pit and creates a 'bridge'!
          if (pushObs && pushObs.type === "pit") {
            pushObs.type = "bridge";
            // Remove the letter box that became the bridge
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

      // Kangaroo & Penguin: Step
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

      // Kangaroo: Jump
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

        // World 2.0 mechanic: If Jump lands on a Spike hazard, Kangaroo leaps 2 nodes over the spike if possible!
        if (obsAhead && obsAhead.type === "spike") {
          const leapX = targetX + hero.dx;
          const leapY = targetY + hero.dy;
          if (!isOutOfBounds(state, leapX, leapY) && !isBlockingObstacle(getObstacleAt(state, leapX, leapY))) {
            // Draw line across or land cleanly past the spike
            targetX = leapX;
            targetY = leapY;
          }
        }

        hero.x = targetX;
        hero.y = targetY;
        state.lastEvent = "Jump";
        state.stepCount++;
        updateMechanisms(state);
        advanceEnemies(state, lang);
        return;
      }

      // Penguin: Pick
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

      // Penguin: Drop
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

      // Penguin: Swap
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

    // Penguin Memory Stack commands: Memorize, Restore, Forget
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

  function checkLettersMatch(actual, target) {
    if (actual.length !== target.length) return false;
    for (const t of target) {
      const found = actual.find((a) => a.x === t.x && a.y === t.y && a.char === t.char);
      if (!found) return false;
    }
    return true;
  }

  function checkLinesMatch(actual, target) {
    if (actual.length !== target.length) return false;
    for (const t of target) {
      if (!hasLineSegment(actual, t.x1, t.y1, t.x2, t.y2)) return false;
    }
    return true;
  }

  // Evaluate whether the mission / exercise goal has been achieved
  function evaluateMissionGoal(state) {
    const checks = [];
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

    if (!hasAnyGoal) return null; // Free-play / classic sample without goal criteria
    return checks.every(Boolean);
  }

  window.EdukaWorld = {
    gridScaleToSize,
    sizeToGridScale,
    createWorldState,
    cloneWorldState,
    normalizeSegment,
    hasLineSegment,
    addLineSegment,
    getLetterAt,
    getObstacleAt,
    getActiveEnemyAt,
    evaluateCondition,
    executeAtomicCommand,
    evaluateMissionGoal,
    updateMechanisms
  };
})();
