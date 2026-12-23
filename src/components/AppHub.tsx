"use client";

import React, { useEffect, useRef, useState } from "react";
import { SafeUser } from "@/core/auth-types";
import { InterpreterId, LanguageId } from "@/core/types";
import { UI_I18N } from "@/core/ui-i18n";
import { getLocalAppStars } from "@/core/browser-storage";

interface AppSummary {
  id: InterpreterId;
  questsCount: number;
  classicCount: number;
  exercisesCount: number;
  earnedStars: number;
  maxStars: number;
}

interface AppHubProps {
  currentUser: SafeUser;
  lang: LanguageId;
  onLaunchApp: (appId: InterpreterId, uploadedFile?: { name: string; text: string }) => void;
}

const APP_CARDS: Array<{
  id: InterpreterId;
  primaryName: string;
  localizedSub: Record<LanguageId, string>;
  ext: string;
  icon: string;
  gif: string;
  gradient: string;
  borderHover: string;
  badgeBg: string;
  btnClass: string;
  description: Record<LanguageId, string>;
  mechanics: Record<LanguageId, string[]>;
}> = [
  {
    id: "ant",
    primaryName: "Furnica",
    localizedSub: {
      ru: "Муравей • Логистика и Лабиринты",
      ro: "Furnica • Logistică și Labirinturi",
      en: "Ant • Sokoban Logistics & Mazes"
    },
    ext: ".ant",
    icon: "🐜",
    gif: "/assets/sprites/ant-hero.png",
    gradient: "from-amber-500/20 via-[#131b2e] to-[#0f1626]",
    borderHover: "hover:border-amber-400/70",
    badgeBg: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    btnClass: "from-amber-600 to-orange-500 shadow-amber-500/25",
    description: {
      ru: "Управляйте Муравьём в клеточном поле: толкайте буквы-блоки, стройте мосты через ямы с водой, открывайте кодовые двери и обходите Пауков-Стражей.",
      ro: "Ghidează Furnica pe grilă: împinge literele, construiește poduri peste gropi, deschide porți cu chei și evită Păianjenii.",
      en: "Guide the Ant across the grid: push letter blocks, build bridges over pits, unlock pressure-plate doors, and outsmart Spider Sentinels."
    },
    mechanics: {
      ru: ["Влево / Вправо / Вверх / Вниз", "Ямы-мосты и Кодовые двери", "Патрульные Пауки"],
      ro: ["Stanga / Dreapta / Sus / Jos", "Poduri și Porți cu cheie", "Păianjeni de patrulă"],
      en: ["Left / Right / Up / Down", "Bridge Pits & Key Doors", "Patrolling Spiders"]
    }
  },
  {
    id: "kng",
    primaryName: "Cangurul",
    localizedSub: {
      ru: "Кенгурёнок • Геометрия и Контуры",
      ro: "Cangurul • Geometrie și Contururi",
      en: "Kangaroo • Geometry & Contours"
    },
    ext: ".kng",
    icon: "🦘",
    gif: "/assets/sprites/kng-hero.png",
    gradient: "from-emerald-500/20 via-[#131b2e] to-[#0f1626]",
    borderHover: "hover:border-emerald-400/70",
    badgeBg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    btnClass: "from-emerald-600 to-teal-500 shadow-emerald-500/25",
    description: {
      ru: "Чертите точные фигуры по узлам сетки, перепрыгивайте шипы командой «Прыжок», активируйте энерго-маяки и захватывайте Вирусов-Ластиков в замкнутый контур.",
      ro: "Desenează figuri pe nodurile grilei, sari peste țepi cu comanda «Salt», activează balizele și capturează Gândacii-Radieră.",
      en: "Draw geometric figures along grid nodes, leap over spikes with Jump, activate energy beacons, and trap Eraser Bugs inside closed contours."
    },
    mechanics: {
      ru: ["Шаг / Прыжок / Поворот", "Шипы и Энерго-маяки", "Захват Вирусов-Ластиков"],
      ro: ["Pas / Salt / Rotire", "Țepi și Balize energetice", "Capturare Virus-Radieră"],
      en: ["Step / Jump / Rotate", "Spikes & Energy Beacons", "Contour Trap vs Erasers"]
    }
  },
  {
    id: "tux",
    primaryName: "Pinguinul",
    localizedSub: {
      ru: "Пингвин Tux • Память и Сортировка",
      ro: "Pinguinul Tux • Memorie și Sortare",
      en: "Penguin Tux • Memory Stack & Sorting"
    },
    ext: ".tux",
    icon: "🐧",
    gif: "/assets/sprites/tux-hero.png",
    gradient: "from-sky-500/20 via-[#131b2e] to-[#0f1626]",
    borderHover: "hover:border-sky-400/70",
    badgeBg: "bg-sky-500/20 text-sky-300 border-sky-500/40",
    btnClass: "from-sky-600 to-blue-600 shadow-sky-500/25",
    description: {
      ru: "Используйте карман Пингвина, 18 логических условий и стек телепортации («Запомнить / Возврат»), чтобы сортировать буквы и уходить от Ледяных Дронов по тонкому льду.",
      ro: "Folosește buzunarul Pinguinului, cele 18 condiții și stiva de teleportare («Memorare / Intoarcere») pe gheața subțire cu Drone.",
      en: "Master Tux's pocket, 18 comparison conditions, and LIFO memory teleportation stack to sort letters and escape Ice Drones over thin ice."
    },
    mechanics: {
      ru: ["Карман: Поднять / Бросить / Обменять", "Стек: Запомнить / Возврат / Забыть", "Тонкий лёд и Ледяные Дроны"],
      ro: ["Buzunar: Ridica / Lasa / Schimb", "Stivă: Memorare / Intoarcere / Uitare", "Gheață subțire și Drone"],
      en: ["Pocket: Pick / Drop / Swap", "Stack: Memorize / Restore / Forget", "Thin Ice & Ice Drones"]
    }
  }
];

export default function AppHub({ currentUser, lang, onLaunchApp }: AppHubProps) {
  const [summaries, setSummaries] = useState<Record<string, AppSummary>>({});
  const [loadingStats, setLoadingStats] = useState(true);
  const uploadTargetAppRef = useRef<InterpreterId>("ant");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    setLoadingStats(true);
    fetch("/api/apps/summary")
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.ok && Array.isArray(data.apps)) {
          const map: Record<string, AppSummary> = {};
          for (const a of data.apps) {
            const localStars = getLocalAppStars(currentUser, a.id);
            map[a.id] = {
              ...a,
              earnedStars: Math.min(a.maxStars, Math.max(a.earnedStars || 0, localStars))
            };
          }
          setSummaries(map);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingStats(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const triggerQuickUpload = (appId: InterpreterId) => {
    uploadTargetAppRef.current = appId;
    if (fileInputRef.current) {
      fileInputRef.current.accept = `.${appId},.etk`;
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const buf = reader.result as ArrayBuffer;
      let text = new TextDecoder("utf-8").decode(buf);
      if (text.includes("\uFFFD")) {
        text = new TextDecoder("windows-1251").decode(buf);
      }
      onLaunchApp(uploadTargetAppRef.current, { name: file.name, text });
    };
    reader.readAsArrayBuffer(file);
    e.target.value = "";
  };

  const heading =
    lang === "ro"
      ? "Alege mini-aplicația executantului"
      : lang === "en"
        ? "Choose an Executor Mini-App"
        : "Выберите мини-приложение исполнителя";

  const subheading =
    lang === "ro"
      ? "Fiecare executant rulează ca o aplicație separată și își încarcă propriile misiuni, exemple clasice și progresul salvat."
      : lang === "en"
        ? "Each executor runs as a standalone mini-app and dynamically loads its own quests, classic files, and saved progress."
        : "Каждый исполнитель работает как отдельное мини-приложение и загружает свои миссии, классические примеры, задачи и ваш прогресс.";

  const t = UI_I18N[lang] || UI_I18N.ru;
  const isStudent = currentUser.role === "student";
  const visibleSummaries = isStudent
    ? Object.values(summaries).filter((a) => a.id === "ant")
    : Object.values(summaries);
  const totalEarned = visibleSummaries.reduce((s, a) => s + (a.earnedStars || 0), 0);
  const totalMax = visibleSummaries.reduce((s, a) => s + (a.maxStars || 0), 0) || (isStudent ? 120 : 144);

  return (
    <div className="flex-1 max-w-6xl w-full mx-auto px-5 py-8 flex flex-col justify-center">
      <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />

      {/* Welcome Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-bold mb-3">
          <span>👋 {currentUser.fullName}</span>
          {currentUser.className && (
            <span className="px-2 py-0.5 rounded-full bg-sky-500/25 text-white">
              {t.classPrefix} {currentUser.className}
            </span>
          )}
          <span className="text-amber-300">⭐ {totalEarned} / {totalMax}</span>
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight mb-2">{heading}</h1>
        <p className="text-sm text-slate-400 max-w-2xl mx-auto">{subheading}</p>
      </div>

      {/* 3 Standalone Mini-App Cards: Furnica, Cangurul, Pinguinul */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {APP_CARDS.map((card) => {
          const stats = summaries[card.id];
          const starsPct = stats && stats.maxStars > 0 ? Math.round((stats.earnedStars / stats.maxStars) * 100) : 0;
          const isClosedForStudents = card.id === "kng" || card.id === "tux";
          const isLocked = isStudent && isClosedForStudents;

          return (
            <div
              key={card.id}
              className={`group rounded-3xl border p-6 flex flex-col justify-between shadow-2xl transition duration-200 ${
                isLocked
                  ? "bg-[#111520] border-slate-800/80 grayscale opacity-55 select-none cursor-not-allowed"
                  : `bg-gradient-to-b ${card.gradient} border-slate-800 ${card.borderHover} hover:-translate-y-1`
              }`}
            >
              <div>
                {/* Top Icon + GIF + File Extension / Lock Badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-[#0b0f19]/90 border border-slate-700/80 flex items-center justify-center overflow-hidden shadow-inner">
                      <img src={card.gif} alt={card.primaryName} className="w-11 h-11 object-contain" />
                    </div>
                    <div>
                      <h2 className={`text-2xl font-black ${isLocked ? "text-slate-400" : "text-white"}`}>
                        {card.primaryName}
                      </h2>
                      <div className={`text-xs font-semibold ${isLocked ? "text-slate-500" : "text-slate-300"}`}>
                        {card.localizedSub[lang]}
                      </div>
                    </div>
                  </div>
                  {isLocked ? (
                    <span className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800/90 text-slate-400 text-xs font-bold shrink-0">
                      🔒 {lang === "ro" ? "Blocat" : lang === "en" ? "Locked" : "Закрыто"}
                    </span>
                  ) : (
                    <span className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold ${card.badgeBg}`}>
                      {card.ext}
                    </span>
                  )}
                </div>

                {!isStudent && isClosedForStudents && (
                  <div className="mb-3 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center gap-1.5">
                    <span>🔒</span>
                    <span>
                      {lang === "ro"
                        ? "Ascuns / blocat pentru elevi"
                        : lang === "en"
                          ? "Locked for students"
                          : "Закрыто для учеников"}
                    </span>
                  </div>
                )}

                <p className={`text-xs leading-relaxed mb-4 ${isLocked ? "text-slate-500" : "text-slate-300"}`}>
                  {card.description[lang]}
                </p>

                {/* Feature Pills */}
                <ul className="space-y-1.5 mb-5">
                  {card.mechanics[lang].map((m) => (
                    <li
                      key={m}
                      className={`text-xs flex items-center gap-2 ${isLocked ? "text-slate-500" : "text-slate-300"}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${isLocked ? "bg-slate-600" : "bg-sky-400"}`}
                      />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>

                {/* Loaded Data Counters & Progress */}
                <div className="p-3 rounded-2xl bg-[#090d16]/80 border border-slate-800/90 mb-5 space-y-2">
                  {isLocked ? (
                    <div className="text-[11.5px] text-slate-400 font-semibold text-center py-1">
                      🔒{" "}
                      {lang === "ro"
                        ? "Disponibil în lecțiile următoare"
                        : lang === "en"
                          ? "Available in upcoming lessons"
                          : "Откроется на следующих уроках"}
                    </div>
                  ) : loadingStats ? (
                    <div className="text-[11px] text-slate-400 animate-pulse">{t.hubLoadingStats}</div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="text-slate-400">
                          🎮 {stats?.questsCount ?? 4} {t.hubMissions} • 📚 {stats?.classicCount ?? 0} {t.hubClassics}
                        </span>
                        <span className="font-bold text-amber-300">
                          ⭐ {stats?.earnedStars ?? 0} / {stats?.maxStars ?? 12}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
                          style={{ width: `${starsPct}%` }}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                {isLocked ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3 px-4 rounded-xl font-extrabold text-sm text-slate-400 bg-slate-800/90 border border-slate-700 cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <span>🔒</span>
                    <span>
                      {lang === "ro"
                        ? "Indisponibil momentan"
                        : lang === "en"
                          ? "Temporarily Unavailable"
                          : "Пока недоступно"}
                    </span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => onLaunchApp(card.id)}
                      className={`w-full py-3 px-4 rounded-xl font-extrabold text-sm text-white bg-gradient-to-r ${card.btnClass} shadow-lg hover:brightness-110 transition cursor-pointer flex items-center justify-center gap-2`}
                    >
                      <span>▶</span>
                      <span>
                        {lang === "ro"
                          ? `Deschide ${card.primaryName}`
                          : lang === "en"
                            ? `Launch ${card.primaryName}`
                            : `Запустить ${card.primaryName}`}
                      </span>
                    </button>
                    <button
                      onClick={() => triggerQuickUpload(card.id)}
                      className="w-full py-2 px-3 rounded-xl font-semibold text-xs text-slate-300 bg-[#0e1422]/90 hover:bg-slate-800 border border-slate-800 hover:border-slate-600 transition cursor-pointer"
                    >
                      📂{" "}
                      {lang === "ro"
                        ? `Încarcă fișier ${card.ext} / .etk`
                        : lang === "en"
                          ? `Load local ${card.ext} / .etk file`
                          : `Загрузить данные (${card.ext} / .etk)`}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
