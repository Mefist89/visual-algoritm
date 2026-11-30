"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  GameModeId,
  InterpreterId,
  LanguageId,
  LeaderboardEntry,
  LevelProgressRecord,
  ObstacleType,
  WorldConfig
} from "@/core/types";
import { LANGUAGES, translateCode } from "@/core/i18n";
import { calculateMissionStars, countActiveCodeLines, EdukaVM } from "@/core/vm";
import { generateHtmlReport, parseAlgorithmFile, serializeAlgorithmFile } from "@/core/files";
import { EDUKA_QUESTS_2_0 } from "@/data/quests-2.0";
import { EDUKA_CLASSIC_BUNDLE } from "@/data/classic-bundle";

const EdukaMonacoEditor = dynamic(() => import("@/components/EdukaMonacoEditor"), { ssr: false });
const PhaserBoard = dynamic(() => import("@/components/PhaserBoard"), { ssr: false });

export default function EdukaDashboardPage() {
  const [lang, setLang] = useState<LanguageId>("ru");
  const [mode, setMode] = useState<GameModeId>("quest");
  const [hero, setHero] = useState<InterpreterId>("ant");
  const [selectedItemId, setSelectedItemId] = useState<string>("ant-q1");
  const [code, setCode] = useState<string>("");
  const [paletteTab, setPaletteTab] = useState<"basic" | "compound" | "conditions">("basic");
  const [viewMode, setViewMode] = useState<"play" | "target">("play");
  const [activeBrush, setActiveBrush] = useState<string>("letter");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const vmRef = useRef<EdukaVM>(new EdukaVM());
  const [worldConfig, setWorldConfig] = useState<WorldConfig>({
    interpreter: "ant",
    gridSize: 8,
    heroStart: { x: 1, y: 1, dx: 1, dy: 0 }
  });
  const [currentSnap, setCurrentSnap] = useState(() => vmRef.current.getCurrentSnapshot());
  const [stepCountTotal, setStepCountTotal] = useState<number>(0);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [errorInfo, setErrorInfo] = useState<{ line: number; message: string } | null>(null);
  const [breakpoints, setBreakpoints] = useState<Set<number>>(new Set());
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [speedLevel, setSpeedLevel] = useState<number>(6);
  const [logs, setLogs] = useState<Array<{ id: number; kind: "ok" | "err" | "info"; text: string }>>([
    {
      id: 1,
      kind: "info",
      text: "Добро пожаловать в Eduka+ Web 2.0 (Next.js + Monaco Editor + Phaser 3 WebGL)!"
    }
  ]);

  // 3-Star Progression & Leaderboard
  const [progressMap, setProgressMap] = useState<Record<string, LevelProgressRecord>>({});
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [playerName, setPlayerName] = useState<string>("Алгоритмист");
  const [lastEarnedStars, setLastEarnedStars] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const soundsRef = useRef<Record<string, HTMLAudioElement>>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      soundsRef.current = {
        tick: new Audio("/assets/sounds/sndtick.wav"),
        success: new Audio("/assets/sounds/sndsuccess.wav"),
        error: new Audio("/assets/sounds/snderror.wav"),
        rerror: new Audio("/assets/sounds/sndrerror.wav"),
        info: new Audio("/assets/sounds/sndinfo.wav")
      };
      try {
        const saved = localStorage.getItem("eduka_progress_v2");
        if (saved) setProgressMap(JSON.parse(saved));
      } catch {}
      fetchLeaderboard();
    }
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      if (data.entries) setLeaderboard(data.entries);
    } catch {}
  };

  const playSound = (name: string) => {
    if (!soundEnabled) return;
    const s = soundsRef.current[name];
    if (s) {
      try {
        s.currentTime = 0;
        s.play().catch(() => {});
      } catch {}
    }
  };

  const addLog = (kind: "ok" | "err" | "info", text: string) => {
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    setLogs((prev) => [{ id: Date.now() + Math.random(), kind, text: `[${time}] ${text}` }, ...prev.slice(0, 39)]);
  };

  // Populate item list for current mode & hero
  const getSelectableItems = (targetMode: GameModeId, targetHero: InterpreterId) => {
    if (targetMode === "quest") {
      return EDUKA_QUESTS_2_0.filter((q) => q.interpreter === targetHero).map((q) => ({
        id: q.id,
        label: `${q.title[lang] || q.title.ru} [${q.difficulty}]`
      }));
    }
    if (targetMode === "classic") {
      return ((EDUKA_CLASSIC_BUNDLE as any).samples || [])
        .filter((s: any) => s.interpreter === targetHero)
        .map((s: any) => ({
          id: s.id,
          label: `📄 ${s.id} (Classic 1.6)`
        }));
    }
    if (targetMode === "exercises") {
      return ((EDUKA_CLASSIC_BUNDLE as any).exercises || []).map((ex: any) => ({
        id: ex.id,
        label: `🏆 Задача ${ex.id}`
      }));
    }
    return [{ id: "sandbox-custom", label: "🛠️ Свободная карта (Phaser 3 Конструктор)" }];
  };

  const loadItem = (itemId: string, targetMode = mode, targetHero = hero, targetLang = lang) => {
    setIsRunning(false);
    setErrorInfo(null);
    setActiveLine(null);
    setLastEarnedStars(null);
    setSelectedItemId(itemId);

    let cfg: WorldConfig;
    let initialCode = "Begin\n  \nEnd";

    if (targetMode === "quest") {
      const q = EDUKA_QUESTS_2_0.find((x) => x.id === itemId) || EDUKA_QUESTS_2_0[0];
      cfg = {
        interpreter: q.interpreter,
        gridSize: q.gridSize,
        heroStart: { ...q.heroStart },
        heroGoal: q.heroGoal ? { ...q.heroGoal } : null,
        letters: q.letters.map((l) => ({ ...l })),
        targetLetters: q.targetLetters.map((l) => ({ ...l })),
        requiredBeacons: (q.requiredBeacons || []).map((b) => ({ ...b })),
        obstacles: q.obstacles.map((o) => ({ ...o })),
        enemies: q.enemies.map((e) => ({ ...e }))
      };
      initialCode = translateCode(q.starterCode, targetLang);
    } else if (targetMode === "classic") {
      const s =
        ((EDUKA_CLASSIC_BUNDLE as any).samples || []).find((x: any) => x.id === itemId) ||
        (EDUKA_CLASSIC_BUNDLE as any).samples[0];
      cfg = parseAlgorithmFile(s.raw, s.id);
      initialCode = translateCode(cfg.canonicalCode || "Begin\nEnd", targetLang);
    } else if (targetMode === "exercises") {
      const ex =
        ((EDUKA_CLASSIC_BUNDLE as any).exercises || []).find((x: any) => x.id === itemId) ||
        (EDUKA_CLASSIC_BUNDLE as any).exercises[0];
      cfg = parseAlgorithmFile(ex.raw, ex.id);
      setHero(cfg.interpreter);
      initialCode = translateCode(cfg.canonicalCode || "Begin\n  \nEnd", targetLang);
    } else {
      cfg = {
        interpreter: targetHero,
        gridSize: 8,
        heroStart: { x: 1, y: 1, dx: 1, dy: 0 },
        heroGoal: { x: 8, y: 8 },
        letters: [{ x: 3, y: 2, char: "A" }],
        obstacles: [{ x: 4, y: 4, type: "wall" }],
        enemies: [
          {
            id: "sandbox-enemy",
            type: targetHero === "ant" ? "patrol" : targetHero === "kng" ? "eraser" : "drone",
            name: "Страж",
            x: 5,
            y: 3,
            dx: 0,
            dy: 1,
            minX: 5,
            maxX: 5,
            minY: 2,
            maxY: 6
          }
        ]
      };
      initialCode = translateCode("Begin\n  \nEnd", targetLang);
    }

    setWorldConfig(cfg);
    setCode(initialCode);
    vmRef.current.reset(cfg, initialCode, targetLang);
    setCurrentSnap(vmRef.current.getCurrentSnapshot());
    setStepCountTotal(0);
  };

  useEffect(() => {
    loadItem("ant-q1", "quest", "ant", "ru");
  }, []);

  // Playback interval loop
  useEffect(() => {
    if (!isRunning) return;
    const delayMs = Math.max(45, 550 - speedLevel * 48);
    const timer = setInterval(() => {
      const vm = vmRef.current;
      if (!vm.canStepForward()) {
        setIsRunning(false);
        handleTraceFinished();
        return;
      }
      const snap = vm.stepForward();
      playSound("tick");
      setCurrentSnap(snap);
      setActiveLine(snap.line);

      if (breakpoints.has(snap.line)) {
        setIsRunning(false);
        addLog("info", `🔴 Пауза на точке останова (строка ${snap.line})`);
      }
    }, delayMs);

    return () => clearInterval(timer);
  }, [isRunning, speedLevel, breakpoints]);

  const handleLanguageChange = (newLang: LanguageId) => {
    setLang(newLang);
    if (code.trim().length > 0) {
      setCode(translateCode(code, newLang));
    }
  };

  const handleModeChange = (newMode: GameModeId) => {
    setMode(newMode);
    const items = getSelectableItems(newMode, hero);
    if (items.length > 0) {
      loadItem(items[0].id, newMode, hero, lang);
    }
  };

  const handleHeroChange = (newHero: InterpreterId) => {
    setHero(newHero);
    const items = getSelectableItems(mode, newHero);
    if (items.length > 0) {
      loadItem(items[0].id, mode, newHero, lang);
    }
  };

  const handleCheckSyntax = () => {
    const res = vmRef.current.compile(code, lang);
    if (res.ok) {
      setErrorInfo(null);
      playSound("info");
      addLog("ok", LANGUAGES[lang].ui.syntaxOk);
      return true;
    } else {
      setErrorInfo({ line: res.error.line, message: res.error.message });
      playSound("error");
      addLog("err", `[${LANGUAGES[lang].ui.lineLabel} ${res.error.line}] ${res.error.message}`);
      return false;
    }
  };

  const ensureTracePrepared = () => {
    const vm = vmRef.current;
    if (vm.snapshots.length <= 1 || vm.cursor === 0 || !vm.canStepForward()) {
      vm.reset(worldConfig, code, lang);
      const res = vm.buildTrace(code, lang);
      if (!res.ok && vm.compileError) {
        setErrorInfo({ line: res.error.line, message: res.error.message });
        playSound("error");
        addLog("err", `[${LANGUAGES[lang].ui.lineLabel} ${res.error.line}] ${res.error.message}`);
        return false;
      }
      setErrorInfo(null);
      setStepCountTotal(Math.max(0, vm.snapshots.length - 1));
    }
    return true;
  };

  const handleToggleRun = () => {
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    if (!ensureTracePrepared()) return;
    setIsRunning(true);
  };

  const handleStepForward = () => {
    setIsRunning(false);
    if (vmRef.current.snapshots.length <= 1) {
      if (!ensureTracePrepared()) return;
    }
    if (vmRef.current.canStepForward()) {
      const snap = vmRef.current.stepForward();
      playSound("tick");
      setCurrentSnap(snap);
      setActiveLine(snap.line);
      if (!vmRef.current.canStepForward()) {
        handleTraceFinished();
      }
    }
  };

  const handleStepBackward = () => {
    setIsRunning(false);
    if (vmRef.current.canStepBackward()) {
      const snap = vmRef.current.stepBackward();
      setCurrentSnap(snap);
      setActiveLine(snap.stepIndex > 0 ? snap.line : null);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setActiveLine(null);
    setErrorInfo(null);
    setLastEarnedStars(null);
    vmRef.current.reset(worldConfig, code, lang);
    setCurrentSnap(vmRef.current.getCurrentSnapshot());
    setStepCountTotal(0);
  };

  const handleTraceFinished = async () => {
    const vm = vmRef.current;
    if (vm.runtimeError) {
      setErrorInfo({ line: vm.runtimeError.line, message: vm.runtimeError.message });
      playSound("rerror");
      addLog("err", `[${LANGUAGES[lang].ui.lineLabel} ${vm.runtimeError.line}] ${vm.runtimeError.message}`);
      return;
    }

    if (vm.missionSolved === true) {
      playSound("success");
      const quest = EDUKA_QUESTS_2_0.find((q) => q.id === selectedItemId);
      const stepsUsed = vm.getCurrentSnapshot().world.stepCount;
      const linesUsed = countActiveCodeLines(code);
      const stars = calculateMissionStars(
        stepsUsed,
        linesUsed,
        quest?.parSteps ?? 18,
        quest?.parLines ?? 15
      );
      setLastEarnedStars(stars);
      addLog(
        "ok",
        `${LANGUAGES[lang].ui.statusSuccess} Выполнено за ${stepsUsed} шагов (${linesUsed} строк кода) — Оценка: ${"⭐".repeat(stars)}`
      );

      // Save local progress & submit to Next.js Leaderboard API
      const prevRec = progressMap[selectedItemId];
      const updatedRec: LevelProgressRecord = {
        levelId: selectedItemId,
        stars: Math.max(stars, prevRec?.stars ?? 0),
        bestSteps: prevRec ? Math.min(stepsUsed, prevRec.bestSteps) : stepsUsed,
        bestLines: prevRec ? Math.min(linesUsed, prevRec.bestLines) : linesUsed,
        completedAt: new Date().toISOString()
      };
      const nextMap = { ...progressMap, [selectedItemId]: updatedRec };
      setProgressMap(nextMap);
      try {
        localStorage.setItem("eduka_progress_v2", JSON.stringify(nextMap));
      } catch {}

      try {
        const res = await fetch("/api/leaderboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            playerName,
            levelId: selectedItemId,
            interpreter: hero,
            stars,
            steps: stepsUsed,
            codeLines: linesUsed
          })
        });
        const data = await res.json();
        if (data.entries) setLeaderboard(data.entries);
      } catch {}
    } else if (vm.missionSolved === false) {
      playSound("info");
      addLog("info", "Алгоритм завершён, но целевые условия миссии ещё не достигнуты.");
    } else {
      playSound("info");
      addLog("ok", `Классический алгоритм успешно выполнен (${vm.getCurrentSnapshot().world.stepCount} шагов).`);
    }
  };

  const handleToggleBreakpoint = (line: number) => {
    setBreakpoints((prev) => {
      const next = new Set(prev);
      if (next.has(line)) next.delete(line);
      else next.add(line);
      return next;
    });
  };

  const handleBoardCellClick = (x: number, y: number) => {
    if (mode !== "sandbox") {
      addLog("info", `Инспекция клетки/узла: (${x}, ${y})`);
      return;
    }

    const cfg: WorldConfig = JSON.parse(JSON.stringify(worldConfig));
    cfg.letters = cfg.letters || [];
    cfg.obstacles = cfg.obstacles || [];
    cfg.enemies = cfg.enemies || [];

    const clearAt = (arr: any[]) => {
      for (let i = arr.length - 1; i >= 0; i--) {
        if (arr[i].x === x && arr[i].y === y) arr.splice(i, 1);
      }
    };

    if (activeBrush === "hero") {
      cfg.heroStart.x = x;
      cfg.heroStart.y = y;
    } else if (activeBrush === "goal") {
      cfg.heroGoal = { x, y };
    } else if (activeBrush === "clear") {
      clearAt(cfg.letters);
      clearAt(cfg.obstacles);
      clearAt(cfg.enemies);
    } else if (activeBrush === "letter") {
      clearAt(cfg.letters);
      const ch = prompt("Введите букву (A-Z):", "A");
      if (ch && ch.trim()) {
        cfg.letters.push({ x, y, char: ch.trim()[0] });
      }
    } else if (activeBrush === "enemy") {
      clearAt(cfg.enemies);
      cfg.enemies.push({
        id: `enemy-${Date.now()}`,
        type: hero === "ant" ? "patrol" : hero === "kng" ? "eraser" : "drone",
        name: "Страж",
        x,
        y,
        dx: 1,
        dy: 0,
        minX: Math.max(1, x - 2),
        maxX: Math.min(cfg.gridSize, x + 2),
        minY: y,
        maxY: y
      });
    } else {
      clearAt(cfg.obstacles);
      cfg.obstacles.push({
        x,
        y,
        type: activeBrush as ObstacleType,
        keyChar: "K"
      });
    }

    setWorldConfig(cfg);
    vmRef.current.reset(cfg, code, lang);
    setCurrentSnap(vmRef.current.getCurrentSnapshot());
    setStepCountTotal(0);
  };

  const insertSnippet = (snippet: string) => {
    setCode((prev) => `${prev}\n${snippet}`);
  };

  const ui = LANGUAGES[lang].ui;
  const kw = LANGUAGES[lang].keywords;
  const selectableItems = getSelectableItems(mode, hero);
  const currentQuest = EDUKA_QUESTS_2_0.find((q) => q.id === selectedItemId);
  const totalStarsEarned = Object.values(progressMap).reduce((acc, r) => acc + (r.stars || 0), 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100">
      {/* Top Navbar */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-[#131b2e]/95 border-b border-slate-800 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center font-black text-lg shadow-lg shadow-sky-500/25">
            E+
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight flex items-center gap-2">
              {ui.appTitle}
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                ⭐ {totalStarsEarned} / 36
              </span>
            </div>
            <div className="text-xs text-slate-400">{ui.appSubtitle}</div>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center bg-[#0e1422] p-1 rounded-xl border border-slate-800 gap-1">
          {(["quest", "classic", "exercises", "sandbox"] as GameModeId[]).map((m) => {
            const labels: Record<GameModeId, string> = {
              quest: ui.modeQuest,
              classic: ui.modeClassic,
              exercises: ui.modeExercises,
              sandbox: ui.modeSandbox
            };
            return (
              <button
                key={m}
                onClick={() => handleModeChange(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  mode === m
                    ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {labels[m]}
              </button>
            );
          })}
        </div>

        {/* Hero Switcher */}
        <div className="flex items-center bg-[#0e1422] p-1 rounded-xl border border-slate-800 gap-1">
          {(["ant", "kng", "tux"] as InterpreterId[]).map((h) => {
            const activeColors: Record<InterpreterId, string> = {
              ant: "from-amber-600 to-amber-500",
              kng: "from-emerald-600 to-emerald-500",
              tux: "from-sky-600 to-sky-400"
            };
            return (
              <button
                key={h}
                onClick={() => handleHeroChange(h)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  hero === h
                    ? `bg-gradient-to-r ${activeColors[h]} text-white shadow`
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {ui.interpreters[h]}
              </button>
            );
          })}
        </div>

        {/* Language, Leaderboard, File I/O */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#0e1422] p-1 rounded-xl border border-slate-800 gap-1">
            {(["ru", "ro", "en"] as LanguageId[]).map((l) => (
              <button
                key={l}
                onClick={() => handleLanguageChange(l)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  lang === l ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {LANGUAGES[l].flag} {l.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              fetchLeaderboard();
              setShowLeaderboard(true);
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 cursor-pointer"
          >
            🏆 Рекорды
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
          >
            📂 Открыть
          </button>
          <button
            onClick={() => {
              const content = serializeAlgorithmFile(currentSnap.world, code);
              const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = `${selectedItemId}.${hero}`;
              a.click();
            }}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
          >
            💾 Скачать
          </button>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
          >
            {soundEnabled ? "🔊" : "🔇"}
          </button>
          <button
            onClick={() => setShowHelp(true)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
          >
            ❓
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".ant,.kng,.tux,.etk,.ett"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const buf = reader.result as ArrayBuffer;
                let txt = new TextDecoder("utf-8").decode(buf);
                if (txt.includes("\uFFFD")) txt = new TextDecoder("windows-1251").decode(buf);
                const parsed = parseAlgorithmFile(txt, file.name);
                setHero(parsed.interpreter);
                setWorldConfig(parsed);
                const loc = translateCode(parsed.canonicalCode || "Begin\nEnd", lang);
                setCode(loc);
                vmRef.current.reset(parsed, loc, lang);
                setCurrentSnap(vmRef.current.getCurrentSnapshot());
                addLog("ok", `Загружен файл: ${file.name}`);
              };
              reader.readAsArrayBuffer(file);
              e.target.value = "";
            }}
          />
        </div>
      </header>

      {/* Main 3-Column IDE Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[410px_1fr_360px] gap-3.5 p-3.5 max-w-[1720px] w-full mx-auto">
        {/* Left Column: Monaco Editor & Quick Insertion */}
        <section className="bg-[#131b2e]/90 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
          <div className="px-4 py-2.5 bg-[#1a243d]/80 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
              📝 Monaco Editor (VS Code Engine)
            </span>
            <button
              onClick={handleCheckSyntax}
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40 hover:bg-sky-500/30 cursor-pointer"
            >
              {ui.btnCheckSyntax}
            </button>
          </div>

          {/* Level / Sample Selector with Star rating */}
          <div className="p-2.5 bg-[#0e1422]/70 border-b border-slate-800 flex items-center gap-2">
            <select
              value={selectedItemId}
              onChange={(e) => loadItem(e.target.value, mode, hero, lang)}
              className="flex-1 bg-[#090d16] text-slate-100 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-sky-400"
            >
              {selectableItems.map((it) => {
                const stars = progressMap[it.id]?.stars || 0;
                const starPrefix = stars > 0 ? `${"⭐".repeat(stars)} ` : "";
                return (
                  <option key={it.id} value={it.id}>
                    {starPrefix}
                    {it.label}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Palette Tabs */}
          <div className="flex border-b border-slate-800 bg-[#0e1422]">
            {(["basic", "compound", "conditions"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setPaletteTab(tab)}
                className={`flex-1 py-1.5 text-[11px] font-bold border-b-2 transition cursor-pointer ${
                  paletteTab === tab
                    ? "border-sky-400 text-sky-400 bg-sky-500/10"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab === "basic" ? "Команды" : tab === "compound" ? "Циклы / Если" : "Сенсоры 2.0"}
              </button>
            ))}
          </div>

          {/* Quick Command Chips */}
          <div className="p-2 flex flex-wrap gap-1.5 border-b border-slate-800 bg-[#0e1422]/40 max-h-24 overflow-y-auto">
            {paletteTab === "basic" && (
              <>
                {hero === "ant" &&
                  [kw.Right, kw.Left, kw.Up, kw.Down].map((c) => (
                    <button
                      key={c}
                      onClick={() => insertSnippet(c)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-sky-600 text-xs font-mono border border-slate-700 cursor-pointer"
                    >
                      {c}
                    </button>
                  ))}
                {hero === "kng" &&
                  [kw.Step, kw.Jump, kw.Rotate].map((c) => (
                    <button
                      key={c}
                      onClick={() => insertSnippet(c)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-emerald-600 text-xs font-mono border border-slate-700 cursor-pointer"
                    >
                      {c}
                    </button>
                  ))}
                {hero === "tux" &&
                  [
                    kw.Step,
                    kw.Rotate,
                    kw.Pick,
                    kw.Drop,
                    kw.Swap,
                    `${kw.Memorize} \`Base'`,
                    `${kw.Restore} \`Base'`,
                    `${kw.Forget} \`Base'`
                  ].map((c) => (
                    <button
                      key={c}
                      onClick={() => insertSnippet(c)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-sky-600 text-xs font-mono border border-slate-700 cursor-pointer"
                    >
                      {c}
                    </button>
                  ))}
                <button
                  onClick={() => insertSnippet(kw.Wait)}
                  className="px-2 py-1 rounded bg-amber-950/80 hover:bg-amber-600 text-amber-200 text-xs font-mono border border-amber-600/60 cursor-pointer"
                >
                  ⏳ {kw.Wait}
                </button>
              </>
            )}

            {paletteTab === "compound" && (
              <>
                <button
                  onClick={() => insertSnippet(`${kw.Repeat} \`4' ${kw.Times}\n  \n${kw["End Repeat"]}`)}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-sky-600 text-xs font-mono border border-slate-700 cursor-pointer"
                >
                  {kw.Repeat} N {kw.Times}
                </button>
                <button
                  onClick={() =>
                    insertSnippet(`${kw.While} ${kw.Not} ${kw.IsBorder} ${kw.Do}\n  \n${kw["End While"]}`)
                  }
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-sky-600 text-xs font-mono border border-slate-700 cursor-pointer"
                >
                  {kw.While} ... {kw.Do}
                </button>
                <button
                  onClick={() =>
                    insertSnippet(`${kw.If} ${kw.IsEnemyAhead} ${kw.Then}\n  ${kw.Wait}\n${kw["End If"]}`)
                  }
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-sky-600 text-xs font-mono border border-slate-700 cursor-pointer"
                >
                  {kw.If} ... {kw.Then}
                </button>
              </>
            )}

            {paletteTab === "conditions" && (
              <>
                {[kw.IsBorder, kw.IsObstacle, kw.IsHazard, kw.IsEnemyAhead, kw.IsEnemyNear].map((c) => (
                  <button
                    key={c}
                    onClick={() => insertSnippet(c)}
                    className="px-2 py-1 rounded bg-purple-950/70 hover:bg-purple-600 text-purple-200 text-xs font-mono border border-purple-500/50 cursor-pointer"
                  >
                    {c}
                  </button>
                ))}
              </>
            )}
          </div>

          {/* Monaco Code Editor */}
          <EdukaMonacoEditor
            code={code}
            onChange={setCode}
            lang={lang}
            hero={hero}
            activeLine={activeLine}
            errorInfo={errorInfo}
            breakpoints={breakpoints}
            onToggleBreakpoint={handleToggleBreakpoint}
          />
        </section>

        {/* Center Column: Phaser 3 WebGL Stage & Time-Travel Debugger */}
        <section className="bg-[#131b2e]/90 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
          <div className="px-4 py-2.5 bg-[#1a243d]/80 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center bg-[#0e1422] p-1 rounded-lg border border-slate-800 gap-1">
              <button
                onClick={() => setViewMode("play")}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  viewMode === "play" ? "bg-sky-600 text-white" : "text-slate-400"
                }`}
              >
                {ui.tabPlayGrid}
              </button>
              <button
                onClick={() => setViewMode("target")}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                  viewMode === "target" ? "bg-emerald-600 text-white" : "text-slate-400"
                }`}
              >
                {ui.tabTargetGrid}
              </button>
            </div>

            <div className="text-xs text-slate-400 font-mono">
              Позиция:{" "}
              <strong className="text-white">
                ({currentSnap.world.hero.x}, {currentSnap.world.hero.y})
              </strong>
            </div>
          </div>

          {/* Phaser 3 Canvas Container */}
          <div className="flex-1 flex items-center justify-center p-3 bg-gradient-to-b from-[#131d36] to-[#0a0f1c]">
            <PhaserBoard
              worldState={currentSnap.world}
              viewMode={viewMode}
              onCellClick={handleBoardCellClick}
            />
          </div>

          {/* Penguin Pocket & Memory Stack HUD */}
          <div className="px-4 py-2 bg-[#0e1422]/90 border-t border-b border-slate-800 flex items-center justify-between flex-wrap gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">🎒 {ui.pocketLabel}</span>
              <span className="px-2.5 py-0.5 rounded bg-slate-800 border border-sky-500/60 text-sky-300 font-mono font-bold">
                {currentSnap.world.pocket !== null ? `'${currentSnap.world.pocket}'` : ui.pocketEmpty}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">🧠 {ui.memoriesLabel}</span>
              <span className="text-purple-300 font-mono font-bold">
                {Object.keys(currentSnap.world.memories || {}).length > 0
                  ? Object.entries(currentSnap.world.memories)
                      .map(([k, arr]) => `${k}[${arr.map((p) => `${p.x},${p.y}`).join("→")}]`)
                      .join(" ")
                  : ui.memoriesEmpty}
              </span>
            </div>
          </div>

          {/* Time-Travel Debugger Bar */}
          <div className="p-3 bg-[#1a243d]/90 flex flex-col gap-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
                >
                  {ui.btnReset}
                </button>
                <button
                  onClick={handleStepBackward}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
                >
                  {ui.btnStepBack}
                </button>
                <button
                  onClick={handleToggleRun}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold text-white shadow cursor-pointer ${
                    isRunning
                      ? "bg-amber-600 hover:bg-amber-500"
                      : "bg-gradient-to-r from-emerald-600 to-green-500 hover:brightness-110"
                  }`}
                >
                  {isRunning ? ui.btnPause : ui.btnRun}
                </button>
                <button
                  onClick={handleStepForward}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
                >
                  {ui.btnStepFwd}
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span>{ui.speedLabel}</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={speedLevel}
                  onChange={(e) => setSpeedLevel(Number(e.target.value))}
                  className="w-24 accent-sky-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="font-mono font-bold text-sky-400 min-w-[95px]">
                {ui.stepCounter}: {currentSnap.stepIndex} / {stepCountTotal}
              </span>
              <input
                type="range"
                min={0}
                max={stepCountTotal}
                value={currentSnap.stepIndex}
                onChange={(e) => {
                  setIsRunning(false);
                  const snap = vmRef.current.seek(Number(e.target.value));
                  setCurrentSnap(snap);
                  setActiveLine(snap.stepIndex > 0 ? snap.line : null);
                }}
                className="flex-1 accent-sky-400 cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Right Column: Mission Goal, 3-Star Rating, Map Builder & Console */}
        <section className="bg-[#131b2e]/90 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
          <div className="px-4 py-2.5 bg-[#1a243d]/80 border-b border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200">🎯 Брифинг и Отладка</span>
            {currentQuest && (
              <span className="text-xs font-bold text-amber-300">
                Норматив ⭐⭐⭐: ≤{currentQuest.parSteps} шагов
              </span>
            )}
          </div>

          <div className="p-4 border-b border-slate-800 text-xs leading-relaxed">
            {currentQuest && mode === "quest" ? (
              <>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 font-bold text-[11px]">
                    Кампания 2.0 • {currentQuest.difficulty}
                  </span>
                  <span className="text-sm">
                    {"⭐".repeat(progressMap[currentQuest.id]?.stars || 0) || "☆☆☆"}
                  </span>
                </div>
                <h2 className="text-sm font-extrabold text-white mb-1.5">
                  {currentQuest.title[lang] || currentQuest.title.ru}
                </h2>
                <p className="text-slate-300 mb-2.5">
                  {currentQuest.description[lang] || currentQuest.description.ru}
                </p>
                <div className="p-2.5 rounded-lg bg-amber-500/10 border-l-3 border-amber-400 text-amber-200">
                  💡 {currentQuest.hint[lang] || currentQuest.hint.ru}
                </div>
              </>
            ) : (
              <>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-bold text-[11px]">
                  {mode === "classic"
                    ? "Классика Eduka+ 1.6"
                    : mode === "exercises"
                      ? "Задача .ETK"
                      : "Phaser 3 Конструктор"}
                </span>
                <h2 className="text-sm font-extrabold text-white mt-1.5 mb-1">
                  {mode === "sandbox" ? "Визуальный редактор карт" : `Файл ${selectedItemId}`}
                </h2>
                <p className="text-slate-300">
                  {mode === "sandbox"
                    ? "Выберите кисть ниже и кликайте по клеткам Phaser 3, чтобы расставить стены, ямы, шипы, тонкий лёд, двери или врагов."
                    : "Оригинальный пример из установленного пакета Eduka+. Переключайте языки RU/RO/EN и исследуйте трассировку."}
                </p>
              </>
            )}

            {lastEarnedStars && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 font-bold flex items-center justify-between">
                <span>Победа! Награда за миссию:</span>
                <span className="text-base">{"⭐".repeat(lastEarnedStars)}</span>
              </div>
            )}
          </div>

          {/* Visual Map Builder Brushes (Visible in Sandbox Mode) */}
          {mode === "sandbox" && (
            <div className="p-3 border-b border-slate-800 bg-[#0e1422]/60">
              <div className="text-xs font-bold text-sky-300 mb-2">🛠️ Кисти Конструктора (Клик по полю):</div>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                {[
                  { id: "letter", label: "🔤 Буква (A-Z)" },
                  { id: "wall", label: "🧱 Стена" },
                  { id: "pit", label: "🌊 Яма с водой" },
                  { id: "spike", label: "⚙️ Шипы" },
                  { id: "thin_ice", label: "🧊 Тонкий лёд" },
                  { id: "plate", label: "🟨 Плита-ключ 'K'" },
                  { id: "door", label: "🚪 Дверь" },
                  { id: "enemy", label: "🕷️ Враг-патруль" },
                  { id: "hero", label: "📍 Старт героя" },
                  { id: "goal", label: "🏁 Финиш" },
                  { id: "clear", label: "🧹 Очистить клетку" }
                ].map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setActiveBrush(b.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-left font-semibold border cursor-pointer ${
                      activeBrush === b.id
                        ? "bg-sky-500/25 border-sky-400 text-white"
                        : "bg-[#090d16] border-slate-800 text-slate-300 hover:border-slate-600"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Execution Console */}
          <div className="px-4 py-2 bg-[#1a243d]/80 border-b border-slate-800 text-xs font-bold text-slate-200">
            💻 Журнал выполнения
          </div>
          <div className="flex-1 p-3 bg-[#090d16] font-mono text-xs overflow-y-auto space-y-1.5 max-h-[300px]">
            {logs.map((l) => (
              <div
                key={l.id}
                className={`p-2 rounded-lg border-l-3 ${
                  l.kind === "ok"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                    : l.kind === "err"
                      ? "border-red-500 bg-red-500/15 text-red-300"
                      : "border-sky-500 bg-sky-500/10 text-sky-200"
                }`}
              >
                {l.text}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#131b2e] border border-slate-700 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#1a243d] border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-amber-300">
                🏆 Таблица рекордов Eduka+ Web 2.0 (Next.js API)
              </h3>
              <button
                onClick={() => setShowLeaderboard(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-bold cursor-pointer"
              >
                ✕ Закрыть
              </button>
            </div>
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="flex items-center gap-3 bg-[#0e1422] p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400">Ваше имя для таблицы рекордов:</span>
                <input
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="bg-[#090d16] border border-slate-700 rounded-lg px-3 py-1.5 text-white font-bold outline-none focus:border-sky-400"
                />
              </div>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2">#</th>
                    <th className="py-2">Игрок</th>
                    <th className="py-2">Уровень</th>
                    <th className="py-2">Звёзды</th>
                    <th className="py-2">Шаги</th>
                    <th className="py-2">Строк кода</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((entry, idx) => (
                    <tr key={entry.id} className="border-b border-slate-800/60">
                      <td className="py-2 font-bold text-slate-400">{idx + 1}</td>
                      <td className="py-2 font-bold text-white">{entry.playerName}</td>
                      <td className="py-2 font-mono text-sky-300">{entry.levelId}</td>
                      <td className="py-2">{"⭐".repeat(entry.stars)}</td>
                      <td className="py-2 font-mono text-emerald-300">{entry.steps}</td>
                      <td className="py-2 font-mono text-slate-300">{entry.codeLines}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#131b2e] border border-slate-700 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#1a243d] border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-sky-300">📖 Справочник Eduka+ Web 2.0</h3>
              <button
                onClick={() => setShowHelp(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-bold cursor-pointer"
              >
                ✕ Закрыть
              </button>
            </div>
            <div className="p-5 space-y-3 max-h-[75vh] overflow-y-auto text-xs leading-relaxed text-slate-200">
              <div className="flex gap-4 items-center">
                <img src="/assets/images/img_an-ant.gif" alt="Ant" className="h-12 rounded" />
                <img src="/assets/images/img_an-cng.gif" alt="Kangaroo" className="h-12 rounded" />
                <img src="/assets/images/img_an-tux.gif" alt="Tux" className="h-12 rounded" />
              </div>
              <p>
                <strong>Стек платформы:</strong> Next.js 15 (App Router + TypeScript) + Tailwind CSS +{" "}
                <strong>Monaco Editor</strong> (с кастомной подсветкой и автокомплитом алгоритмического языка RU/RO/EN)
                + <strong>Phaser 3 WebGL</strong> (с плавными твинами и частицами).
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>🐜 Муравей:</strong> команды <code>Влево</code>, <code>Вправо</code>, <code>Вверх</code>,{" "}
                  <code>Вниз</code>. Толкает буквы в ямы с водой (строя мост <code>🪵</code>) и на нажимные плиты (
                  <code>🟨</code>), открывая двери (<code>🚪</code>).
                </li>
                <li>
                  <strong>🦘 Кенгурёнок:</strong> команды <code>Шаг</code>, <code>Прыжок</code>, <code>Поворот</code>.
                  Перепрыгивает шипы (<code>⚙️</code>) и обезвреживает Вируса-Ластика (<code>👾</code>) замкнутым
                  контуром.
                </li>
                <li>
                  <strong>🐧 Пингвин Tux:</strong> команды <code>Шаг</code>, <code>Поворот</code>, <code>Поднять</code>
                  , <code>Бросить</code>, <code>Обменять</code> и стек телепортации <code>Запомнить</code> /{" "}
                  <code>Возврат</code> / <code>Забыть</code> для преодоления тонкого льда (<code>🧊</code>) и
                  Ледяных Дронов (<code>🤖</code>).
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
