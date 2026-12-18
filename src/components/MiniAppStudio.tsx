"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { SafeUser } from "@/core/auth-types";
import {
  GameModeId,
  InterpreterId,
  LanguageId,
  LeaderboardEntry,
  LevelProgressRecord,
  ObstacleType,
  QuestMission,
  WorldConfig
} from "@/core/types";
import { LANGUAGES, translateCode } from "@/core/i18n";
import { UI_I18N } from "@/core/ui-i18n";
import { calculateMissionStars, countActiveCodeLines, EdukaVM } from "@/core/vm";
import { parseAlgorithmFile, serializeAlgorithmFile } from "@/core/files";

const EdukaMonacoEditor = dynamic(() => import("@/components/EdukaMonacoEditor"), { ssr: false });
const PhaserBoard = dynamic(() => import("@/components/PhaserBoard"), { ssr: false });

interface LoadedClassicSample {
  id: string;
  name: string;
  ext: string;
  parsed: WorldConfig;
}

interface LoadedExercise {
  id: string;
  name: string;
  parsed: WorldConfig;
}

interface MiniAppStudioProps {
  appId: InterpreterId;
  currentUser: SafeUser;
  lang: LanguageId;
  onChangeLang: (lang: LanguageId) => void;
  onBackToHub: () => void;
  onLogout: () => void;
  onOpenAdmin?: () => void;
  onOpenTeacher?: () => void;
  initialUploadedFile?: { name: string; text: string } | null;
}

const APP_BRAND: Record<
  InterpreterId,
  {
    name: string;
    icon: string;
    ext: string;
    badgeColor: string;
    accentGrad: string;
  }
> = {
  ant: {
    name: "Furnica",
    icon: "🐜",
    ext: ".ant",
    badgeColor: "text-amber-300 bg-amber-500/15 border-amber-500/40",
    accentGrad: "from-amber-600 to-orange-500"
  },
  kng: {
    name: "Cangurul",
    icon: "🦘",
    ext: ".kng",
    badgeColor: "text-emerald-300 bg-emerald-500/15 border-emerald-500/40",
    accentGrad: "from-emerald-600 to-teal-500"
  },
  tux: {
    name: "Pinguinul",
    icon: "🐧",
    ext: ".tux",
    badgeColor: "text-sky-300 bg-sky-500/15 border-sky-500/40",
    accentGrad: "from-sky-600 to-blue-600"
  }
};

export default function MiniAppStudio({
  appId,
  currentUser,
  lang,
  onChangeLang,
  onBackToHub,
  onLogout,
  onOpenAdmin,
  onOpenTeacher,
  initialUploadedFile
}: MiniAppStudioProps) {
  const brand = APP_BRAND[appId];
  const t = UI_I18N[lang] || UI_I18N.ru;

  // Dynamically loaded per-app data from GET /api/apps/[appId]
  const [dataLoading, setDataLoading] = useState<boolean>(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [quests, setQuests] = useState<QuestMission[]>([]);
  const [classicSamples, setClassicSamples] = useState<LoadedClassicSample[]>([]);
  const [exercises, setExercises] = useState<LoadedExercise[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, LevelProgressRecord>>({});

  // Game & Editor state
  const [mode, setMode] = useState<GameModeId>("quest");
  const [selectedItemId, setSelectedItemId] = useState<string>("");
  const [code, setCode] = useState<string>("");
  const [paletteTab, setPaletteTab] = useState<"basic" | "compound" | "conditions">("basic");
  const [viewMode, setViewMode] = useState<"play" | "target">("play");
  const [activeBrush, setActiveBrush] = useState<string>("letter");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  const vmRef = useRef<EdukaVM>(new EdukaVM());
  const [worldConfig, setWorldConfig] = useState<WorldConfig>({
    interpreter: appId,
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
  const [statusBanner, setStatusBanner] = useState<{ kind: "idle" | "ok" | "err" | "info"; text: string }>({
    kind: "idle",
    text: (UI_I18N[lang] || UI_I18N.ru).statusReadyPrompt
  });
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);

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
    }
  }, []);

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

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      if (data.entries) setLeaderboard(data.entries);
    } catch {}
  };

  // Load standalone mini-app payload from server API
  useEffect(() => {
    let active = true;
    setDataLoading(true);
    setDataError(null);
    setIsRunning(false);

    fetch(`/api/apps/${appId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data.ok) {
          setDataError(data.error || "Ошибка загрузки данных приложения.");
          return;
        }
        const loadedQuests: QuestMission[] = data.quests || [];
        const loadedClassic: LoadedClassicSample[] = data.classicSamples || [];
        const loadedExercises: LoadedExercise[] = data.exercises || [];

        setQuests(loadedQuests);
        setClassicSamples(loadedClassic);
        setExercises(loadedExercises);
        setProgressMap(data.progress || {});

        if (initialUploadedFile) {
          const parsed = parseAlgorithmFile(initialUploadedFile.text, initialUploadedFile.name);
          parsed.interpreter = appId;
          const loc = translateCode(parsed.canonicalCode || "Begin\nEnd", lang);
          setMode("classic");
          setSelectedItemId(initialUploadedFile.name);
          setWorldConfig(parsed);
          setCode(loc);
          vmRef.current.reset(parsed, loc, lang);
          setCurrentSnap(vmRef.current.getCurrentSnapshot());
          setStepCountTotal(0);
          setStatusBanner({ kind: "ok", text: `Загружен файл: ${initialUploadedFile.name}` });
        } else if (loadedQuests.length > 0) {
          applyQuestItem(loadedQuests[0], lang);
        }
      })
      .catch(() => {
        if (active) setDataError("Не удалось загрузить данные мини-приложения с сервера.");
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });

    fetchLeaderboard();
    return () => {
      active = false;
    };
  }, [appId]);

  // Translate active editor code and idle status when language switches
  const prevLangRef = useRef<LanguageId>(lang);
  useEffect(() => {
    if (prevLangRef.current !== lang) {
      if (code.trim().length > 0) {
        setCode((c) => translateCode(c, lang));
      }
      setStatusBanner((prev) =>
        prev.kind === "idle" ? { kind: "idle", text: (UI_I18N[lang] || UI_I18N.ru).statusReadyPrompt } : prev
      );
    }
    prevLangRef.current = lang;
  }, [lang]);

  const applyQuestItem = (q: QuestMission, targetLang: LanguageId) => {
    const cfg: WorldConfig = {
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
    const loc = translateCode(q.starterCode, targetLang);
    setMode("quest");
    setViewMode("play");
    setShowHint(false);
    setSelectedItemId(q.id);
    setWorldConfig(cfg);
    setCode(loc);
    setActiveLine(null);
    setErrorInfo(null);
    setStatusBanner({ kind: "idle", text: (UI_I18N[targetLang] || UI_I18N.ru).statusReadyPrompt });
    vmRef.current.reset(cfg, loc, targetLang);
    setCurrentSnap(vmRef.current.getCurrentSnapshot());
    setStepCountTotal(0);
  };

  const getSelectableItems = (targetMode: GameModeId) => {
    if (targetMode === "quest") {
      return quests.map((q) => ({
        id: q.id,
        label: q.title[lang] || q.title.ru
      }));
    }
    if (targetMode === "classic") {
      return classicSamples.map((s) => ({
        id: s.id,
        label: `📄 ${s.id}`
      }));
    }
    if (targetMode === "exercises") {
      return exercises.map((ex) => ({
        id: ex.id,
        label: `${t.taskPrefix} ${ex.id}`
      }));
    }
    return [{ id: "sandbox-custom", label: t.sandboxMapLabel(brand.name) }];
  };

  const loadItemById = (itemId: string, targetMode = mode) => {
    setIsRunning(false);
    setErrorInfo(null);
    setActiveLine(null);
    setShowHint(false);
    setSelectedItemId(itemId);

    if (targetMode === "quest") {
      const q = quests.find((x) => x.id === itemId) || quests[0];
      if (q) applyQuestItem(q, lang);
      return;
    }

    let cfg: WorldConfig;
    let initialCode = "Begin\n  \nEnd";

    if (targetMode === "classic") {
      const s = classicSamples.find((x) => x.id === itemId) || classicSamples[0];
      if (!s) return;
      cfg = s.parsed;
      initialCode = translateCode(cfg.canonicalCode || "Begin\nEnd", lang);
      setViewMode("play");
    } else if (targetMode === "exercises") {
      const ex = exercises.find((x) => x.id === itemId) || exercises[0];
      if (!ex) return;
      cfg = ex.parsed;
      initialCode = translateCode(cfg.canonicalCode || "Begin\n  \nEnd", lang);
      setViewMode("play");
    } else {
      cfg = {
        interpreter: appId,
        gridSize: 8,
        heroStart: { x: 1, y: 1, dx: 1, dy: 0 },
        heroGoal: { x: 8, y: 8 },
        letters: [{ x: 3, y: 2, char: "A" }],
        obstacles: [{ x: 4, y: 4, type: "wall" }],
        enemies: [
          {
            id: "sandbox-enemy",
            type: appId === "ant" ? "patrol" : appId === "kng" ? "eraser" : "drone",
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
      initialCode = translateCode("Begin\n  \nEnd", lang);
      setViewMode("play");
    }

    setWorldConfig(cfg);
    setCode(initialCode);
    vmRef.current.reset(cfg, initialCode, lang);
    setCurrentSnap(vmRef.current.getCurrentSnapshot());
    setStepCountTotal(0);
    setStatusBanner({ kind: "idle", text: t.statusReady });
  };

  const handleModeChange = (newMode: GameModeId) => {
    setMenuOpen(false);
    setMode(newMode);
    const items = getSelectableItems(newMode);
    if (items.length > 0) {
      loadItemById(items[0].id, newMode);
    }
  };

  // Playback loop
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
        setStatusBanner({ kind: "info", text: t.statusBreakpoint(snap.line) });
      }
    }, delayMs);

    return () => clearInterval(timer);
  }, [isRunning, speedLevel, breakpoints]);

  const handleCheckSyntax = () => {
    const res = vmRef.current.compile(code, lang);
    if (res.ok) {
      setErrorInfo(null);
      playSound("info");
      setStatusBanner({ kind: "ok", text: t.statusSyntaxOk });
      return true;
    } else {
      setErrorInfo({ line: res.error.line, message: res.error.message });
      playSound("error");
      setStatusBanner({
        kind: "err",
        text: t.statusLineError(res.error.line, res.error.message)
      });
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
        setStatusBanner({
          kind: "err",
          text: t.statusLineError(res.error.line, res.error.message)
        });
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
      setStatusBanner({ kind: "info", text: t.statusPaused });
      return;
    }
    if (!ensureTracePrepared()) return;
    setStatusBanner({ kind: "info", text: t.statusRunning });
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
    vmRef.current.reset(worldConfig, code, lang);
    setCurrentSnap(vmRef.current.getCurrentSnapshot());
    setStepCountTotal(0);
    setStatusBanner({ kind: "idle", text: t.statusReset });
  };

  const handleTraceFinished = async () => {
    const vm = vmRef.current;
    if (vm.runtimeError) {
      setErrorInfo({ line: vm.runtimeError.line, message: vm.runtimeError.message });
      playSound("rerror");
      setStatusBanner({
        kind: "err",
        text: t.statusLineError(vm.runtimeError.line, vm.runtimeError.message)
      });
      return;
    }

    if (vm.missionSolved === true) {
      playSound("success");
      const quest = quests.find((q) => q.id === selectedItemId);
      const stepsUsed = vm.getCurrentSnapshot().world.stepCount;
      const linesUsed = countActiveCodeLines(code);
      const stars = calculateMissionStars(
        stepsUsed,
        linesUsed,
        quest?.parSteps ?? 18,
        quest?.parLines ?? 15
      );
      setStatusBanner({
        kind: "ok",
        text: t.statusVictory("⭐".repeat(stars), stepsUsed, linesUsed)
      });

      try {
        const pRes = await fetch(`/api/apps/${appId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            levelId: selectedItemId,
            stars,
            bestSteps: stepsUsed,
            bestLines: linesUsed
          })
        });
        const pData = await pRes.json();
        if (pData.ok && pData.progress) {
          setProgressMap(pData.progress);
        }
      } catch {}

      try {
        const res = await fetch("/api/leaderboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            levelId: selectedItemId,
            interpreter: appId,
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
      setStatusBanner({ kind: "info", text: t.statusNotSolved });
    } else {
      playSound("info");
      setStatusBanner({
        kind: "ok",
        text: t.statusDoneSteps(vm.getCurrentSnapshot().world.stepCount)
      });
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
    if (mode !== "sandbox") return;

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
      const ch = prompt(t.promptLetter, "A");
      if (ch && ch.trim()) {
        cfg.letters.push({ x, y, char: ch.trim()[0] });
      }
    } else if (activeBrush === "enemy" || activeBrush === "scorpion") {
      clearAt(cfg.enemies);
      const isScorpion = activeBrush === "scorpion";
      cfg.enemies.push({
        id: `enemy-${Date.now()}`,
        type: isScorpion ? "scorpion" : appId === "ant" ? "patrol" : appId === "kng" ? "eraser" : "drone",
        name: isScorpion ? "Скорпион-Страж" : "Страж",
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

  if (dataLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-10 text-center gap-4 bg-[#0b0f19]">
        <div
          className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${brand.accentGrad} flex items-center justify-center text-3xl shadow-xl animate-bounce`}
        >
          {brand.icon}
        </div>
        <div>
          <div className="text-lg font-extrabold text-white">{t.loadingWorld(brand.name)}</div>
          <div className="text-xs text-slate-400 mt-1">{t.loadingWorldSub}</div>
        </div>
      </div>
    );
  }

  if (dataError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-10 text-center gap-4 bg-[#0b0f19]">
        <div className="text-red-300 font-bold text-sm">⚠️ {dataError}</div>
        <button
          onClick={onBackToHub}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white cursor-pointer"
        >
          {t.backToHubBtn}
        </button>
      </div>
    );
  }

  const ui = LANGUAGES[lang].ui;
  const kw = LANGUAGES[lang].keywords;
  const selectableItems = getSelectableItems(mode);
  const currentQuest = quests.find((q) => q.id === selectedItemId);
  const appStarsEarned = Object.entries(progressMap)
    .filter(([id]) => id.startsWith(`${appId}-`))
    .reduce((acc, [, r]) => acc + (r.stars || 0), 0);

  const sandboxBrushes =
    appId === "kng"
      ? [
          { id: "spike", label: t.brushSpike },
          { id: "wall", label: t.brushReactor },
          { id: "enemy", label: t.brushVirus },
          { id: "hero", label: t.brushStart },
          { id: "goal", label: t.brushGoal },
          { id: "clear", label: t.brushClear }
        ]
      : appId === "tux"
        ? [
            { id: "letter", label: t.brushLetter },
            { id: "thin_ice", label: t.brushIce },
            { id: "wall", label: t.brushWall },
            { id: "enemy", label: t.brushDrone },
            { id: "hero", label: t.brushStart },
            { id: "goal", label: t.brushGoal },
            { id: "clear", label: t.brushClear }
          ]
        : [
            { id: "letter", label: t.brushLetter },
            { id: "wall", label: t.brushWall },
            { id: "pit", label: t.brushPit },
            { id: "plate", label: t.brushPlate },
            { id: "door", label: t.brushDoor },
            { id: "enemy", label: t.brushSpider },
            { id: "scorpion", label: t.brushScorpion },
            { id: "hero", label: t.brushStart },
            { id: "goal", label: t.brushGoal },
            { id: "clear", label: t.brushClear }
          ];

  return (
    <div className="h-screen flex flex-col bg-[#0b0f19] text-slate-100 overflow-hidden">
      {/* SINGLE COMPACT TOP BAR (56px) */}
      <header className="h-14 shrink-0 px-4 bg-[#131b2e]/95 border-b border-slate-800 flex items-center justify-between gap-3">
        {/* Left: Back + App Badge + Level Selector + Stars */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onBackToHub}
            className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer shrink-0"
            title={t.backToHubTitle}
          >
            {t.back}
          </button>

          <div
            className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold flex items-center gap-1.5 shrink-0 ${brand.badgeColor}`}
          >
            <span>{brand.icon}</span>
            <span>{brand.name}</span>
          </div>

          <select
            value={selectedItemId}
            onChange={(e) => loadItemById(e.target.value, mode)}
            className="bg-[#090d16] text-slate-100 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-sky-400 max-w-[270px] truncate"
            aria-label={t.levelSelectAria}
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

          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-bold shrink-0">
            ⭐ {appStarsEarned} / {quests.length * 3}
          </span>
        </div>

        {/* Right: Clean RU|RO|EN, Sound, Help, More Menu, User & Logout */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-[#090d16] p-0.5 rounded-lg border border-slate-800">
            {(["ru", "ro", "en"] as LanguageId[]).map((l) => (
              <button
                key={l}
                onClick={() => onChangeLang(l)}
                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition ${
                  lang === l ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="w-8 h-8 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center cursor-pointer"
            title={soundEnabled ? t.soundOnTitle : t.soundOffTitle}
          >
            {soundEnabled ? "🔊" : "🔇"}
          </button>

          <button
            onClick={() => setShowHelp(true)}
            className="w-8 h-8 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center cursor-pointer"
            title={t.helpTitle}
          >
            ❓
          </button>

          {/* Compact "More" Dropdown Menu (Secondary Modes, Files, Leaderboard) */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
            >
              {t.moreBtn}
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#131b2e] border border-slate-700 shadow-2xl z-50 py-1.5 text-xs">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t.gameModeHeader}
                </div>
                {(["quest", "classic", "exercises", "sandbox"] as GameModeId[]).map((m) => {
                  const labels: Record<GameModeId, string> = {
                    quest: `${t.modeQuest} (${quests.length})`,
                    classic: `${t.modeClassic} (${classicSamples.length})`,
                    exercises: `${t.modeExercises} (${exercises.length})`,
                    sandbox: t.modeSandbox
                  };
                  const disabled = m === "exercises" && exercises.length === 0;
                  return (
                    <button
                      key={m}
                      disabled={disabled}
                      onClick={() => handleModeChange(m)}
                      className={`w-full text-left px-3 py-1.5 flex items-center justify-between ${
                        disabled
                          ? "opacity-40 cursor-not-allowed text-slate-500"
                          : mode === m
                            ? "bg-sky-500/20 text-sky-300 font-bold cursor-pointer"
                            : "text-slate-200 hover:bg-slate-800 cursor-pointer"
                      }`}
                    >
                      <span>{labels[m]}</span>
                      {mode === m && <span>✓</span>}
                    </button>
                  );
                })}

                <div className="my-1 border-t border-slate-800" />
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    fetchLeaderboard();
                    setShowLeaderboard(true);
                  }}
                  className="w-full text-left px-3 py-1.5 text-amber-300 hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  {t.leaderboardMenu}
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  {t.loadFile} ({brand.ext})
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    const content = serializeAlgorithmFile(currentSnap.world, code);
                    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = `${selectedItemId || brand.name.toLowerCase()}${brand.ext}`;
                    a.click();
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  {t.saveCode} ({brand.ext})
                </button>

                {(onOpenAdmin || onOpenTeacher) && (
                  <>
                    <div className="my-1 border-t border-slate-800" />
                    {onOpenAdmin && (
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenAdmin();
                        }}
                        className="w-full text-left px-3 py-1.5 text-indigo-300 hover:bg-slate-800 font-semibold cursor-pointer"
                      >
                        {t.adminPanel}
                      </button>
                    )}
                    {onOpenTeacher && (
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onOpenTeacher();
                        }}
                        className="w-full text-left px-3 py-1.5 text-emerald-300 hover:bg-slate-800 font-semibold cursor-pointer"
                      >
                        {t.teacherPanel}
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2 pl-2 ml-1 border-l border-slate-800">
            <div className="text-right leading-tight">
              <div className="text-xs font-bold text-white">{currentUser.fullName}</div>
              <div className="text-[10px] text-sky-300 font-semibold">
                {currentUser.className ? `${t.classPrefix} ${currentUser.className}` : currentUser.role}
              </div>
            </div>
            <button
              onClick={onLogout}
              className="px-2 py-1.5 rounded-lg text-xs font-bold bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/30 cursor-pointer"
              title={t.logoutTitle}
            >
              {t.logout}
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={`${brand.ext},.etk`}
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
                parsed.interpreter = appId;
                setWorldConfig(parsed);
                const loc = translateCode(parsed.canonicalCode || "Begin\nEnd", lang);
                setCode(loc);
                vmRef.current.reset(parsed, loc, lang);
                setCurrentSnap(vmRef.current.getCurrentSnapshot());
                setStepCountTotal(0);
                setStatusBanner({ kind: "ok", text: t.statusLoadedFile(file.name) });
              };
              reader.readAsArrayBuffer(file);
              e.target.value = "";
            }}
          />
        </div>
      </header>

      {/* CLEAN 2-COLUMN WORKSPACE (50% Mission+Code | 50% Game+Controls) */}
      <main className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-3.5 p-3.5 max-w-[1440px] w-full mx-auto">
        {/* LEFT COLUMN: Compact Mission Card + Spacious Code Editor */}
        <section className="min-h-0 flex flex-col gap-3">
          {/* Compact Mission Objective / Sandbox Brushes */}
          {mode === "sandbox" ? (
            <div className="p-3 rounded-2xl bg-[#131b2e]/95 border border-slate-800 shrink-0">
              <div className="text-xs font-bold text-sky-300 mb-2">{t.sandboxTitle}</div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {sandboxBrushes.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setActiveBrush(b.id)}
                    className={`px-2 py-1 rounded-lg font-semibold border cursor-pointer ${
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
          ) : (
            <div className="px-4 py-2.5 rounded-2xl bg-[#131b2e]/95 border border-slate-800 shrink-0">
              {currentQuest && mode === "quest" ? (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {currentQuest.description[lang] || currentQuest.description.ru}
                    </p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className="px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-300 font-bold"
                        title={t.goalThreeStarsTitle}
                      >
                        ⭐ ≤{currentQuest.parSteps}
                      </span>
                      <button
                        onClick={() => setShowHint((h) => !h)}
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                          showHint
                            ? "bg-amber-500/25 border-amber-400 text-amber-200"
                            : "bg-slate-800 border-slate-700 text-slate-300 hover:text-white"
                        }`}
                      >
                        {t.hintBtn}
                      </button>
                    </div>
                  </div>
                  {showHint && (
                    <div className="mt-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border-l-3 border-amber-400 text-[11.5px] text-amber-200">
                      💡 {currentQuest.hint[lang] || currentQuest.hint.ru}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-slate-300">{t.classicTip}</p>
              )}
            </div>
          )}

          {/* Spacious Code Editor Card */}
          <div className="flex-1 min-h-0 rounded-2xl bg-[#131b2e]/95 border border-slate-800 flex flex-col overflow-hidden shadow-xl">
            {/* Compact Command Tabs + Check Syntax */}
            <div className="px-3 py-1.5 bg-[#1a243d]/80 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1">
                {(["basic", "compound", "conditions"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setPaletteTab(tab)}
                    className={`px-2.5 py-1 rounded-lg text-[11.5px] font-bold transition cursor-pointer ${
                      paletteTab === tab
                        ? "bg-sky-500/20 text-sky-300"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {tab === "basic" ? t.tabCommands : tab === "compound" ? t.tabControl : t.tabConditions}
                  </button>
                ))}
              </div>
              <button
                onClick={handleCheckSyntax}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 cursor-pointer"
              >
                {t.checkCode}
              </button>
            </div>

            {/* Single-Row Quick Insert Chips */}
            <div className="px-3 py-1.5 flex flex-wrap gap-1.5 border-b border-slate-800 bg-[#0e1422]/60 shrink-0">
              {paletteTab === "basic" && (
                <>
                  {appId === "ant" &&
                    [kw.Right, kw.Left, kw.Up, kw.Down].map((c) => (
                      <button
                        key={c}
                        onClick={() => insertSnippet(c)}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-amber-600 text-xs font-mono border border-slate-700 cursor-pointer"
                      >
                        {c}
                      </button>
                    ))}
                  {appId === "kng" &&
                    [kw.Step, kw.Jump, kw.Rotate].map((c) => (
                      <button
                        key={c}
                        onClick={() => insertSnippet(c)}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-emerald-600 text-xs font-mono border border-slate-700 cursor-pointer"
                      >
                        {c}
                      </button>
                    ))}
                  {appId === "tux" &&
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
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-sky-600 text-xs font-mono border border-slate-700 cursor-pointer"
                      >
                        {c}
                      </button>
                    ))}
                  <button
                    onClick={() => insertSnippet(kw.Wait)}
                    className="px-2 py-0.5 rounded bg-amber-950/80 hover:bg-amber-600 text-amber-200 text-xs font-mono border border-amber-600/60 cursor-pointer"
                  >
                    ⏳ {kw.Wait}
                  </button>
                </>
              )}

              {paletteTab === "compound" && (
                <>
                  <button
                    onClick={() => insertSnippet(`${kw.Repeat} \`4' ${kw.Times}\n  \n${kw["End Repeat"]}`)}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-sky-600 text-xs font-mono border border-slate-700 cursor-pointer"
                  >
                    {kw.Repeat} N {kw.Times}
                  </button>
                  <button
                    onClick={() =>
                      insertSnippet(`${kw.While} ${kw.Not} ${kw.IsBorder} ${kw.Do}\n  \n${kw["End While"]}`)
                    }
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-sky-600 text-xs font-mono border border-slate-700 cursor-pointer"
                  >
                    {kw.While} ... {kw.Do}
                  </button>
                  <button
                    onClick={() =>
                      insertSnippet(`${kw.If} ${kw.IsEnemyAhead} ${kw.Then}\n  ${kw.Wait}\n${kw["End If"]}`)
                    }
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-sky-600 text-xs font-mono border border-slate-700 cursor-pointer"
                  >
                    {kw.If} ... {kw.Then}
                  </button>
                </>
              )}

              {paletteTab === "conditions" && (
                <>
                  {[
                    kw.IsBorder,
                    ...(appId === "kng" ? [kw.IsLine] : []),
                    ...(appId === "tux"
                      ? [kw["Cell Contains Letter"], kw["Pocket Contains Letter"], kw["Cell > Pocket"]]
                      : []),
                    kw.IsObstacle,
                    kw.IsHazard,
                    kw.IsEnemyAhead,
                    kw.IsEnemyNear
                  ].map((c) => (
                    <button
                      key={c}
                      onClick={() => insertSnippet(c)}
                      className="px-2 py-0.5 rounded bg-purple-950/70 hover:bg-purple-600 text-purple-200 text-xs font-mono border border-purple-500/50 cursor-pointer"
                    >
                      {c}
                    </button>
                  ))}
                </>
              )}
            </div>

            <EdukaMonacoEditor
              code={code}
              onChange={setCode}
              lang={lang}
              hero={appId}
              activeLine={activeLine}
              errorInfo={errorInfo}
              breakpoints={breakpoints}
              onToggleBreakpoint={handleToggleBreakpoint}
            />
          </div>
        </section>

        {/* RIGHT COLUMN: Clean Game Stage + Focused Playback Controls + Inline Status */}
        <section className="min-h-0 rounded-2xl bg-[#131b2e]/95 border border-slate-800 flex flex-col overflow-hidden shadow-xl">
          {/* Optional Play/Target switch ONLY for .etk Exercises */}
          {mode === "exercises" && (
            <div className="px-4 py-2 bg-[#1a243d]/80 border-b border-slate-800 flex items-center justify-center gap-1 shrink-0">
              <button
                onClick={() => setViewMode("play")}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  viewMode === "play" ? "bg-sky-600 text-white" : "text-slate-400"
                }`}
              >
                {t.viewPlay}
              </button>
              <button
                onClick={() => setViewMode("target")}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  viewMode === "target" ? "bg-emerald-600 text-white" : "text-slate-400"
                }`}
              >
                {t.viewTarget}
              </button>
            </div>
          )}

          {/* Game Canvas Stage */}
          <div className="flex-1 min-h-0 relative flex items-center justify-center p-3 bg-gradient-to-b from-[#131d36] to-[#0a0f1c]">
            <div className="absolute top-2.5 right-3 px-2 py-0.5 rounded-md bg-[#090d16]/80 border border-slate-800 text-[11px] font-mono text-slate-400">
              ({currentSnap.world.hero.x}, {currentSnap.world.hero.y})
            </div>
            <PhaserBoard worldState={currentSnap.world} viewMode={viewMode} onCellClick={handleBoardCellClick} />
          </div>

          {/* Penguin-only Pocket & Memory Stack HUD */}
          {appId === "tux" && (
            <div className="px-4 py-1.5 bg-[#0e1422]/90 border-t border-slate-800 flex items-center justify-between gap-3 text-xs shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">{t.pocketLabel}</span>
                <span className="px-2 py-0.5 rounded bg-slate-800 border border-sky-500/60 text-sky-300 font-mono font-bold">
                  {currentSnap.world.pocket !== null ? `'${currentSnap.world.pocket}'` : t.emptyLabel}
                </span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <span className="text-slate-400">{t.memoryLabel}</span>
                <span className="text-purple-300 font-mono font-bold truncate">
                  {Object.keys(currentSnap.world.memories || {}).length > 0
                    ? Object.entries(currentSnap.world.memories)
                        .map(([k, arr]) => `${k}[${arr.map((p) => `${p.x},${p.y}`).join("→")}]`)
                        .join(" ")
                    : t.emptyLabel}
                </span>
              </div>
            </div>
          )}

          {/* Focused Playback Controls & Inline Status */}
          <div className="p-3 bg-[#1a243d]/90 border-t border-slate-800 flex flex-col gap-2 shrink-0">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleToggleRun}
                  className={`px-5 py-2 rounded-xl text-xs font-extrabold text-white shadow-lg cursor-pointer transition ${
                    isRunning
                      ? "bg-amber-600 hover:bg-amber-500"
                      : "bg-gradient-to-r from-emerald-600 to-green-500 hover:brightness-110 shadow-emerald-500/25"
                  }`}
                >
                  {isRunning ? t.pauseBtn : t.runBtn}
                </button>
                <button
                  onClick={handleReset}
                  className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
                  title={t.resetTitle}
                >
                  ⏮
                </button>
                <button
                  onClick={handleStepBackward}
                  className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
                  title={t.stepBackTitle}
                >
                  ⏪
                </button>
                <button
                  onClick={handleStepForward}
                  className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer"
                  title={t.stepFwdTitle}
                >
                  ⏩
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="text-[11px] text-slate-400">{t.speedLabel}</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={speedLevel}
                  onChange={(e) => setSpeedLevel(Number(e.target.value))}
                  className="w-20 accent-sky-400 cursor-pointer"
                />
                <span className="font-mono text-[11px] font-bold text-sky-400 min-w-[64px] text-right">
                  {currentSnap.stepIndex} / {stepCountTotal}
                </span>
              </div>
            </div>

            {/* Compact Inline Status Banner (Replaces bulky empty log panel) */}
            <div
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold truncate border ${
                statusBanner.kind === "ok"
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"
                  : statusBanner.kind === "err"
                    ? "bg-red-500/15 border-red-500/40 text-red-200"
                    : statusBanner.kind === "info"
                      ? "bg-sky-500/15 border-sky-500/30 text-sky-200"
                      : "bg-[#090d16]/70 border-slate-800 text-slate-400"
              }`}
              title={statusBanner.text}
            >
              {statusBanner.text}
            </div>
          </div>
        </section>
      </main>

      {/* SLIM 28px VS-CODE-STYLE STATUS FOOTER (Zero Scroll Impact) */}
      <footer className="h-7 shrink-0 px-4 bg-[#0d1322] border-t border-slate-800/90 flex items-center justify-between gap-3 text-[11px] text-slate-400 select-none">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300 shrink-0">
            <span
              className={`h-2 w-2 rounded-full ${
                appId === "ant" ? "bg-amber-400" : appId === "kng" ? "bg-emerald-400" : "bg-sky-400"
              }`}
            />
            <span>{brand.name}</span>
            <span className="font-mono text-slate-500">({brand.ext})</span>
          </span>
          <span className="hidden sm:inline text-slate-600">•</span>
          <span className="hidden sm:inline truncate">
            {mode === "quest"
              ? t.modeQuest
              : mode === "classic"
                ? t.modeClassic
                : mode === "exercises"
                  ? t.modeExercises
                  : t.modeSandbox}
          </span>
          <span className="hidden md:inline text-slate-600">•</span>
          <span className="hidden md:inline font-mono text-slate-400">
            {t.footerLines(countActiveCodeLines(code))}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="hover:text-white transition cursor-pointer"
          >
            ❓ {t.footerHelp}
          </button>
          <button
            type="button"
            onClick={() => {
              fetchLeaderboard();
              setShowLeaderboard(true);
            }}
            className="hover:text-amber-300 transition cursor-pointer"
          >
            🏆 {t.footerLeaderboard}
          </button>
          <span className="hidden sm:inline text-slate-700">|</span>
          <a
            href="/landing"
            className="hidden sm:inline hover:text-sky-300 transition font-semibold"
          >
            🏠 {t.footerHome}
          </a>
          <span className="hidden lg:inline text-slate-600">Eduka+ Web 2.0</span>
        </div>
      </footer>

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#131b2e] border border-slate-700 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#1a243d] border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-amber-300">{t.leaderboardTitle(brand.name)}</h3>
              <button
                onClick={() => setShowLeaderboard(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-bold cursor-pointer"
              >
                {t.closeBtn}
              </button>
            </div>
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="flex items-center justify-between bg-[#0e1422] p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400">{t.yourAccount}</span>
                <span className="font-bold text-white">
                  {currentUser.fullName} {currentUser.className ? `(${currentUser.className})` : ""}
                </span>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2">#</th>
                    <th className="py-2">{t.colPlayer}</th>
                    <th className="py-2">{t.colLevel}</th>
                    <th className="py-2">{t.colStars}</th>
                    <th className="py-2">{t.colSteps}</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard
                    .filter((e) => e.interpreter === appId)
                    .map((entry, idx) => (
                      <tr key={entry.id} className="border-b border-slate-800/60">
                        <td className="py-2 font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-2 font-bold text-white">{entry.playerName}</td>
                        <td className="py-2 font-mono text-sky-300">{entry.levelId}</td>
                        <td className="py-2">{"⭐".repeat(entry.stars)}</td>
                        <td className="py-2 font-mono text-emerald-300">{entry.steps}</td>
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
          <div className="bg-[#131b2e] border border-slate-700 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#1a243d] border-b border-slate-700 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-sky-300">{t.helpModalTitle(brand.icon, brand.name)}</h3>
              <button
                onClick={() => setShowHelp(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-bold cursor-pointer"
              >
                {t.closeBtn}
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs leading-relaxed text-slate-200">
              {appId === "ant" && <p>{t.helpAnt}</p>}
              {appId === "kng" && <p>{t.helpKng}</p>}
              {appId === "tux" && <p>{t.helpTux}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
