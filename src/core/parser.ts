import { toCanonicalCode, formatError } from "./i18n";
import { LanguageId } from "./types";

export interface Token {
  type: "LITERAL" | "KW";
  value: string;
  line: number;
}

export function tokenizeCanonical(sourceCode: string): Token[] {
  const canonicalText = toCanonicalCode(sourceCode);
  const stripped = canonicalText.replace(/\{[\s\S]*?\}/g, (comment) =>
    comment.replace(/[^\n]/g, " ")
  );

  const lines = stripped.split(/\r?\n/);
  const tokens: Token[] = [];

  const multiWordPatterns = [
    "End Procedure",
    "End Repeat",
    "End While",
    "End If",
    "Border Will Follow",
    "Cell Contains Letter",
    "Pocket Contains Letter",
    "Can Remember",
    "Pocket Is Uppercase",
    "Cell Is Uppercase",
    "Cell = Pocket",
    "Cell > Pocket",
    "Cell < Pocket",
    "Pocket = Cell",
    "Pocket > Cell",
    "Pocket < Cell",
    "Cell =",
    "Cell >",
    "Cell <",
    "Pocket =",
    "Pocket >",
    "Pocket <",
    "Obstacle Ahead",
    "Hazard Ahead",
    "Enemy Ahead",
    "Enemy Near",
    "At Goal"
  ];

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    let rest = lines[i].trim();
    while (rest.length > 0) {
      const litMatch = rest.match(/^(?:`([^']*)'|'([^']*)')/);
      if (litMatch) {
        const val = litMatch[1] !== undefined ? litMatch[1] : litMatch[2];
        tokens.push({ type: "LITERAL", value: val, line: lineNum });
        rest = rest.slice(litMatch[0].length).trim();
        continue;
      }

      let matchedMulti = false;
      for (const phrase of multiWordPatterns) {
        const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
        const m = rest.match(new RegExp("^" + escaped + "(?![A-Za-z0-9_])", "i"));
        if (m) {
          tokens.push({ type: "KW", value: phrase, line: lineNum });
          rest = rest.slice(m[0].length).trim();
          matchedMulti = true;
          break;
        }
      }
      if (matchedMulti) continue;

      const wordMatch = rest.match(/^([A-Za-z0-9_А-Яа-яЁё><=]+)/u);
      if (wordMatch) {
        const w = wordMatch[1];
        if (/^\d+$/.test(w)) {
          tokens.push({ type: "LITERAL", value: w, line: lineNum });
        } else {
          tokens.push({ type: "KW", value: w, line: lineNum });
        }
        rest = rest.slice(w.length).trim();
        continue;
      }

      rest = rest.slice(1).trim();
    }
  }

  return tokens;
}

function normKw(val?: string): string {
  return (val || "").trim().toLowerCase();
}

export function parseProgram(sourceCode: string, lang: LanguageId = "ru") {
  const tokens = tokenizeCanonical(sourceCode);
  let pos = 0;
  const procedures = new Map<string, { name: string; body: any[]; line: number }>();

  function peek(offset = 0): Token | null {
    return tokens[pos + offset] || null;
  }

  function next(): Token | null {
    return tokens[pos++] || null;
  }

  function fail(errCode: string, line: number, ...args: any[]): never {
    const msg = formatError(lang, errCode, ...args);
    const error: any = new Error(msg);
    error.code = errCode;
    error.line = line || (peek() ? peek()!.line : 1);
    throw error;
  }

  function readIdentifierOrLiteral(contextCmd: string, missingErrCode: string): string {
    const tok = peek();
    if (!tok) {
      fail(missingErrCode, tokens.length ? tokens[tokens.length - 1].line : 1, contextCmd);
    }
    if (tok.type === "LITERAL") {
      next();
      return tok.value;
    }
    const reserved = new Set([
      "begin", "end", "procedure", "end procedure", "call",
      "if", "then", "else", "end if", "repeat", "times", "end repeat",
      "while", "do", "end while", "until", "not"
    ]);
    if (tok.type === "KW" && !reserved.has(normKw(tok.value))) {
      next();
      return tok.value;
    }
    fail(missingErrCode, tok.line, contextCmd);
  }

  function parseCondition(lineHint: number) {
    let negated = false;
    const first = peek();
    if (!first) {
      fail("ERR_0x03", lineHint, "EOF");
    }
    if (normKw(first.value) === "not") {
      negated = true;
      next();
    }
    const condTok = next();
    if (!condTok) {
      fail("ERR_0x03", first.line, "Not");
    }
    const cName = normKw(condTok.value);

    if (cName === "can remember") {
      const memName = readIdentifierOrLiteral("Can Remember", "ERR_0x18");
      return { kind: "CanRemember", arg: memName, negated, line: condTok.line };
    }

    const letterCompareMap: Record<string, string> = {
      "cell =": "CellEqChar",
      "cell >": "CellGtChar",
      "cell <": "CellLtChar",
      "pocket =": "PocketEqChar",
      "pocket >": "PocketGtChar",
      "pocket <": "PocketLtChar"
    };
    if (letterCompareMap[cName]) {
      const letter = readIdentifierOrLiteral(condTok.value, "ERR_0x19");
      if (!letter || letter.length !== 1) {
        fail("ERR_0x19", condTok.line, letter || "");
      }
      return {
        kind: letterCompareMap[cName],
        arg: letter,
        negated,
        line: condTok.line
      };
    }

    const simpleCondMap: Record<string, string> = {
      "isborder": "IsBorder",
      "border will follow": "IsBorder",
      "isobstacle": "IsObstacle",
      "obstacle ahead": "IsObstacle",
      "isline": "IsLine",
      "cell contains letter": "CellHasLetter",
      "pocket contains letter": "PocketHasLetter",
      "cell = pocket": "CellEqPocket",
      "pocket = cell": "CellEqPocket",
      "cell > pocket": "CellGtPocket",
      "pocket < cell": "CellGtPocket",
      "cell < pocket": "CellLtPocket",
      "pocket > cell": "CellLtPocket",
      "pocket is uppercase": "PocketIsUpper",
      "cell is uppercase": "CellIsUpper",
      "ishazard": "IsHazard",
      "hazard ahead": "IsHazard",
      "isenemyahead": "IsEnemyAhead",
      "enemy ahead": "IsEnemyAhead",
      "isenemynear": "IsEnemyNear",
      "enemy near": "IsEnemyNear",
      "isgoal": "IsGoal",
      "at goal": "IsGoal"
    };

    if (simpleCondMap[cName]) {
      return {
        kind: simpleCondMap[cName],
        arg: null,
        negated,
        line: condTok.line
      };
    }

    fail("ERR_0x03", condTok.line, condTok.value);
  }

  function parseStatements(stopKeywords: string[]): any[] {
    const stmts: any[] = [];
    const stopSet = new Set(stopKeywords.map((s) => s.toLowerCase()));

    while (pos < tokens.length) {
      const tok = peek()!;
      const kw = normKw(tok.value);
      if (stopSet.has(kw)) {
        break;
      }

      next();

      if (kw === "if") {
        const cond = parseCondition(tok.line);
        const thenTok = peek();
        if (!thenTok || normKw(thenTok.value) !== "then") {
          fail("ERR_0x05", tok.line, "Then", "If");
        }
        next();
        const thenBody = parseStatements(["else", "end if"]);
        if (thenBody.length === 0) {
          fail("ERR_0x07", tok.line, "If");
        }
        let elseBody: any[] = [];
        const nextTok = peek();
        if (nextTok && normKw(nextTok.value) === "else") {
          next();
          elseBody = parseStatements(["end if"]);
          if (elseBody.length === 0) {
            fail("ERR_0x07", nextTok.line, "Else");
          }
        }
        const endIfTok = peek();
        if (!endIfTok || normKw(endIfTok.value) !== "end if") {
          fail("ERR_0x05", tok.line, "End If", "If");
        }
        next();
        stmts.push({
          type: "If",
          condition: cond,
          thenBody,
          elseBody,
          line: tok.line
        });
        continue;
      }

      if (kw === "while") {
        const cond = parseCondition(tok.line);
        const doTok = peek();
        if (!doTok || normKw(doTok.value) !== "do") {
          fail("ERR_0x05", tok.line, "Do", "While");
        }
        next();
        const body = parseStatements(["end while"]);
        if (body.length === 0) {
          fail("ERR_0x07", tok.line, "While");
        }
        const endWhileTok = peek();
        if (!endWhileTok || normKw(endWhileTok.value) !== "end while") {
          fail("ERR_0x05", tok.line, "End While", "While");
        }
        next();
        stmts.push({
          type: "While",
          condition: cond,
          body,
          line: tok.line
        });
        continue;
      }

      if (kw === "repeat") {
        const possibleCount = peek();
        const possibleTimes = peek(1);
        const isRepeatTimes =
          possibleCount &&
          (possibleCount.type === "LITERAL" || /^\d+$/.test(possibleCount.value)) &&
          possibleTimes &&
          normKw(possibleTimes.value) === "times";

        if (isRepeatTimes) {
          const countTok = next()!;
          next();
          const countVal = parseInt(countTok.value, 10);
          if (!Number.isFinite(countVal) || countVal <= 0) {
            fail("ERR_0x06", countTok.line, countTok.value);
          }
          const body = parseStatements(["end repeat"]);
          if (body.length === 0) {
            fail("ERR_0x07", tok.line, "Repeat Times");
          }
          const endRepTok = peek();
          if (!endRepTok || normKw(endRepTok.value) !== "end repeat") {
            fail("ERR_0x05", tok.line, "End Repeat", "Repeat");
          }
          next();
          stmts.push({
            type: "RepeatTimes",
            count: countVal,
            body,
            line: tok.line
          });
        } else {
          const body = parseStatements(["until"]);
          if (body.length === 0) {
            fail("ERR_0x07", tok.line, "Repeat..Until");
          }
          const untilTok = peek();
          if (!untilTok || normKw(untilTok.value) !== "until") {
            fail("ERR_0x05", tok.line, "Until", "Repeat");
          }
          next();
          const cond = parseCondition(untilTok.line);
          stmts.push({
            type: "RepeatUntil",
            condition: cond,
            body,
            line: tok.line,
            untilLine: untilTok.line
          });
        }
        continue;
      }

      if (kw === "call") {
        const procName = readIdentifierOrLiteral("Call", "ERR_0x10");
        stmts.push({
          type: "Call",
          name: procName,
          line: tok.line
        });
        continue;
      }

      if (kw === "memorize" || kw === "restore" || kw === "forget") {
        const memName = readIdentifierOrLiteral(tok.value, "ERR_0x18");
        const cmdCap = kw.charAt(0).toUpperCase() + kw.slice(1);
        stmts.push({
          type: "MemoryCommand",
          command: cmdCap,
          name: memName,
          line: tok.line
        });
        continue;
      }

      const atomicCommands: Record<string, string> = {
        step: "Step",
        jump: "Jump",
        rotate: "Rotate",
        left: "Left",
        right: "Right",
        up: "Up",
        down: "Down",
        pick: "Pick",
        drop: "Drop",
        swap: "Swap",
        wait: "Wait"
      };

      if (atomicCommands[kw]) {
        stmts.push({
          type: "Command",
          command: atomicCommands[kw],
          line: tok.line
        });
        continue;
      }

      fail("ERR_0x12", tok.line, tok.value);
    }

    return stmts;
  }

  while (pos < tokens.length && normKw(peek()?.value) === "procedure") {
    const procTok = next()!;
    const procName = readIdentifierOrLiteral("Procedure", "ERR_0x0E");
    const key = procName.toLowerCase();
    if (procedures.has(key)) {
      fail("ERR_0x0F", procTok.line, procName);
    }
    const body = parseStatements(["end procedure"]);
    if (body.length === 0) {
      fail("ERR_0x07", procTok.line, `Procedure ${procName}`);
    }
    const endProc = peek();
    if (!endProc || normKw(endProc.value) !== "end procedure") {
      fail("ERR_0x05", procTok.line, "End Procedure", "Procedure");
    }
    next();
    procedures.set(key, {
      name: procName,
      body,
      line: procTok.line
    });
  }

  const beginTok = peek();
  if (!beginTok || normKw(beginTok.value) !== "begin") {
    fail("ERR_0x16", beginTok ? beginTok.line : 1);
  }
  next();

  const mainBody = parseStatements(["end"]);
  const endTok = peek();
  if (!endTok || normKw(endTok.value) !== "end") {
    fail("ERR_0x01", tokens.length ? tokens[tokens.length - 1].line : beginTok.line);
  }
  next();

  function validateCalls(stmts: any[]) {
    for (const s of stmts) {
      if (s.type === "Call") {
        const key = s.name.toLowerCase();
        if (!procedures.has(key)) {
          fail("ERR_0x11", s.line, s.name);
        }
      } else if (s.type === "If") {
        validateCalls(s.thenBody);
        validateCalls(s.elseBody);
      } else if (s.type === "While" || s.type === "RepeatTimes" || s.type === "RepeatUntil") {
        validateCalls(s.body);
      }
    }
  }
  for (const proc of procedures.values()) {
    validateCalls(proc.body);
  }
  validateCalls(mainBody);

  return {
    ok: true,
    procedures,
    body: mainBody,
    beginLine: beginTok.line,
    endLine: endTok.line
  };
}
