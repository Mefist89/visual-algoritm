import { formatError } from "./i18n";
import { parseProgram } from "./parser";
import { LanguageId, VMSnapshot, WorldConfig } from "./types";
import {
  cloneWorldState,
  createWorldState,
  evaluateCondition,
  evaluateMissionGoal,
  executeAtomicCommand,
  updateMechanisms
} from "./world";

const MAX_EXECUTION_STEPS = 2500;

export class EdukaVM {
  lang: LanguageId = "ru";
  sourceCode = "";
  worldConfig: WorldConfig = {
    interpreter: "ant",
    gridSize: 10,
    heroStart: { x: 1, y: 1, dx: 1, dy: 0 }
  };
  ast: any = null;
  compileError: { code: string; line: number; message: string } | null = null;
  runtimeError: { code: string; line: number; message: string } | null = null;
  finished = false;
  missionSolved: boolean | null = null;
  everSolved = false;
  snapshots: VMSnapshot[] = [];
  cursor = 0;

  constructor() {
    this.reset(this.worldConfig, "", "ru");
  }

  reset(worldConfig: WorldConfig, sourceCode: string, lang: LanguageId = "ru") {
    this.lang = lang;
    this.sourceCode = sourceCode || "";
    this.worldConfig = worldConfig || {
      interpreter: "ant",
      gridSize: 10,
      heroStart: { x: 1, y: 1, dx: 1, dy: 0 }
    };
    this.ast = null;
    this.compileError = null;
    this.runtimeError = null;
    this.finished = false;
    this.missionSolved = null;
    this.everSolved = false;

    const initialWorld = createWorldState(this.worldConfig);
    updateMechanisms(initialWorld);

    this.snapshots = [
      {
        stepIndex: 0,
        line: 1,
        description: "Start",
        world: cloneWorldState(initialWorld)
      }
    ];
    this.cursor = 0;
  }

  compile(sourceCode: string, lang: LanguageId = "ru") {
    this.sourceCode = sourceCode;
    this.lang = lang;
    this.compileError = null;
    try {
      this.ast = parseProgram(sourceCode, lang);
      return { ok: true as const, ast: this.ast };
    } catch (err: any) {
      this.ast = null;
      this.compileError = {
        code: err.code || "ERR_SYNTAX",
        line: err.line || 1,
        message: err.message
      };
      return { ok: false as const, error: this.compileError };
    }
  }

  buildTrace(sourceCode: string, lang: LanguageId = "ru") {
    this.reset(this.worldConfig, sourceCode, lang);
    const comp = this.compile(sourceCode, lang);
    if (!comp.ok) {
      return { ok: false as const, error: comp.error, snapshots: this.snapshots };
    }

    const workingWorld = cloneWorldState(this.snapshots[0].world);
    const procedures = this.ast.procedures;
    let totalOps = 0;

    const recordStep = (line: number, description: string) => {
      const snapWorld = cloneWorldState(workingWorld);
      const solvedNow = evaluateMissionGoal(snapWorld);
      if (solvedNow === true) {
        this.everSolved = true;
      }
      this.snapshots.push({
        stepIndex: this.snapshots.length,
        line,
        description,
        world: snapWorld,
        solved: solvedNow
      });
    };

    const guardLoop = (line: number) => {
      totalOps++;
      if (totalOps > MAX_EXECUTION_STEPS) {
        const err: any = new Error(formatError(lang, "ERR_0x0D"));
        err.code = "ERR_0x0D";
        err.line = line;
        throw err;
      }
    };

    const execBlock = (stmts: any[]) => {
      for (const stmt of stmts) {
        guardLoop(stmt.line);

        if (stmt.type === "Command" || stmt.type === "MemoryCommand") {
          executeAtomicCommand(workingWorld, stmt, lang);
          recordStep(stmt.line, workingWorld.lastEvent || stmt.command);
        } else if (stmt.type === "Call") {
          const proc = procedures.get(stmt.name.toLowerCase());
          recordStep(stmt.line, `Call ${stmt.name}`);
          execBlock(proc.body);
        } else if (stmt.type === "If") {
          const condVal = evaluateCondition(workingWorld, stmt.condition, lang);
          recordStep(stmt.line, `If -> ${condVal ? "True" : "False"}`);
          if (condVal) {
            execBlock(stmt.thenBody);
          } else if (stmt.elseBody && stmt.elseBody.length > 0) {
            execBlock(stmt.elseBody);
          }
        } else if (stmt.type === "RepeatTimes") {
          for (let i = 0; i < stmt.count; i++) {
            guardLoop(stmt.line);
            recordStep(stmt.line, `Repeat (${i + 1}/${stmt.count})`);
            execBlock(stmt.body);
          }
        } else if (stmt.type === "While") {
          while (true) {
            guardLoop(stmt.line);
            const condVal = evaluateCondition(workingWorld, stmt.condition, lang);
            recordStep(stmt.line, `While -> ${condVal ? "True" : "False"}`);
            if (!condVal) break;
            execBlock(stmt.body);
          }
        } else if (stmt.type === "RepeatUntil") {
          while (true) {
            guardLoop(stmt.line);
            execBlock(stmt.body);
            const condVal = evaluateCondition(workingWorld, stmt.condition, lang);
            recordStep(stmt.untilLine || stmt.line, `Until -> ${condVal ? "True" : "False"}`);
            if (condVal) break;
          }
        }
      }
    };

    try {
      execBlock(this.ast.body);
      recordStep(this.ast.endLine, "End");
      this.finished = true;
      this.missionSolved = evaluateMissionGoal(workingWorld);
      return { ok: true as const, snapshots: this.snapshots, missionSolved: this.missionSolved };
    } catch (err: any) {
      this.runtimeError = {
        code: err.code || "ERR_RUNTIME",
        line: err.line || 1,
        message: err.message
      };
      recordStep(this.runtimeError.line, `Error: ${this.runtimeError.message}`);
      return { ok: false as const, error: this.runtimeError, snapshots: this.snapshots };
    }
  }

  getCurrentSnapshot(): VMSnapshot {
    return this.snapshots[this.cursor] || this.snapshots[0];
  }

  canStepForward(): boolean {
    return this.cursor < this.snapshots.length - 1;
  }

  canStepBackward(): boolean {
    return this.cursor > 0;
  }

  stepForward(): VMSnapshot {
    if (this.canStepForward()) {
      this.cursor++;
    }
    return this.getCurrentSnapshot();
  }

  stepBackward(): VMSnapshot {
    if (this.canStepBackward()) {
      this.cursor--;
    }
    return this.getCurrentSnapshot();
  }

  seek(index: number): VMSnapshot {
    const clamped = Math.max(0, Math.min(this.snapshots.length - 1, Number(index) || 0));
    this.cursor = clamped;
    return this.getCurrentSnapshot();
  }
}

export function countActiveCodeLines(code: string): number {
  const withoutComments = code.replace(/\{[\s\S]*?\}/g, "");
  return withoutComments
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0).length;
}

export function calculateMissionStars(
  stepsUsed: number,
  codeLinesUsed: number,
  parSteps = 20,
  parLines = 15
): number {
  if (stepsUsed <= parSteps && codeLinesUsed <= parLines) return 3;
  if (stepsUsed <= Math.round(parSteps * 1.4) || codeLinesUsed <= Math.round(parLines * 1.3)) return 2;
  return 1;
}
