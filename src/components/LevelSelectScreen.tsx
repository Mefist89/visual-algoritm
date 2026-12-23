"use client";

import React, { useState } from "react";
import { SafeUser } from "@/core/auth-types";
import { InterpreterId, LanguageId, LevelProgressRecord, QuestMission } from "@/core/types";
import { UI_I18N } from "@/core/ui-i18n";

interface LevelSelectScreenProps {
  appId: InterpreterId;
  currentUser: SafeUser;
  lang: LanguageId;
  onChangeLang: (lang: LanguageId) => void;
  quests: QuestMission[];
  progressMap: Record<string, LevelProgressRecord>;
  classicCount: number;
  exercisesCount: number;
  onSelectQuest: (quest: QuestMission) => void;
  onOpenMode: (mode: "classic" | "exercises" | "sandbox") => void;
  onBackToHub: () => void;
  onLogout: () => void;
  onOpenAdmin?: () => void;
  onOpenTeacher?: () => void;
}

const APP_META: Record<
  InterpreterId,
  {
    name: string;
    sprite: string;
    ext: string;
    accentText: string;
    accentBorder: string;
    accentBg: string;
    btnGrad: string;
    subtitle: Record<LanguageId, string>;
  }
> = {
  ant: {
    name: "Furnica",
    sprite: "/assets/sprites/ant-hero.png",
    ext: ".ant",
    accentText: "text-amber-300",
    accentBorder: "border-amber-500/40",
    accentBg: "bg-amber-500/15",
    btnGrad: "from-amber-600 to-orange-500 shadow-amber-500/25",
    subtitle: {
      ru: "40 миссий • Этап 1 (1–20: база) и Этап 2 (21–40: враги)",
      ro: "40 misiuni • Etapa 1 (1–20: bază) și Etapa 2 (21–40: inamici)",
      en: "40 missions • Stage 1 (1–20: basics) & Stage 2 (21–40: enemies)"
    }
  },
  kng: {
    name: "Cangurul",
    sprite: "/assets/sprites/kng-hero.png",
    ext: ".kng",
    accentText: "text-emerald-300",
    accentBorder: "border-emerald-500/40",
    accentBg: "bg-emerald-500/15",
    btnGrad: "from-emerald-600 to-teal-500 shadow-emerald-500/25",
    subtitle: {
      ru: "Векторная геометрия, прыжки через шипы и захват Вирусов",
      ro: "Geometrie pe noduri, salturi peste țepi și capturarea Virușilor",
      en: "Grid geometry, spike jumps, and Eraser Virus contour traps"
    }
  },
  tux: {
    name: "Pinguinul",
    sprite: "/assets/sprites/tux-hero.png",
    ext: ".tux",
    accentText: "text-sky-300",
    accentBorder: "border-sky-500/40",
    accentBg: "bg-sky-500/15",
    btnGrad: "from-sky-600 to-blue-600 shadow-sky-500/25",
    subtitle: {
      ru: "Тонкий лёд, карман Пингвина и стек телепортации",
      ro: "Gheață subțire, buzunarul Pinguinului și stiva de teleportare",
      en: "Thin ice, Penguin pocket, and LIFO teleportation stack"
    }
  }
};

const MAP_COPY: Record<
  LanguageId,
  {
    backApps: string;
    heading: string;
    solvedOf: (done: number, total: number) => string;
    continueBtn: (num: number) => string;
    replayFirst: string;
    stage1Title: string;
    stage1Sub: string;
    stage2Title: string;
    stage2SubUnlocked: string;
    stage2LockedTitle: string;
    stage2LockedBody: string;
    goToLevel20: string;
    teacherUnlockedBadge: string;
    playLabel: string;
    solvedLabel: string;
    lockedLabel: string;
    lockedToast: string;
    bossTag: string;
  }
> = {
  ru: {
    backApps: "← Приложения",
    heading: "Выберите уровень",
    solvedOf: (done, total) => `Пройдено ${done} из ${total}`,
    continueBtn: (num) => `▶ Продолжить: Уровень ${num}`,
    replayFirst: "▶ Начать с 1-го уровня",
    stage1Title: "🌿 Этап 1: Основы и механизмы (Уровни 1–20)",
    stage1Sub: "Открыты сразу • Без противников: стены, буквы, мосты и двери",
    stage2Title: "🕷️ Этап 2: Арена врагов — Пауки и Скорпионы (Уровни 21–40)",
    stage2SubUnlocked: "Открыто! Тактические миссии с патрульными Пауками и Скорпионами",
    stage2LockedTitle: "Этап 2 закрыт для ученика",
    stage2LockedBody: "Пройдите Уровень 20 (Экзамен Этапа 1), чтобы открыть уровни 21–40 с противниками!",
    goToLevel20: "🎯 Открыть уровень 20",
    teacherUnlockedBadge: "🏫 Открыто для учителя",
    playLabel: "Играть →",
    solvedLabel: "Пройдено",
    lockedLabel: "Закрыто",
    lockedToast: "🔒 Сначала пройдите уровень 20, чтобы открыть уровни 21–40 с противниками!",
    bossTag: "БОСС"
  },
  ro: {
    backApps: "← Aplicații",
    heading: "Alege nivelul",
    solvedOf: (done, total) => `Rezolvate ${done} din ${total}`,
    continueBtn: (num) => `▶ Continuă: Nivelul ${num}`,
    replayFirst: "▶ Începe de la nivelul 1",
    stage1Title: "🌿 Etapa 1: Baze și mecanisme (Nivele 1–20)",
    stage1Sub: "Deschise imediat • Fără inamici: ziduri, litere, poduri și porți",
    stage2Title: "🕷️ Etapa 2: Arena inamicilor — Păianjeni și Scorpioni (Nivele 21–40)",
    stage2SubUnlocked: "Deblocat! Misiuni tactice cu Păianjeni și Scorpioni de patrulă",
    stage2LockedTitle: "Etapa 2 este blocată",
    stage2LockedBody: "Rezolvați Nivelul 20 (Examen Etapa 1) pentru a debloca nivelele 21–40 cu inamici!",
    goToLevel20: "🎯 Mergi la nivelul 20",
    teacherUnlockedBadge: "🏫 Deschis pentru profesor",
    playLabel: "Joacă →",
    solvedLabel: "Rezolvat",
    lockedLabel: "Blocat",
    lockedToast: "🔒 Rezolvați mai întâi nivelul 20 pentru a debloca nivelele 21–40 cu inamici!",
    bossTag: "BOSS"
  },
  en: {
    backApps: "← Apps",
    heading: "Choose a Level",
    solvedOf: (done, total) => `Completed ${done} of ${total}`,
    continueBtn: (num) => `▶ Continue: Level ${num}`,
    replayFirst: "▶ Play Level 1",
    stage1Title: "🌿 Stage 1: Basics & Mechanisms (Levels 1–20)",
    stage1Sub: "Open immediately • No enemies: walls, crates, bridges & key doors",
    stage2Title: "🕷️ Stage 2: Enemy Arena — Spiders & Scorpions (Levels 21–40)",
    stage2SubUnlocked: "Unlocked! Tactical missions with patrolling Spiders & Scorpions",
    stage2LockedTitle: "Stage 2 is Locked",
    stage2LockedBody: "Complete Level 20 (Stage 1 Exam) to unlock Levels 21–40 with enemies!",
    goToLevel20: "🎯 Jump to Level 20",
    teacherUnlockedBadge: "🏫 Unlocked for Staff",
    playLabel: "Play →",
    solvedLabel: "Solved",
    lockedLabel: "Locked",
    lockedToast: "🔒 Complete Level 20 first to unlock Levels 21–40 with enemies!",
    bossTag: "BOSS"
  }
};

function stripLevelPrefix(title: string): string {
  return title.replace(/^\d+\.\s*/, "");
}

function getQuestIcons(q: QuestMission): string[] {
  const icons: string[] = [];
  if (q.obstacles.some((o) => o.type === "pit" || o.type === "water")) icons.push("🌊");
  if (q.obstacles.some((o) => o.type === "plate" || o.type === "door" || o.type === "gate")) icons.push("🔑");
  if (q.obstacles.some((o) => o.type === "spike")) icons.push("⚙️");
  if (q.obstacles.some((o) => o.type === "thin_ice")) icons.push("🧊");
  if (q.letters.length > 0 && !icons.includes("🔑") && !icons.includes("🌊")) icons.push("📦");
  if (q.enemies.some((e) => e.type === "patrol")) icons.push("🕷️");
  if (q.enemies.some((e) => e.type === "scorpion")) icons.push("🦂");
  if (q.enemies.some((e) => e.type === "eraser")) icons.push("👾");
  if (q.enemies.some((e) => e.type === "drone")) icons.push("🤖");
  return icons.slice(0, 3);
}

export default function LevelSelectScreen({
  appId,
  currentUser,
  lang,
  onChangeLang,
  quests,
  progressMap,
  classicCount,
  exercisesCount,
  onSelectQuest,
  onOpenMode,
  onBackToHub,
  onLogout,
  onOpenAdmin,
  onOpenTeacher
}: LevelSelectScreenProps) {
  const meta = APP_META[appId];
  const copy = MAP_COPY[lang] || MAP_COPY.ru;
  const ui = UI_I18N[lang] || UI_I18N.ru;
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const hasStage2 = quests.some((q) => q.stage === 2);
  const stage2Unlocked =
    !hasStage2 || currentUser.role !== "student" || Boolean(progressMap["ant-q20"]);

  const stage1Quests = hasStage2 ? quests.filter((q) => (q.stage || 1) === 1) : quests;
  const stage2Quests = hasStage2 ? quests.filter((q) => q.stage === 2) : [];

  const solvedCount = quests.filter((q) => Boolean(progressMap[q.id])).length;
  const totalStarsEarned = quests.reduce((sum, q) => sum + (progressMap[q.id]?.stars || 0), 0);
  const maxStars = quests.length * 3;
  const pct = quests.length > 0 ? Math.round((solvedCount / quests.length) * 100) : 0;

  // Next recommended unlocked mission
  const nextQuestIdx = quests.findIndex((q) => {
    const unlocked = q.stage !== 2 || stage2Unlocked;
    return unlocked && !progressMap[q.id];
  });
  const nextQuest = nextQuestIdx >= 0 ? quests[nextQuestIdx] : quests[0];
  const nextQuestNum = nextQuestIdx >= 0 ? nextQuestIdx + 1 : 1;

  const level20Quest = quests.find((q) => q.id === "ant-q20");

  const handleCardClick = (quest: QuestMission, locked: boolean) => {
    if (locked) {
      setLockedNotice(copy.lockedToast);
      setTimeout(() => setLockedNotice(null), 3500);
      return;
    }
    onSelectQuest(quest);
  };

  const renderQuestCard = (q: QuestMission, indexNumber: number, locked: boolean, isNext: boolean) => {
    const rec = progressMap[q.id];
    const stars = rec?.stars || 0;
    const isSolved = Boolean(rec);
    const icons = getQuestIcons(q);
    const isBoss = q.id === "ant-q20" || q.id === "ant-q40";
    const isEnemyStage = q.stage === 2;

    return (
      <button
        key={q.id}
        type="button"
        onClick={() => handleCardClick(q, locked)}
        className={`group relative text-left rounded-2xl p-3.5 border transition flex flex-col justify-between min-h-[124px] ${
          locked
            ? "bg-[#0d1322]/70 border-slate-800/80 opacity-60 hover:opacity-80 cursor-not-allowed"
            : isNext
              ? "bg-gradient-to-br from-[#1b2b4b] via-[#131f38] to-[#0f172a] border-sky-400/80 shadow-lg shadow-sky-500/15 hover:-translate-y-0.5 cursor-pointer"
              : isSolved
                ? "bg-gradient-to-br from-emerald-950/40 via-[#131b2e] to-[#0e1526] border-emerald-500/45 hover:border-emerald-400 hover:-translate-y-0.5 cursor-pointer"
                : isEnemyStage
                  ? "bg-gradient-to-br from-rose-950/25 via-[#131b2e] to-[#0e1526] border-rose-500/30 hover:border-rose-400/80 hover:-translate-y-0.5 cursor-pointer"
                  : "bg-[#131b2e]/95 border-slate-800 hover:border-amber-400/60 hover:-translate-y-0.5 cursor-pointer"
        }`}
      >
        {/* Top Row: Level Number + Icons / Lock */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center justify-center min-w-[28px] h-7 px-1.5 rounded-lg text-xs font-black ${
                locked
                  ? "bg-slate-800 text-slate-500"
                  : isSolved
                    ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40"
                    : isNext
                      ? "bg-sky-500 text-white shadow"
                      : isEnemyStage
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/35"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/35"
              }`}
            >
              {locked ? "🔒" : indexNumber}
            </span>
            {locked && <span className="text-xs font-bold text-slate-500">#{indexNumber}</span>}
            {isBoss && !locked && (
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-[9.5px] font-black text-amber-300 tracking-wider">
                {copy.bossTag}
              </span>
            )}
            {q.gridSize >= 10 && !isBoss && (
              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[9.5px] font-mono font-bold text-slate-400">
                10×10
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs">
            {icons.map((ic, idx) => (
              <span key={idx}>{ic}</span>
            ))}
          </div>
        </div>

        {/* Title */}
        <div
          className={`text-xs font-bold leading-snug mb-3 line-clamp-2 ${
            locked ? "text-slate-400" : "text-slate-100 group-hover:text-white"
          }`}
        >
          {stripLevelPrefix(q.title[lang] || q.title.ru)}
        </div>

        {/* Bottom Row: Stars + Status */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
          <div className="tracking-tighter">
            {locked ? (
              <span className="text-slate-500 font-semibold">{copy.lockedLabel}</span>
            ) : (
              <>
                {[1, 2, 3].map((s) => (
                  <span key={s} className={s <= stars ? "text-amber-400" : "text-slate-700"}>
                    ★
                  </span>
                ))}
              </>
            )}
          </div>

          {!locked && (
            <span
              className={`font-bold ${
                isSolved
                  ? "text-emerald-400"
                  : isNext
                    ? "text-sky-300"
                    : "text-slate-400 group-hover:text-white"
              }`}
            >
              {isSolved ? `✓ ${copy.solvedLabel}` : copy.playLabel}
            </span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 px-4 sm:px-6 py-3 bg-[#131b2e]/95 border-b border-slate-800 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToHub}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer transition"
          >
            {copy.backApps}
          </button>

          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl ${meta.accentBg} border ${meta.accentBorder} flex items-center justify-center overflow-hidden`}
            >
              <img src={meta.sprite} alt={meta.name} className="w-7 h-7 object-contain" />
            </div>
            <div>
              <div className="font-black text-base text-white leading-tight flex items-center gap-2">
                <span>{meta.name}</span>
                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#090d16] border border-slate-700 text-slate-300">
                  {meta.ext}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 hidden sm:block">{meta.subtitle[lang]}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-extrabold">
            ⭐ {totalStarsEarned} / {maxStars}
          </span>

          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden md:inline-flex px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-500/15 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 cursor-pointer"
            >
              {ui.adminPanel}
            </button>
          )}
          {onOpenTeacher && (
            <button
              type="button"
              onClick={onOpenTeacher}
              className="hidden md:inline-flex px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 cursor-pointer"
            >
              {ui.teacherPanel}
            </button>
          )}

          <div className="flex items-center bg-[#090d16] p-0.5 rounded-lg border border-slate-800">
            {(["ru", "ro", "en"] as LanguageId[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onChangeLang(l)}
                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition ${
                  lang === l ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <div className="hidden sm:block text-right leading-tight">
              <div className="text-xs font-bold text-white">{currentUser.fullName}</div>
              <div className="text-[10.5px] text-sky-300 font-semibold">
                {currentUser.className ? `${ui.classPrefix} ${currentUser.className}` : currentUser.role}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/30 cursor-pointer"
              title={ui.logoutTitle}
            >
              {ui.logout}
            </button>
          </div>
        </div>
      </header>

      {/* Toast for locked Stage 2 click */}
      {lockedNotice && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-[#1a243d] border border-amber-400/50 text-amber-200 text-xs font-bold shadow-2xl max-w-sm">
          {lockedNotice}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Progress & Quick Launch Banner */}
        <section className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#162342] via-[#131b2e] to-[#0f172a] border border-slate-800 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {copy.heading} — {meta.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                {copy.solvedOf(solvedCount, quests.length)}
              </span>
            </div>
            <div className="w-full max-w-md h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>

            {/* Secondary Modes */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenMode("classic")}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#090d16]/80 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white cursor-pointer transition"
              >
                {ui.modeClassic} ({classicCount})
              </button>
              {exercisesCount > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenMode("exercises")}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#090d16]/80 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white cursor-pointer transition"
                >
                  {ui.modeExercises} ({exercisesCount})
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenMode("sandbox")}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#090d16]/80 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white cursor-pointer transition"
              >
                {ui.modeSandbox}
              </button>
            </div>
          </div>

          {nextQuest && (
            <button
              type="button"
              onClick={() => onSelectQuest(nextQuest)}
              className={`shrink-0 px-6 py-3.5 rounded-2xl text-sm font-black text-white bg-gradient-to-r ${meta.btnGrad} shadow-xl hover:brightness-110 transition cursor-pointer`}
            >
              {nextQuestIdx >= 0 ? copy.continueBtn(nextQuestNum) : copy.replayFirst}
            </button>
          )}
        </section>

        {/* STAGE 1 SECTION (Levels 1-20 for Furnica, or 1-4 for Kng/Tux) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-black text-white">
                {hasStage2 ? copy.stage1Title : `🎮 ${meta.name} (${quests.length})`}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {hasStage2 ? copy.stage1Sub : meta.subtitle[lang]}
              </p>
            </div>
            {hasStage2 && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                {stage1Quests.filter((q) => Boolean(progressMap[q.id])).length} / {stage1Quests.length}
              </span>
            )}
          </div>

          <div
            className={
              hasStage2
                ? "grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3"
                : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            }
          >
            {stage1Quests.map((q, idx) =>
              renderQuestCard(q, idx + 1, false, nextQuest?.id === q.id)
            )}
          </div>
        </section>

        {/* STAGE 2 SECTION (Levels 21-40 with Enemies — Furnica) */}
        {hasStage2 && (
          <section className="space-y-4 pb-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <span>{copy.stage2Title}</span>
                  {currentUser.role !== "student" && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 text-[11px] font-bold">
                      {copy.teacherUnlockedBadge}
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {stage2Unlocked ? copy.stage2SubUnlocked : copy.stage2LockedBody}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full border text-xs font-bold ${
                  stage2Unlocked
                    ? "bg-rose-500/15 border-rose-500/35 text-rose-300"
                    : "bg-slate-800/80 border-slate-700 text-slate-400"
                }`}
              >
                {stage2Unlocked
                  ? `🔓 ${stage2Quests.filter((q) => Boolean(progressMap[q.id])).length} / ${stage2Quests.length}`
                  : `🔒 0 / ${stage2Quests.length}`}
              </span>
            </div>

            {!stage2Unlocked && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/40 via-[#151c30] to-amber-950/30 border border-amber-500/35 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center text-xl shrink-0">
                    🔒
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-amber-200">{copy.stage2LockedTitle}</div>
                    <div className="text-xs text-slate-300">{copy.stage2LockedBody}</div>
                  </div>
                </div>
                {level20Quest && (
                  <button
                    type="button"
                    onClick={() => onSelectQuest(level20Quest)}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-amber-600 to-orange-500 hover:brightness-110 shadow cursor-pointer shrink-0"
                  >
                    {copy.goToLevel20}
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
              {stage2Quests.map((q, idx) =>
                renderQuestCard(q, 21 + idx, !stage2Unlocked, nextQuest?.id === q.id)
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
