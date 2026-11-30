// Eduka+ Web 2.0 — Step-by-Step Virtual Machine with Time-Travel Snapshot History
// Compiles AST into an execution generator and records world snapshots at every step.

(function () {
  const { parseProgram } = window.EdukaParser;
  const {
    createWorldState,
    cloneWorldState,
    evaluateCondition,
    executeAtomicCommand,
    evaluateMissionGoal,
    updateMechanisms
  } = window.EdukaWorld;
  const { formatError } = window.EdukaI18n;

  const MAX_EXECUTION_STEPS = 2500;

  class EdukaVM {
    constructor() {
      this.reset(null, "", "ru");
    }

    reset(worldConfig, sourceCode, lang = "ru") {
      this.lang = lang;
      this.sourceCode = sourceCode || "";
      this.worldConfig = worldConfig || { interpreter: "ant", gridSize: 10 };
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
          description: "Начальное состояние",
          world: cloneWorldState(initialWorld)
        }
      ];
      this.cursor = 0;
    }

    compile(sourceCode, lang = "ru") {
      this.sourceCode = sourceCode;
      this.lang = lang;
      this.compileError = null;
      try {
        this.ast = parseProgram(sourceCode, lang);
        return { ok: true, ast: this.ast };
      } catch (err) {
        this.ast = null;
        this.compileError = {
          code: err.code || "ERR_SYNTAX",
          line: err.line || 1,
          message: err.message
        };
        return { ok: false, error: this.compileError };
      }
    }

    // Build full deterministic trace of snapshots up to completion, breakpoint, or runtime error
    buildTrace(sourceCode, lang = "ru") {
      this.reset(this.worldConfig, sourceCode, lang);
      const comp = this.compile(sourceCode, lang);
      if (!comp.ok) {
        return { ok: false, error: comp.error };
      }

      const workingWorld = cloneWorldState(this.snapshots[0].world);
      const procedures = this.ast.procedures;
      let totalOps = 0;

      const recordStep = (line, description) => {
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

      const guardLoop = (line) => {
        totalOps++;
        if (totalOps > MAX_EXECUTION_STEPS) {
          const err = new Error(formatError(lang, "ERR_0x0D"));
          err.code = "ERR_0x0D";
          err.line = line;
          throw err;
        }
      };

      const execBlock = (stmts) => {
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
        return { ok: true, snapshots: this.snapshots, missionSolved: this.missionSolved };
      } catch (err) {
        this.runtimeError = {
          code: err.code || "ERR_RUNTIME",
          line: err.line || 1,
          message: err.message
        };
        // Also record the final error state so user sees where the collision/trap occurred
        recordStep(this.runtimeError.line, `Error: ${this.runtimeError.message}`);
        return { ok: false, error: this.runtimeError, snapshots: this.snapshots };
      }
    }

    getCurrentSnapshot() {
      return this.snapshots[this.cursor] || this.snapshots[0];
    }

    canStepForward() {
      return this.cursor < this.snapshots.length - 1;
    }

    canStepBackward() {
      return this.cursor > 0;
    }

    stepForward() {
      if (this.canStepForward()) {
        this.cursor++;
      }
      return this.getCurrentSnapshot();
    }

    stepBackward() {
      if (this.canStepBackward()) {
        this.cursor--;
      }
      return this.getCurrentSnapshot();
    }

    seek(index) {
      const clamped = Math.max(0, Math.min(this.snapshots.length - 1, Number(index) || 0));
      this.cursor = clamped;
      return this.getCurrentSnapshot();
    }
  }

  window.EdukaVM = EdukaVM;
})();
