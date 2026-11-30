import {
  collapseToFileMacros,
  expandFileMacros,
  toCanonicalCode,
  translateCode
} from "./i18n";
import {
  GridLetter,
  GridLineSegment,
  InterpreterId,
  LanguageId,
  WorldConfig,
  WorldState
} from "./types";
import { gridScaleToSize, normalizeSegment, sizeToGridScale } from "./world";

export function parseAlgorithmFile(rawText: string, filenameHint = ""): WorldConfig {
  const text = rawText.replace(/\r\n/g, "\n");
  const fileInfoMatch = text.match(/\[File Info\]\s*\n\s*(\d+)\s+(\d+)/i);
  const kindId = fileInfoMatch ? Number(fileInfoMatch[2]) : -1;

  if (kindId === 3 || filenameHint.toLowerCase().endsWith(".etk")) {
    return parseExerciseFile(text);
  }

  let interpreter: InterpreterId = "ant";
  if (kindId === 0 || filenameHint.toLowerCase().endsWith(".kng")) interpreter = "kng";
  else if (kindId === 1 || filenameHint.toLowerCase().endsWith(".ant")) interpreter = "ant";
  else if (kindId === 2 || filenameHint.toLowerCase().endsWith(".tux")) interpreter = "tux";

  const dataMatch = text.match(/\[Data\]\s*\n\s*(-?\d+)\s+(-?\d+)\s+(-?\d+)\s+(-?\d+)\s+(\d+)/i);
  const heroStart = {
    x: dataMatch ? Number(dataMatch[1]) : 1,
    y: dataMatch ? Number(dataMatch[2]) : 1,
    dx: dataMatch ? Number(dataMatch[3]) : 1,
    dy: dataMatch ? Number(dataMatch[4]) : 0
  };
  const gridScale = dataMatch ? Number(dataMatch[5]) : 36;
  const gridSize = gridScaleToSize(gridScale);

  const letters: GridLetter[] = [];
  const gridMatch = text.match(/\[Grid\]\s*\n([\s\S]*?)\[Code\]/i);
  if (gridMatch) {
    const gridLines = gridMatch[1].split("\n");
    for (const gl of gridLines) {
      const trimmed = gl.trim();
      if (!trimmed || trimmed === "0 0") continue;
      const m = trimmed.match(/^(\d+)\s+(\d+)\s+(.+)$/);
      if (m) {
        const x = Number(m[1]);
        const y = Number(m[2]);
        const ch = m[3].trim();
        if (x > 0 && y > 0 && ch && ch !== "--") {
          letters.push({ x, y, char: ch[0] });
        }
      }
    }
  }

  const codeIdx = text.search(/\[Code\]/i);
  const rawCode = codeIdx >= 0 ? text.slice(codeIdx + 6).trim() : "Begin\nEnd";
  const canonicalCode = expandFileMacros(rawCode);

  return {
    fileType: "algorithm",
    interpreter,
    gridScale,
    gridSize,
    heroStart,
    letters,
    lines: [],
    obstacles: [],
    enemies: [],
    canonicalCode
  };
}

export function parseExerciseFile(blockText: string): WorldConfig {
  const lines = blockText.replace(/\r\n/g, "\n").split("\n");
  const dataIdx = lines.findIndex((l) => l.trim().toLowerCase() === "[data]");

  const l1 = (lines[dataIdx + 1] || "36 0 0 0").trim().split(/\s+/).map(Number);
  const l2 = (lines[dataIdx + 2] || "1 1 1 0").trim().split(/\s+/).map(Number);
  const l3 = (lines[dataIdx + 3] || "1 1 1 0").trim().split(/\s+/).map(Number);
  const author = (lines[dataIdx + 4] || "Eduka+ Team").trim();

  const gridScale = l1[0] || 36;
  const gridSize = gridScaleToSize(gridScale);
  const interpMap: Record<number, InterpreterId> = { 0: "ant", 1: "kng", 2: "tux" };
  const interpreter: InterpreterId = interpMap[l1[1]] || "ant";
  const durationMinutes = l1[2] || 15;
  const skillLevel = l1[3] || 0;

  const heroStart = { x: l2[0] || 1, y: l2[1] || 1, dx: l2[2] ?? 1, dy: l2[3] ?? 0 };
  const heroGoal = { x: l3[0] || 1, y: l3[1] || 1, dx: l3[2] ?? 1, dy: l3[3] ?? 0 };

  const gridIndices: number[] = [];
  lines.forEach((line, idx) => {
    if (line.trim().toLowerCase() === "[grid]") gridIndices.push(idx);
  });

  function decodeDenseGrid(startLineIdx: number) {
    const cellLetters: GridLetter[] = [];
    const edgeLines: GridLineSegment[] = [];
    const rawCells: Array<{ h: number; v: number; ch: string }> = [];
    for (let i = startLineIdx + 1; i < lines.length; i++) {
      const t = lines[i].trim();
      if (t.startsWith("[")) break;
      const m = t.match(/^(\d+)\s+(\d+)\s+(\S+)$/);
      if (m) {
        rawCells.push({
          h: Number(m[1]),
          v: Number(m[2]),
          ch: m[3]
        });
      }
    }
    const stride = Math.round(Math.sqrt(rawCells.length)) || 15;
    rawCells.forEach((cell, idx) => {
      const col = Math.floor(idx / stride) + 1;
      const row = (idx % stride) + 1;
      if (col <= gridSize && row <= gridSize) {
        if (cell.ch && cell.ch !== "--") {
          cellLetters.push({ x: col, y: row, char: cell.ch[0] });
        }
        if (cell.h === 1 && col + 1 <= gridSize) {
          edgeLines.push(normalizeSegment(col, row, col + 1, row));
        }
        if (cell.v === 1 && row + 1 <= gridSize) {
          edgeLines.push(normalizeSegment(col, row, col, row + 1));
        }
      }
    });
    return { letters: cellLetters, lines: edgeLines };
  }

  const initialGrid = gridIndices.length >= 1 ? decodeDenseGrid(gridIndices[0]) : { letters: [], lines: [] };
  const finalGrid = gridIndices.length >= 2 ? decodeDenseGrid(gridIndices[1]) : { letters: [], lines: [] };

  const descriptions: Record<string, { title: string; description: string; restrictions: string }> = {};
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().toLowerCase() === "[language]") {
      const langCodeRaw = (lines[i + 1] || "US").trim().toUpperCase();
      const lengths = (lines[i + 2] || "0 0 0").trim().split(/\s+/).map(Number);
      const payload = lines[i + 3] || "";
      const [len1, len2, len3] = lengths;
      const title = payload.slice(0, len1).trim();
      const desc = payload.slice(len1, len1 + len2).trim();
      const restr = payload.slice(len1 + len2, len1 + len2 + len3).trim();
      const mappedKey = langCodeRaw === "US" ? "en" : langCodeRaw.toLowerCase();
      descriptions[mappedKey] = { title, description: desc, restrictions: restr };
    }
  }

  return {
    fileType: "exercise",
    interpreter,
    gridScale,
    gridSize,
    durationMinutes,
    skillLevel,
    author,
    heroStart,
    heroGoal,
    letters: initialGrid.letters,
    lines: initialGrid.lines,
    targetLetters: finalGrid.letters,
    targetLines: finalGrid.lines,
    obstacles: [],
    enemies: [],
    descriptions,
    canonicalCode: "Begin\n  \nEnd"
  };
}

export function serializeAlgorithmFile(worldState: WorldState, sourceCode: string): string {
  const interpIdMap: Record<InterpreterId, number> = { kng: 0, ant: 1, tux: 2 };
  const interpId = interpIdMap[worldState.interpreter] ?? 1;
  const scale = worldState.gridScale || sizeToGridScale(worldState.gridSize || 10);
  const h = worldState.hero;

  let canonical = toCanonicalCode(sourceCode);
  if (worldState.interpreter === "tux") {
    canonical = collapseToFileMacros(canonical);
  }

  const gridLines = (worldState.letters || []).map((l) => `${l.x} ${l.y} ${l.char}`);
  gridLines.push("0 0");

  return [
    "Eduka+ File Format (Created by Program: Eduka+ Version: 1.6.0)",
    "[File Info]",
    `2 ${interpId}`,
    "[Data]",
    `${h.x} ${h.y} ${h.dx} ${h.dy} ${scale}`,
    "[Grid]",
    ...gridLines,
    "[Code]",
    canonical,
    ""
  ].join("\r\n");
}

export function generateHtmlReport(
  worldState: WorldState,
  sourceCode: string,
  lang: LanguageId,
  missionTitle: string
): string {
  const localizedCode = translateCode(sourceCode, lang);
  const interpNames: Record<InterpreterId, string> = {
    ant: "Муравей (Ant)",
    kng: "Кенгурёнок (Kangaroo)",
    tux: "Пингвин (Penguin / Tux)"
  };
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<title>Eduka+ Web 2.0 Report — ${missionTitle || "Algorithm"}</title>
<style>
  body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 32px; max-width: 840px; margin: 0 auto; }
  .card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 24px; margin-bottom: 20px; }
  h1 { margin-top: 0; color: #38bdf8; }
  pre { background: #090d16; padding: 16px; border-radius: 8px; color: #e2e8f0; font-family: Consolas, monospace; overflow-x: auto; line-height: 1.5; }
  .meta { color: #94a3b8; font-size: 14px; }
</style>
</head>
<body>
  <div class="card">
    <h1>Отчёт Eduka+ Web 2.0</h1>
    <p class="meta"><strong>Исполнитель:</strong> ${interpNames[worldState.interpreter]} &nbsp;|&nbsp; <strong>Поле:</strong> ${worldState.gridSize}×${worldState.gridSize} &nbsp;|&nbsp; <strong>Выполнено шагов:</strong> ${worldState.stepCount}</p>
    ${missionTitle ? `<p><strong>Задание:</strong> ${missionTitle}</p>` : ""}
    <h3>Код алгоритма:</h3>
    <pre>${localizedCode.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
  </div>
</body>
</html>`;
}
