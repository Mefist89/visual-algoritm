// Eduka+ Web 2.0 — File Format Parser & Exporter (Files.pas + ASynEdukaExportHTML.pas port)
// Supports .ant, .kng, .tux (Format 2 0..2), .etk (Format 2 3), .ett (Format 2 4), and HTML export.

(function () {
  const { expandFileMacros, collapseToFileMacros, toCanonicalCode, translateCode } = window.EdukaI18n;
  const { gridScaleToSize, sizeToGridScale, normalizeSegment } = window.EdukaWorld;

  // Parse a classic .ant, .kng, or .tux file string
  function parseAlgorithmFile(rawText, filenameHint = "") {
    const text = rawText.replace(/\r\n/g, "\n");
    const fileInfoMatch = text.match(/\[File Info\]\s*\n\s*(\d+)\s+(\d+)/i);
    const kindId = fileInfoMatch ? Number(fileInfoMatch[2]) : -1;

    // If it's an exercise (.etk, 2 3) or test (.ett, 2 4), delegate
    if (kindId === 3 || filenameHint.toLowerCase().endsWith(".etk")) {
      return parseExerciseFile(text);
    }
    if (kindId === 4 || filenameHint.toLowerCase().endsWith(".ett")) {
      return parseTestFile(text);
    }

    let interpreter = "ant";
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

    const letters = [];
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
    let rawCode = codeIdx >= 0 ? text.slice(codeIdx + 6).trim() : "Begin\nEnd";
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

  // Parse a classic .etk Exercise file (Format 2 3)
  function parseExerciseBlock(blockText) {
    const lines = blockText.replace(/\r\n/g, "\n").split("\n");
    const dataIdx = lines.findIndex((l) => l.trim().toLowerCase() === "[data]");
    if (dataIdx < 0) return null;

    // Line 1: <GridScale> <InterpreterID (0=ant, 1=kng, 2=tux)> <Duration> <Skill>
    const l1 = (lines[dataIdx + 1] || "36 0 0 0").trim().split(/\s+/).map(Number);
    const l2 = (lines[dataIdx + 2] || "1 1 1 0").trim().split(/\s+/).map(Number);
    const l3 = (lines[dataIdx + 3] || "1 1 1 0").trim().split(/\s+/).map(Number);
    const author = (lines[dataIdx + 4] || "Eduka+ Team").trim();

    const gridScale = l1[0] || 36;
    const gridSize = gridScaleToSize(gridScale);
    const interpMap = { 0: "ant", 1: "kng", 2: "tux" };
    const interpreter = interpMap[l1[1]] || "ant";
    const durationMinutes = l1[2] || 15;
    const skillLevel = l1[3] || 0;

    const heroStart = { x: l2[0] || 1, y: l2[1] || 1, dx: l2[2] ?? 1, dy: l2[3] ?? 0 };
    const heroGoal = { x: l3[0] || 1, y: l3[1] || 1, dx: l3[2] ?? 1, dy: l3[3] ?? 0 };

    // Extract the two [Grid] sections (Initial Grid and Final Target Grid)
    const gridIndices = [];
    lines.forEach((line, idx) => {
      if (line.trim().toLowerCase() === "[grid]") gridIndices.push(idx);
    });

    function decodeDenseGrid(startLineIdx) {
      const cellLetters = [];
      const edgeLines = [];
      // Eduka+ stores 15x15 = 225 cells (or 10x10 = 100 cells in .ett) in column-major or row-major order
      const rawCells = [];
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

    // Parse [Language] sections (US, RO, RU)
    const descriptions = {};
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

  function parseExerciseFile(rawText) {
    return parseExerciseBlock(rawText);
  }

  function parseTestFile(rawText) {
    const blocks = rawText.split(/\[Exercise\]/i).slice(1);
    const exercises = blocks.map((b) => parseExerciseBlock(b)).filter(Boolean);
    return {
      fileType: "test",
      exercises
    };
  }

  // Serialize current state & code back to classic .ant / .kng / .tux format
  function serializeAlgorithmFile(worldState, sourceCode) {
    const interpIdMap = { kng: 0, ant: 1, tux: 2 };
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

  // Export an HTML Report (like ASynEdukaExportHTML.pas)
  function generateHtmlReport(worldState, sourceCode, lang, missionTitle) {
    const localizedCode = translateCode(sourceCode, lang);
    const interpNames = {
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

  window.EdukaFiles = {
    parseAlgorithmFile,
    parseExerciseFile,
    parseTestFile,
    serializeAlgorithmFile,
    generateHtmlReport
  };
})();
