"use client";

import React, { useEffect, useState } from "react";
import { InterpreterId, LanguageId } from "@/core/types";

interface LandingPageProps {
  lang: LanguageId;
  onChangeLang: (lang: LanguageId) => void;
  onOpenLogin: () => void;
  isAuthenticated?: boolean;
}

const LANDING_COPY: Record<
  LanguageId,
  {
    navWorlds: string;
    navFeatures: string;
    navSchools: string;
    navLogin: string;
    navOpenStudio: string;
    badge: string;
    heroTitle1: string;
    heroTitleAccent: string;
    heroSubtitle: string;
    ctaPrimary: string;
    ctaStudio: string;
    ctaSecondary: string;
    stat1Val: string;
    stat1Lbl: string;
    stat2Val: string;
    stat2Lbl: string;
    stat3Val: string;
    stat3Lbl: string;
    stat4Val: string;
    stat4Lbl: string;
    previewTitle: string;
    previewStep: string;
    worldsHeading: string;
    worldsSub: string;
    worlds: {
      id: string;
      name: string;
      ext: string;
      tag: string;
      desc: string;
      bullets: string[];
      accent: string;
    }[];
    featuresHeading: string;
    featuresSub: string;
    features: { icon: string; title: string; desc: string }[];
    schoolsHeading: string;
    schoolsSub: string;
    roles: { icon: string; title: string; desc: string }[];
    bottomTitle: string;
    bottomSub: string;
    footerNote: string;
  }
> = {
  ru: {
    navWorlds: "Миры",
    navFeatures: "Возможности",
    navSchools: "Для школ",
    navLogin: "Войти",
    navOpenStudio: "Открыть студию",
    badge: "Визуальная алгоритмизация 2.0 • RU / RO / EN",
    heroTitle1: "Учись алгоритмам,",
    heroTitleAccent: "управляя живыми мирами",
    heroSubtitle:
      "Современная веб-платформа по мотивам Eduka+: пиши понятные алгоритмы на родном языке, отлаживай код по шагам и проводи Муравья, Кенгурёнка и Пингвина через квесты и классические задачи.",
    ctaPrimary: "Войти в платформу",
    ctaStudio: "Перейти к приложениям",
    ctaSecondary: "Посмотреть миры",
    stat1Val: "3 мира",
    stat1Lbl: "Furnica • Cangurul • Pinguinul",
    stat2Val: "70+ задач",
    stat2Lbl: "Квесты 2.0 и классика",
    stat3Val: "RU / RO / EN",
    stat3Lbl: "Перевод кода в 1 клик",
    stat4Val: "100% Web",
    stat4Lbl: "Без установки на ПК",
    previewTitle: "Furnica • Миссия 4: Патруль Паука-Стража",
    previewStep: "Живой 2D-движок Phaser 3 + редактор кода",
    worldsHeading: "Три самостоятельных мира алгоритмизации",
    worldsSub:
      "Каждый исполнитель открывается в чистой фокус-студии со своими правилами, миссиями и прогрессом.",
    worlds: [
      {
        id: "ant",
        name: "Furnica (Муравей)",
        ext: ".ant",
        tag: "2D-спрайты • Квесты и стратегия",
        desc: "Управляй муравьём на клеточном поле: обходи каменные стены, строй мосты через воду, нажимай плиты, открывай двери и пережидай патруль паука-стража.",
        bullets: ["Обновлённые 2D-спрайты (вид сверху)", "Сенсоры препятствий и врагов", "Перенос ящиков с буквами"],
        accent: "amber"
      },
      {
        id: "kng",
        name: "Cangurul (Кенгурёнок)",
        ext: ".kng",
        tag: "Векторная графика • Узлы и циклы",
        desc: "Рисуй геометрические фигуры и маршруты по координатам сетки, активируй маяки и оттачивай вложенные циклы с наглядным шаблоном-призраком.",
        bullets: ["Точная графика по узлам сетки", "Подсветка целевого рисунка", "Классические упражнения .kng"],
        accent: "emerald"
      },
      {
        id: "tux",
        name: "Pinguinul (Пингвин)",
        ext: ".tux",
        tag: "Стек памяти • Логика на льду",
        desc: "Решай сложные логические маршруты по тонкому льду, используй команды «Запомнить» и «Восстановить» для возврата в контрольные точки.",
        bullets: ["Стек координат и контрольные маяки", "Тонкий лёд и хитрые лабиринты", "Поддержка макросов и .tux"],
        accent: "sky"
      }
    ],
    featuresHeading: "Всё, что нужно ученику и учителю на уроке",
    featuresSub:
      "Спроектировано так, чтобы ребёнок не терялся в интерфейсе и сразу видел связь между строкой кода и действием на поле.",
    features: [
      {
        icon: "⏪",
        title: "Пошаговая отладка (Time-Travel)",
        desc: "Останавливай выполнение, шагай вперёд и назад по истории ходов — каждая ошибка видна наглядно."
      },
      {
        icon: "🌐",
        title: "Мгновенный перевод RU / RO / EN",
        desc: "Переключай язык в один клик — автоматически переводятся и интерфейс, и ключевые слова в коде ученика."
      },
      {
        icon: "💻",
        title: "Редактор кода Monaco",
        desc: "Подсветка синтаксиса, нумерация строк и быстрая панель вставки команд без лишнего шума."
      },
      {
        icon: "⭐",
        title: "Оценка звёздами и прогресс",
        desc: "Ученики получают 1–3 звезды за оптимальность алгоритма, а прогресс сохраняется отдельно по каждому миру."
      },
      {
        icon: "📂",
        title: "Совместимость с классическим Eduka+",
        desc: "Открывай и сохраняй школьные файлы .ant, .kng, .tux и наборы упражнений .etk прямо в браузере."
      },
      {
        icon: "🎯",
        title: "Чистый экран без скролла",
        desc: "Поле игры и редактор всегда рядом в двух колонках — ничего лишнего не отвлекает от решения задачи."
      }
    ],
    schoolsHeading: "Безопасная школьная модель ролей",
    schoolsSub:
      "Никакой случайной публичной регистрации — доступ в платформу полностью контролируется школой.",
    roles: [
      {
        icon: "🛡️",
        title: "Администратор",
        desc: "Управляет школьной платформой и создаёт учётные записи преподавателей."
      },
      {
        icon: "🏫",
        title: "Учитель",
        desc: "Создаёт классы, выдаёт логины ученикам и отслеживает выполненные миссии и звёзды."
      },
      {
        icon: "🎓",
        title: "Ученик",
        desc: "Заходит под своим логином, выбирает мир (Furnica, Cangurul, Pinguinul) и решает задания."
      }
    ],
    bottomTitle: "Готовы запустить урок алгоритмизации?",
    bottomSub: "Войдите под школьной учётной записью и откройте миры Eduka+ Web 2.0 прямо в браузере.",
    footerNote: "Eduka+ Web 2.0 • Next.js 15 • Monaco Editor • Phaser 3"
  },
  ro: {
    navWorlds: "Lumi",
    navFeatures: "Funcții",
    navSchools: "Pentru școli",
    navLogin: "Autentificare",
    navOpenStudio: "Deschide studioul",
    badge: "Algoritmică vizuală 2.0 • RU / RO / EN",
    heroTitle1: "Învață algoritmi,",
    heroTitleAccent: "ghidând lumi interactive",
    heroSubtitle:
      "Platformă web modernă inspirată din Eduka+: scrie algoritmi clari în limba maternă, depanează pas cu pas și ghidează Furnica, Cangurul și Pinguinul prin misiuni și exerciții clasice.",
    ctaPrimary: "Intră în platformă",
    ctaStudio: "Deschide aplicațiile",
    ctaSecondary: "Vezi lumile",
    stat1Val: "3 lumi",
    stat1Lbl: "Furnica • Cangurul • Pinguinul",
    stat2Val: "70+ sarcini",
    stat2Lbl: "Misiuni 2.0 și clasice",
    stat3Val: "RU / RO / EN",
    stat3Lbl: "Traducere cod în 1 clic",
    stat4Val: "100% Web",
    stat4Lbl: "Fără instalare pe PC",
    previewTitle: "Furnica • Misiunea 4: Patrula Păianjenului",
    previewStep: "Motor 2D Phaser 3 + editor de cod",
    worldsHeading: "Trei lumi independente de algoritmică",
    worldsSub:
      "Fiecare executant se deschide într-un studio curat, cu reguli, misiuni și progres propriu.",
    worlds: [
      {
        id: "ant",
        name: "Furnica",
        ext: ".ant",
        tag: "Sprite-uri 2D • Misiuni și strategie",
        desc: "Ghidează furnica pe grilă: ocolește ziduri de piatră, construiește poduri peste apă, apasă plăci, deschide porți și evită păianjenul-paznic.",
        bullets: ["Sprite-uri 2D noi (vedere de sus)", "Senzori de obstacole și inamici", "Transport cutii cu litere"],
        accent: "amber"
      },
      {
        id: "kng",
        name: "Cangurul",
        ext: ".kng",
        tag: "Grafică vectorială • Noduri și cicluri",
        desc: "Desenează figuri geometrice și trasee pe nodurile grilei, activează balize și exersează cicluri imbricate cu șablon-fantomă.",
        bullets: ["Grafică precisă pe noduri", "Contur-țintă vizibil", "Exerciții clasice .kng"],
        accent: "emerald"
      },
      {
        id: "tux",
        name: "Pinguinul",
        ext: ".tux",
        tag: "Stivă de memorie • Logică pe gheață",
        desc: "Rezolvă trasee logice pe gheață subțire și folosește comenzile de memorare și revenire pentru puncte de control.",
        bullets: ["Stivă de coordonate", "Gheață subțire și labirinturi", "Suport pentru macrouri și .tux"],
        accent: "sky"
      }
    ],
    featuresHeading: "Tot ce au nevoie elevii și profesorii la lecție",
    featuresSub:
      "Conceput pentru ca elevul să vadă imediat legătura dintre linia de cod și mișcarea din joc.",
    features: [
      {
        icon: "⏪",
        title: "Depanare pas cu pas (Time-Travel)",
        desc: "Oprește execuția și derulează înainte sau înapoi fiecare pas pentru a înțelege exact comportamentul codului."
      },
      {
        icon: "🌐",
        title: "Traducere instant RU / RO / EN",
        desc: "Schimbă limba cu un clic — se traduc automat atât interfața, cât și cuvintele-cheie ale algoritmului."
      },
      {
        icon: "💻",
        title: "Editor Monaco",
        desc: "Evidențiere de sintaxă, numerotare a liniilor și bară rapidă de comenzi adaptată elevilor."
      },
      {
        icon: "⭐",
        title: "Stele și progres salvat",
        desc: "Elevii primesc 1–3 stele pentru soluții optime, iar progresul se salvează separat pentru fiecare lume."
      },
      {
        icon: "📂",
        title: "Compatibil cu Eduka+ clasic",
        desc: "Deschide și salvează fișierele .ant, .kng, .tux și seturile .etk direct din browser."
      },
      {
        icon: "🎯",
        title: "Ecran curat, fără derulare",
        desc: "Tabla de joc și editorul sunt mereu alăturate, fără panouri care distrag atenția."
      }
    ],
    schoolsHeading: "Model sigur de roluri pentru școli",
    schoolsSub:
      "Fără înregistrare publică necontrolată — accesul este administrat direct de școală.",
    roles: [
      {
        icon: "🛡️",
        title: "Administrator",
        desc: "Gestionează platforma școlii și creează conturile profesorilor."
      },
      {
        icon: "🏫",
        title: "Profesor",
        desc: "Creează clase, emite conturi pentru elevi și urmărește misiunile rezolvate."
      },
      {
        icon: "🎓",
        title: "Elev",
        desc: "Se autentifică, alege o lume (Furnica, Cangurul, Pinguinul) și rezolvă provocări."
      }
    ],
    bottomTitle: "Gata pentru ora de algoritmică?",
    bottomSub: "Autentifică-te cu contul școlar și deschide Eduka+ Web 2.0 direct în browser.",
    footerNote: "Eduka+ Web 2.0 • Next.js 15 • Monaco Editor • Phaser 3"
  },
  en: {
    navWorlds: "Worlds",
    navFeatures: "Features",
    navSchools: "For Schools",
    navLogin: "Sign In",
    navOpenStudio: "Open Studio",
    badge: "Visual Algorithms 2.0 • RU / RO / EN",
    heroTitle1: "Learn algorithms by",
    heroTitleAccent: "commanding living worlds",
    heroSubtitle:
      "A modern web studio inspired by Eduka+: write clear structured algorithms in your language, step backward and forward in time, and guide the Ant, Kangaroo, and Penguin through quests and classic exercises.",
    ctaPrimary: "Sign In to Platform",
    ctaStudio: "Open Applications",
    ctaSecondary: "Explore Worlds",
    stat1Val: "3 Worlds",
    stat1Lbl: "Furnica • Cangurul • Pinguinul",
    stat2Val: "70+ Tasks",
    stat2Lbl: "Campaign 2.0 & Classics",
    stat3Val: "RU / RO / EN",
    stat3Lbl: "1-Click Code Translation",
    stat4Val: "100% Web",
    stat4Lbl: "Zero Desktop Install",
    previewTitle: "Furnica • Mission 4: Spider Sentinel Patrol",
    previewStep: "Live Phaser 3 2D Engine + Code Editor",
    worldsHeading: "Three standalone algorithmic worlds",
    worldsSub:
      "Each hero launches in a focused workspace with its own mechanics, missions, and saved progress.",
    worlds: [
      {
        id: "ant",
        name: "Furnica (Ant)",
        ext: ".ant",
        tag: "2D Sprites • Quests & Strategy",
        desc: "Guide the worker ant across the grid: bypass mossy stone walls, build bridges over water, trigger pressure plates, unlock doors, and time past the spider sentinel.",
        bullets: ["Custom top-down 2D sprites", "Wall, water, and enemy sensors", "Carry & place letter crates"],
        accent: "amber"
      },
      {
        id: "kng",
        name: "Cangurul (Kangaroo)",
        ext: ".kng",
        tag: "Vector Drawing • Grid Nodes & Loops",
        desc: "Draw geometric figures and paths across grid intersections, light up beacons, and master nested loops with ghost target guides.",
        bullets: ["Crisp node-to-node drawing", "Ghost target overlay", "Classic .kng exercises"],
        accent: "emerald"
      },
      {
        id: "tux",
        name: "Pinguinul (Penguin)",
        ext: ".tux",
        tag: "Memory Stack • Ice Logic",
        desc: "Navigate thin ice mazes and use Remember/Restore memory stacks to backtrack cleanly to saved checkpoints.",
        bullets: ["Coordinate memory stack", "Thin ice & logic puzzles", "Classic .tux macro support"],
        accent: "sky"
      }
    ],
    featuresHeading: "Built for focused classroom learning",
    featuresSub:
      "Designed so students immediately connect every line of code to visible action on the board.",
    features: [
      {
        icon: "⏪",
        title: "Time-Travel Step Debugger",
        desc: "Pause execution and step forward or backward through every move so logic bugs are easy to spot."
      },
      {
        icon: "🌐",
        title: "Instant RU / RO / EN Switching",
        desc: "Switch languages in one click — both the UI and the student's algorithm keywords translate cleanly."
      },
      {
        icon: "💻",
        title: "Monaco Code Editor",
        desc: "Real syntax highlighting, line numbers, and one-click command chips tailored for learners."
      },
      {
        icon: "⭐",
        title: "Star Ratings & Progress",
        desc: "Earn 1–3 stars for concise algorithms with progress tracked independently per world."
      },
      {
        icon: "📂",
        title: "Classic Eduka+ File Support",
        desc: "Import and export .ant, .kng, .tux, and .etk lesson files right in the browser."
      },
      {
        icon: "🎯",
        title: "Zero-Scroll Studio Layout",
        desc: "Code editor and Phaser 3 board sit side-by-side with zero clutter or distractions."
      }
    ],
    schoolsHeading: "Safe role-based school management",
    schoolsSub:
      "No unmoderated public sign-ups — schools stay in full control of classes and accounts.",
    roles: [
      {
        icon: "🛡️",
        title: "Administrator",
        desc: "Manages the school workspace and provisions teacher accounts."
      },
      {
        icon: "🏫",
        title: "Teacher",
        desc: "Creates classes, issues student logins, and monitors star progress."
      },
      {
        icon: "🎓",
        title: "Student",
        desc: "Signs in, picks Furnica, Cangurul, or Pinguinul, and solves missions."
      }
    ],
    bottomTitle: "Ready to start your algorithms class?",
    bottomSub: "Sign in with your school account and launch Eduka+ Web 2.0 directly in the browser.",
    footerNote: "Eduka+ Web 2.0 • Next.js 15 • Monaco Editor • Phaser 3"
  }
};

const PREVIEW_CODE: Record<InterpreterId, Record<LanguageId, string[]>> = {
  ant: {
    ru: [
      "Начало",
      "  Пока Не Край Делай",
      "    Если Впереди Враг Тогда",
      "      Ждать",
      "    Иначе",
      "      Вправо",
      "    Конец Если",
      "  Конец Пока",
      "Конец"
    ],
    ro: [
      "Inceput",
      "  Cat Nu EMargine Executa",
      "    Daca Inamic In Fata Atunci",
      "      Asteapta",
      "    Altfel",
      "      Dreapta",
      "    Sfarsit Daca",
      "  Sfarsit Cat",
      "Sfarsit"
    ],
    en: [
      "Begin",
      "  While Not IsBorder Do",
      "    If IsEnemyAhead Then",
      "      Wait",
      "    Else",
      "      Right",
      "    End If",
      "  End While",
      "End"
    ]
  },
  kng: {
    ru: [
      "Начало",
      "  Пока Не Край Делай",
      "    Если Впереди Ловушка Тогда",
      "      Прыжок",
      "    Иначе",
      "      Шаг",
      "    Конец Если",
      "  Конец Пока",
      "Конец"
    ],
    ro: [
      "Inceput",
      "  Cat Nu EMargine Executa",
      "    Daca Capcana In Fata Atunci",
      "      Salt",
      "    Altfel",
      "      Pas",
      "    Sfarsit Daca",
      "  Sfarsit Cat",
      "Sfarsit"
    ],
    en: [
      "Begin",
      "  While Not IsBorder Do",
      "    If IsHazard Then",
      "      Jump",
      "    Else",
      "      Step",
      "    End If",
      "  End While",
      "End"
    ]
  },
  tux: {
    ru: [
      "Начало",
      "  Запомнить `Base'",
      "  Повтори `3' Раз",
      "    Шаг",
      "  Конец Повтори",
      "  Поднять",
      "  Возврат `Base'",
      "  Бросить",
      "Конец"
    ],
    ro: [
      "Inceput",
      "  Memorare `Base'",
      "  Repeta `3' Ori",
      "    Pas",
      "  Sfarsit Repeta",
      "  Ridica",
      "  Intoarcere `Base'",
      "  Lasa",
      "Sfarsit"
    ],
    en: [
      "Begin",
      "  Memorize `Base'",
      "  Repeat `3' Times",
      "    Step",
      "  End Repeat",
      "  Pick",
      "  Restore `Base'",
      "  Drop",
      "End"
    ]
  }
};

// Interactive mini-scene animation frames for each mini-game (6 cols x 4 rows)
const ANT_FRAMES = [
  { heroX: 0, heroY: 1, enemyY: 1, activeLine: 2 },
  { heroX: 1, heroY: 1, enemyY: 2, activeLine: 5 },
  { heroX: 2, heroY: 1, enemyY: 2, activeLine: 3 },
  { heroX: 3, heroY: 1, enemyY: 3, activeLine: 5 },
  { heroX: 4, heroY: 1, enemyY: 2, activeLine: 5 },
  { heroX: 5, heroY: 1, enemyY: 1, activeLine: 8 }
];

const KNG_FRAMES = [
  { heroX: 0, heroY: 1, enemyY: 3, trail: 0, activeLine: 1 },
  { heroX: 1, heroY: 1, enemyY: 2, trail: 1, activeLine: 5 },
  { heroX: 3, heroY: 1, enemyY: 3, trail: 3, activeLine: 3 },
  { heroX: 4, heroY: 1, enemyY: 2, trail: 4, activeLine: 5 },
  { heroX: 5, heroY: 1, enemyY: 3, trail: 5, activeLine: 8 },
  { heroX: 5, heroY: 1, enemyY: 2, trail: 5, activeLine: 8 }
];

const TUX_FRAMES = [
  { heroX: 0, heroY: 1, droneX: 4, cracked: 0, hasCrate: false, activeLine: 1 },
  { heroX: 1, heroY: 1, droneX: 3, cracked: 0, hasCrate: false, activeLine: 3 },
  { heroX: 2, heroY: 1, droneX: 4, cracked: 1, hasCrate: false, activeLine: 3 },
  { heroX: 3, heroY: 1, droneX: 3, cracked: 2, hasCrate: true, activeLine: 5 },
  { heroX: 0, heroY: 1, droneX: 4, cracked: 2, hasCrate: true, activeLine: 6 },
  { heroX: 0, heroY: 1, droneX: 3, cracked: 2, hasCrate: false, activeLine: 7 }
];

const WORLD_SPRITE_STRIPS: Record<InterpreterId, { src: string; alt: string }[]> = {
  ant: [
    { src: "/assets/sprites/ant-wall.png", alt: "Wall" },
    { src: "/assets/sprites/ant-water.png", alt: "Water" },
    { src: "/assets/sprites/ant-bridge.png", alt: "Bridge" },
    { src: "/assets/sprites/ant-plate.png", alt: "Plate" },
    { src: "/assets/sprites/ant-door-closed.png", alt: "Door" },
    { src: "/assets/sprites/ant-spider.png", alt: "Spider" },
    { src: "/assets/sprites/ant-scorpion.png", alt: "Scorpion" },
    { src: "/assets/sprites/ant-goal.png", alt: "Goal" }
  ],
  kng: [
    { src: "/assets/sprites/kng-hero.png", alt: "Kangaroo" },
    { src: "/assets/sprites/kng-spike.png", alt: "Spikes" },
    { src: "/assets/sprites/kng-core.png", alt: "Reactor" },
    { src: "/assets/sprites/kng-eraser.png", alt: "Eraser Virus" }
  ],
  tux: [
    { src: "/assets/sprites/tux-ice.png", alt: "Thin Ice" },
    { src: "/assets/sprites/tux-wall.png", alt: "Glacier" },
    { src: "/assets/sprites/tux-gate.png", alt: "Ice Gate" },
    { src: "/assets/sprites/tux-crate.png", alt: "Crate" },
    { src: "/assets/sprites/tux-drone.png", alt: "Ice Drone" }
  ]
};

export default function LandingPage({
  lang,
  onChangeLang,
  onOpenLogin,
  isAuthenticated = false
}: LandingPageProps) {
  const t = LANDING_COPY[lang] || LANDING_COPY.ru;
  const [previewApp, setPreviewApp] = useState<InterpreterId>("ant");
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % 6);
    }, 1150);
    return () => clearInterval(id);
  }, []);

  const codeLines = PREVIEW_CODE[previewApp][lang] || PREVIEW_CODE[previewApp].ru;
  const antFrame = ANT_FRAMES[frameIdx % ANT_FRAMES.length];
  const kngFrame = KNG_FRAMES[frameIdx % KNG_FRAMES.length];
  const tuxFrame = TUX_FRAMES[frameIdx % TUX_FRAMES.length];
  const activeLine =
    previewApp === "ant" ? antFrame.activeLine : previewApp === "kng" ? kngFrame.activeLine : tuxFrame.activeLine;

  const accentClasses: Record<string, { border: string; badge: string; glow: string }> = {
    amber: {
      border: "border-amber-500/30 hover:border-amber-400/70",
      badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      glow: "from-amber-500/15 via-transparent to-transparent"
    },
    emerald: {
      border: "border-emerald-500/30 hover:border-emerald-400/70",
      badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      glow: "from-emerald-500/15 via-transparent to-transparent"
    },
    sky: {
      border: "border-sky-500/30 hover:border-sky-400/70",
      badge: "bg-sky-500/15 text-sky-300 border-sky-500/30",
      glow: "from-sky-500/15 via-transparent to-transparent"
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 selection:bg-sky-500/30 selection:text-white">
      {/* Ambient top radial glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.16)_0%,_rgba(99,102,241,0.08)_38%,_transparent_75%)]" />

      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0b101d]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
          <a href="#" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 font-black text-lg text-white shadow-lg shadow-sky-500/25 transition group-hover:scale-105">
              E+
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-base tracking-tight text-white">Eduka+ Web 2.0</div>
              <div className="text-[11px] text-slate-400">Visual Algorithm Studio</div>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-300">
            <a href="#worlds" className="hover:text-white transition">
              {t.navWorlds}
            </a>
            <a href="#features" className="hover:text-white transition">
              {t.navFeatures}
            </a>
            <a href="#schools" className="hover:text-white transition">
              {t.navSchools}
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-xl border border-slate-800 bg-[#0e1422] p-1 gap-0.5">
              {(["ru", "ro", "en"] as LanguageId[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => onChangeLang(l)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                    lang === l ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenLogin}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-lg shadow-sky-500/25 hover:brightness-110 transition cursor-pointer"
            >
              {isAuthenticated ? t.navOpenStudio : t.navLogin}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-5 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Hero Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-bold text-sky-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {t.badge}
              </div>

              <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-[1.1]">
                {t.heroTitle1}{" "}
                <span className="bg-gradient-to-r from-amber-300 via-sky-300 to-emerald-300 bg-clip-text text-transparent">
                  {t.heroTitleAccent}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                {t.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-500 px-6 py-3.5 text-sm sm:text-base font-extrabold text-white shadow-xl shadow-sky-500/25 hover:brightness-110 transition cursor-pointer"
                >
                  <span>{isAuthenticated ? t.ctaStudio : t.ctaPrimary}</span>
                  <span>→</span>
                </button>

                <a
                  href="#worlds"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-900/80 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-200 hover:border-slate-500 hover:text-white transition"
                >
                  {t.ctaSecondary}
                </a>
              </div>

              {/* Compact Stats Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800/80">
                {[
                  { v: t.stat1Val, l: t.stat1Lbl },
                  { v: t.stat2Val, l: t.stat2Lbl },
                  { v: t.stat3Val, l: t.stat3Lbl },
                  { v: t.stat4Val, l: t.stat4Lbl }
                ].map((s, i) => (
                  <div key={i} className="rounded-xl bg-[#0f1626]/70 border border-slate-800/80 px-3 py-2.5">
                    <div className="text-sm font-extrabold text-white">{s.v}</div>
                    <div className="text-[11px] text-slate-400 leading-snug mt-0.5">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Right: Interactive 3-Mini-Game Live Showcase Card */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-slate-800 bg-[#101727]/95 p-4 sm:p-5 shadow-2xl shadow-black/60">
                {/* Window Chrome + Interactive Mini-Game Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 mb-4 border-b border-slate-800/90">
                  <div className="flex items-center gap-1.5 bg-[#090d16] p-1 rounded-xl border border-slate-800">
                    {(
                      [
                        { id: "ant", name: "Furnica", img: "/assets/sprites/ant-hero.png", activeCls: "bg-amber-500/20 text-amber-200 border-amber-500/40" },
                        { id: "kng", name: "Cangurul", img: "/assets/sprites/kng-hero.png", activeCls: "bg-emerald-500/20 text-emerald-200 border-emerald-500/40" },
                        { id: "tux", name: "Pinguinul", img: "/assets/sprites/tux-hero.png", activeCls: "bg-sky-500/20 text-sky-200 border-sky-500/40" }
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setPreviewApp(tab.id);
                          setFrameIdx(0);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                          previewApp === tab.id
                            ? tab.activeCls
                            : "border-transparent text-slate-400 hover:text-white"
                        }`}
                      >
                        <img src={tab.img} alt={tab.name} className="w-4 h-4 object-contain" />
                        <span>{tab.name}</span>
                      </button>
                    ))}
                  </div>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-300">
                    LIVE PREVIEW
                  </span>
                </div>

                {/* Animated 6x4 Mini Phaser-Style Grid using real 2D Sprites for each Mini-Game */}
                <div
                  className={`rounded-2xl border-2 p-2.5 mb-4 transition-colors duration-300 ${
                    previewApp === "ant"
                      ? "border-amber-500/40 bg-[#121622]"
                      : previewApp === "kng"
                        ? "border-emerald-500/40 bg-[#09191c]"
                        : "border-sky-500/40 bg-[#081526]"
                  }`}
                >
                  <div className="grid grid-cols-6 gap-1">
                    {Array.from({ length: 24 }).map((_, idx) => {
                      const col = idx % 6;
                      const row = Math.floor(idx / 6);

                      if (previewApp === "ant") {
                        const isWall = (col === 3 && row === 0) || (col === 1 && row === 3);
                        const isWater = col === 2 && row === 3;
                        const isBridge = col === 2 && row === 2;
                        const isPlate = col === 1 && row === 0;
                        const isCrate = col === 4 && row === 3;
                        const isGoal = col === 5 && row === 1;
                        const isAnt = col === antFrame.heroX && row === antFrame.heroY;
                        const isSpider = col === 3 && row === antFrame.enemyY;

                        return (
                          <div
                            key={idx}
                            className={`relative aspect-square rounded-lg border flex items-center justify-center overflow-hidden transition-colors duration-300 ${
                              isGoal ? "border-emerald-400/70 bg-emerald-500/15" : "border-slate-700/40 bg-[#0d121d]"
                            }`}
                          >
                            {isWall && <img src="/assets/sprites/ant-wall.png" alt="Wall" className="h-[88%] w-[88%] object-contain" />}
                            {isWater && <img src="/assets/sprites/ant-water.png" alt="Water" className="h-[88%] w-[88%] object-contain" />}
                            {isBridge && <img src="/assets/sprites/ant-bridge.png" alt="Bridge" className="h-[92%] w-[92%] object-contain" />}
                            {isPlate && <img src="/assets/sprites/ant-plate.png" alt="Plate" className="h-[84%] w-[84%] object-contain" />}
                            {isCrate && (
                              <div className="relative flex h-full w-full items-center justify-center">
                                <img src="/assets/sprites/ant-crate.png" alt="Crate" className="h-[84%] w-[84%] object-contain" />
                                <span className="absolute font-mono text-xs sm:text-sm font-black text-amber-50 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">A</span>
                              </div>
                            )}
                            {isGoal && <img src="/assets/sprites/ant-goal.png" alt="Goal" className="h-[88%] w-[88%] object-contain" />}
                            {isSpider && <img src="/assets/sprites/ant-spider.png" alt="Spider" className="relative z-10 h-[86%] w-[86%] object-contain rotate-90" />}
                            {isAnt && (
                              <div className="relative z-20 flex h-full w-full items-center justify-center">
                                <span className="absolute h-8 w-8 rounded-full bg-amber-400/20 blur-sm" />
                                <img src="/assets/sprites/ant-hero.png" alt="Ant" className="relative h-[88%] w-[88%] object-contain" />
                              </div>
                            )}
                          </div>
                        );
                      }

                      if (previewApp === "kng") {
                        const isSpike = col === 2 && row === 1;
                        const isCore = col === 2 && row === 3;
                        const isBeacon = row === 1 && (col === 0 || col === 3 || col === 5);
                        const isBeaconLit = isBeacon && col <= kngFrame.trail;
                        const isTrail = row === 1 && col <= kngFrame.trail && !isSpike;
                        const isHero = col === kngFrame.heroX && row === kngFrame.heroY;
                        const isEraser = col === 4 && row === kngFrame.enemyY;

                        return (
                          <div
                            key={idx}
                            className={`relative aspect-square rounded-lg border flex items-center justify-center overflow-hidden transition-colors duration-300 ${
                              isTrail ? "border-emerald-500/45 bg-emerald-500/10" : "border-emerald-900/40 bg-[#071316]"
                            }`}
                          >
                            {isTrail && <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-emerald-400/70" />}
                            {isBeacon && (
                              <span
                                className={`relative z-10 h-3.5 w-3.5 rounded-full border-2 border-white shadow ${
                                  isBeaconLit ? "bg-emerald-400 shadow-emerald-400/60" : "bg-amber-400 shadow-amber-400/60"
                                }`}
                              />
                            )}
                            {isSpike && <img src="/assets/sprites/kng-spike.png" alt="Spikes" className="relative z-10 h-[84%] w-[84%] object-contain" />}
                            {isCore && <img src="/assets/sprites/kng-core.png" alt="Reactor" className="h-[88%] w-[88%] object-contain" />}
                            {isEraser && <img src="/assets/sprites/kng-eraser.png" alt="Eraser" className="relative z-10 h-[84%] w-[84%] object-contain -rotate-90" />}
                            {isHero && (
                              <div className="relative z-20 flex h-full w-full items-center justify-center">
                                <span className="absolute h-8 w-8 rounded-full bg-emerald-400/25 blur-sm" />
                                <img src="/assets/sprites/kng-hero.png" alt="Kangaroo" className="relative h-[88%] w-[88%] object-contain" />
                              </div>
                            )}
                          </div>
                        );
                      }

                      // Pinguinul (tux)
                      const isIce = row === 1 && (col === 1 || col === 2);
                      const isCracked = row === 1 && ((col === 1 && tuxFrame.cracked >= 1) || (col === 2 && tuxFrame.cracked >= 2));
                      const isWall = (col === 5 && row === 0) || (col === 5 && row === 2) || (col === 5 && row === 3);
                      const isGate = col === 5 && row === 1;
                      const isBase = col === 0 && row === 1;
                      const isCrateHere =
                        (!tuxFrame.hasCrate && col === 3 && row === 1 && frameIdx < 3) ||
                        (!tuxFrame.hasCrate && col === 0 && row === 1 && frameIdx === 5);
                      const isHero = col === tuxFrame.heroX && row === tuxFrame.heroY;
                      const isDrone = col === tuxFrame.droneX && row === 2;

                      return (
                        <div
                          key={idx}
                          className={`relative aspect-square rounded-lg border flex items-center justify-center overflow-hidden transition-colors duration-300 ${
                            isBase ? "border-purple-400/70 bg-purple-500/15" : "border-sky-900/40 bg-[#06101f]"
                          }`}
                        >
                          {isIce && (
                            <img
                              src={isCracked ? "/assets/sprites/ant-water.png" : "/assets/sprites/tux-ice.png"}
                              alt="Ice"
                              className="h-[88%] w-[88%] object-contain"
                            />
                          )}
                          {isWall && <img src="/assets/sprites/tux-wall.png" alt="Glacier" className="h-[88%] w-[88%] object-contain" />}
                          {isGate && <img src="/assets/sprites/tux-gate.png" alt="Ice Gate" className="h-[88%] w-[88%] object-contain" />}
                          {isCrateHere && (
                            <div className="relative z-10 flex h-full w-full items-center justify-center">
                              <img src="/assets/sprites/tux-crate.png" alt="Crate" className="h-[84%] w-[84%] object-contain" />
                              <span className="absolute font-mono text-xs sm:text-sm font-black text-sky-50 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">X</span>
                            </div>
                          )}
                          {isDrone && <img src="/assets/sprites/tux-drone.png" alt="Drone" className="relative z-10 h-[86%] w-[86%] object-contain rotate-180" />}
                          {isHero && (
                            <div className="relative z-20 flex h-full w-full items-center justify-center">
                              <span className="absolute h-8 w-8 rounded-full bg-sky-400/25 blur-sm" />
                              <img src="/assets/sprites/tux-hero.png" alt="Penguin" className="relative h-[88%] w-[88%] object-contain" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Synchronized Mini Code Strip */}
                <div className="rounded-2xl border border-slate-800 bg-[#090d16] p-3 font-mono text-xs leading-relaxed">
                  {codeLines.map((line, i) => {
                    const active = i === activeLine;
                    return (
                      <div
                        key={i}
                        className={`flex items-center gap-3 rounded-md px-2 py-0.5 transition-colors duration-200 ${
                          active ? "bg-sky-500/20 text-sky-200 font-bold" : "text-slate-400"
                        }`}
                      >
                        <span className="w-4 text-right text-[10px] text-slate-600 select-none">{i + 1}</span>
                        <span className="whitespace-pre">{line}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{t.previewStep}</span>
                  <span className="text-emerald-400 font-bold">⭐⭐⭐ Optimal</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Worlds Section */}
        <section id="worlds" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-16 border-t border-slate-800/70">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{t.worldsHeading}</h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-400">{t.worldsSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.worlds.map((w) => {
              const ac = accentClasses[w.accent] || accentClasses.sky;
              return (
                <div
                  key={w.id}
                  className={`relative overflow-hidden rounded-3xl border bg-[#0f1626]/90 p-6 transition duration-200 ${ac.border}`}
                >
                  <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${ac.glow}`} />
                  <div className="relative z-10 flex flex-col h-full justify-between gap-5">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-700/80 bg-[#0b101d] p-2">
                          {w.id === "ant" ? (
                            <img
                              src="/assets/sprites/ant-hero.png"
                              alt="Furnica"
                              className="h-full w-full object-contain"
                            />
                          ) : w.id === "kng" ? (
                            <img
                              src="/assets/sprites/kng-hero.png"
                              alt="Cangurul"
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <img
                              src="/assets/sprites/tux-hero.png"
                              alt="Pinguinul"
                              className="h-full w-full object-contain"
                            />
                          )}
                        </div>
                        <span className={`rounded-full border px-2.5 py-1 font-mono text-xs font-bold ${ac.badge}`}>
                          {w.ext}
                        </span>
                      </div>

                      <h3 className="text-xl font-extrabold text-white">{w.name}</h3>
                      <div className="mt-1 text-xs font-semibold text-slate-400">{w.tag}</div>
                      <p className="mt-3 text-sm text-slate-300 leading-relaxed">{w.desc}</p>

                      {/* Mini 2D Sprite Strip for each World */}
                      <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-800/80 bg-[#090d16]/75 p-2">
                        {(WORLD_SPRITE_STRIPS[w.id as InterpreterId] || []).map((sp) => (
                          <div
                            key={sp.src}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#101727] p-1"
                            title={sp.alt}
                          >
                            <img src={sp.src} alt={sp.alt} className="h-full w-full object-contain" />
                          </div>
                        ))}
                      </div>
                    </div>

                    <ul className="space-y-2 pt-4 border-t border-slate-800/80">
                      {w.bullets.map((b, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-slate-300">
                          <span className="text-emerald-400 font-bold">✓</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-16 border-t border-slate-800/70">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{t.featuresHeading}</h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-400">{t.featuresSub}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {t.features.map((f, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-800 bg-[#0f1626]/80 p-5 hover:border-slate-700 transition"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/90 text-xl">
                  {f.icon}
                </div>
                <h3 className="text-base font-bold text-white">{f.title}</h3>
                <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* For Schools / Roles Section */}
        <section id="schools" className="scroll-mt-20 mx-auto max-w-6xl px-5 py-16 border-t border-slate-800/70">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{t.schoolsHeading}</h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-400">{t.schoolsSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {t.roles.map((r, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-800 bg-gradient-to-b from-[#131c31]/90 to-[#0d1322]/90 p-6"
              >
                <div className="text-2xl mb-3">{r.icon}</div>
                <h3 className="text-lg font-extrabold text-white">{r.title}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="mx-auto max-w-6xl px-5 py-12 pb-20">
          <div className="rounded-3xl border border-sky-500/30 bg-gradient-to-r from-[#13203d] via-[#121b33] to-[#10242c] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">{t.bottomTitle}</h2>
              <p className="mt-2 text-sm sm:text-base text-slate-300">{t.bottomSub}</p>
            </div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="shrink-0 rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-7 py-3.5 text-sm sm:text-base font-extrabold text-white shadow-xl shadow-sky-500/25 hover:brightness-110 transition cursor-pointer"
            >
              {isAuthenticated ? t.ctaStudio : t.ctaPrimary} →
            </button>
          </div>
        </section>
      </main>

      {/* Rich 4-Column Product Footer */}
      <footer className="border-t border-slate-800/80 bg-[#070b13] pt-12 pb-7">
        <div className="mx-auto max-w-6xl px-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800/80">
            {/* Col 1: Brand */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 font-black text-base text-white shadow-md shadow-sky-500/20">
                  E+
                </div>
                <div className="leading-tight">
                  <div className="font-extrabold text-sm text-white">Eduka+ Web 2.0</div>
                  <div className="text-[11px] text-slate-400">Visual Algorithm Studio</div>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {lang === "ro"
                  ? "Platformă educațională interactivă pentru studiul algoritmicii în școli — direct în browser, fără instalare."
                  : lang === "en"
                    ? "Interactive educational studio for learning algorithms in classrooms — 100% browser-based, zero install."
                    : "Интерактивная образовательная платформа для изучения алгоритмизации в школах — прямо в браузере, без установки."}
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10.5px] font-bold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>{t.stat4Val} • {t.stat4Lbl}</span>
              </div>
            </div>

            {/* Col 2: Worlds */}
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-3">
                {t.navWorlds}
              </div>
              <ul className="space-y-2.5 text-xs">
                {(
                  [
                    { id: "ant", name: "Furnica", ext: ".ant", img: "/assets/sprites/ant-hero.png" },
                    { id: "kng", name: "Cangurul", ext: ".kng", img: "/assets/sprites/kng-hero.png" },
                    { id: "tux", name: "Pinguinul", ext: ".tux", img: "/assets/sprites/tux-hero.png" }
                  ] as const
                ).map((item) => (
                  <li key={item.id}>
                    <a
                      href="#"
                      onClick={() => {
                        setPreviewApp(item.id);
                        setFrameIdx(0);
                      }}
                      className="flex items-center justify-between gap-2 rounded-xl border border-transparent px-2 py-1.5 text-slate-300 hover:border-slate-800 hover:bg-slate-900/70 hover:text-white transition"
                    >
                      <span className="flex items-center gap-2 font-semibold">
                        <img src={item.img} alt={item.name} className="h-5 w-5 object-contain" />
                        <span>{item.name}</span>
                      </span>
                      <span className="font-mono text-[10.5px] text-slate-500">{item.ext}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Navigation */}
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-300 mb-3">
                {lang === "ro" ? "Platformă" : lang === "en" ? "Platform" : "Платформа"}
              </div>
              <ul className="space-y-2 text-xs text-slate-400">
                <li>
                  <a href="#worlds" className="hover:text-white transition">
                    {t.navWorlds}
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition">
                    {t.navFeatures}
                  </a>
                </li>
                <li>
                  <a href="#schools" className="hover:text-white transition">
                    {t.navSchools}
                  </a>
                </li>
                <li>
                  <a href="/student/login" className="text-emerald-400 hover:text-emerald-300 font-semibold transition">
                    {lang === "ro"
                      ? "🎓 Autentificare Elev"
                      : lang === "en"
                        ? "🎓 Student Portal"
                        : "🎓 Вход для ученика"}
                  </a>
                </li>
                <li>
                  <a href="/teacher" className="text-amber-300 hover:text-amber-200 font-semibold transition">
                    {lang === "ro"
                      ? "🏫 Cabinetul Profesorului"
                      : lang === "en"
                        ? "🏫 Teacher Portal"
                        : "🏫 Кабинет Учителя"}
                  </a>
                </li>
                <li>
                  <a href="/admin" className="text-indigo-300 hover:text-indigo-200 font-semibold transition">
                    {lang === "ro"
                      ? "🛡️ Panou Administrator"
                      : lang === "en"
                        ? "🛡️ Admin Panel"
                        : "🛡️ Админ-панель"}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="text-sky-400 hover:text-sky-300 font-semibold cursor-pointer transition"
                  >
                    {isAuthenticated ? t.navOpenStudio : t.navLogin} →
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 4: Formats & School Info */}
            <div className="space-y-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                {lang === "ro" ? "Formate și cod sursă" : lang === "en" ? "Formats & Source" : "Форматы и проект"}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[".ant", ".kng", ".tux", ".etk"].map((ext) => (
                  <span
                    key={ext}
                    className="rounded-lg border border-slate-800 bg-[#0e1422] px-2 py-0.5 font-mono text-[11px] font-bold text-slate-300"
                  >
                    {ext}
                  </span>
                ))}
              </div>
              <p className="text-[11.5px] text-slate-400 leading-relaxed">
                {lang === "ro"
                  ? "Compatibil cu fișierele clasice Eduka+ și organizat pe roluri școlare (Admin • Profesor • Elev)."
                  : lang === "en"
                    ? "Compatible with classic Eduka+ files with school role management (Admin • Teacher • Student)."
                    : "Совместимо с классическими файлами Eduka+ и школьной ролевой моделью (Админ • Учитель • Ученик)."}
              </p>
              <a
                href="https://github.com/Mefist89/visual-algoritm"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition"
              >
                <span>GitHub • visual-algoritm</span>
                <span className="text-slate-500">↗</span>
              </a>
            </div>
          </div>

          {/* Bottom Copyright & Quick Controls */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11.5px] text-slate-500">
            <div>© 2026 {t.footerNote}</div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {(["ru", "ro", "en"] as LanguageId[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => onChangeLang(l)}
                    className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold cursor-pointer transition ${
                      lang === l ? "bg-sky-600/30 text-sky-300" : "text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
              <a href="#" className="text-slate-400 hover:text-white font-semibold transition">
                ↑ {lang === "ro" ? "Sus" : lang === "en" ? "Top" : "Наверх"}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
