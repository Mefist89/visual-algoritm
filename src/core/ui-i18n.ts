import { LanguageId } from "./types";

export interface UiDictionary {
  // Common / Top Bar
  loadingApp: string;
  back: string;
  backToHubTitle: string;
  levelSelectAria: string;
  soundOnTitle: string;
  soundOffTitle: string;
  helpTitle: string;
  moreBtn: string;
  logout: string;
  logoutTitle: string;
  classPrefix: string;
  appsTab: string;
  adminPanel: string;
  teacherPanel: string;
  roleAdmin: string;
  roleTeacher: string;
  roleStudent: string;

  // More Menu
  gameModeHeader: string;
  modeQuest: string;
  modeClassic: string;
  modeExercises: string;
  modeSandbox: string;
  leaderboardMenu: string;
  loadFile: string;
  saveCode: string;

  // Mission Card & Sandbox
  sandboxTitle: string;
  goalThreeStarsTitle: string;
  hintBtn: string;
  classicTip: string;
  brushLetter: string;
  brushWall: string;
  brushReactor: string;
  brushPit: string;
  brushSpike: string;
  brushIce: string;
  brushPlate: string;
  brushDoor: string;
  brushSpider: string;
  brushScorpion: string;
  brushVirus: string;
  brushDrone: string;
  brushStart: string;
  brushGoal: string;
  brushClear: string;
  promptLetter: string;

  // Editor Tabs & Toolbar
  tabCommands: string;
  tabControl: string;
  tabConditions: string;
  checkCode: string;

  // Board & Playback Controls
  viewPlay: string;
  viewTarget: string;
  pocketLabel: string;
  memoryLabel: string;
  emptyLabel: string;
  runBtn: string;
  pauseBtn: string;
  resetTitle: string;
  stepBackTitle: string;
  stepFwdTitle: string;
  speedLabel: string;

  // Status Banner Messages
  statusReady: string;
  statusReadyPrompt: string;
  statusPaused: string;
  statusRunning: string;
  statusReset: string;
  statusSyntaxOk: string;
  statusLineError: (line: number, msg: string) => string;
  statusBreakpoint: (line: number) => string;
  statusLoadedFile: (name: string) => string;
  statusVictory: (stars: string, steps: number, lines: number) => string;
  statusNotSolved: string;
  statusDoneSteps: (steps: number) => string;
  loadingWorld: (name: string) => string;
  loadingWorldSub: string;
  loadErrorFallback: string;
  loadServerError: string;
  backToHubBtn: string;
  sandboxMapLabel: (name: string) => string;
  taskPrefix: string;

  // Modals
  leaderboardTitle: (name: string) => string;
  closeBtn: string;
  yourAccount: string;
  colPlayer: string;
  colLevel: string;
  colStars: string;
  colSteps: string;
  helpModalTitle: (icon: string, name: string) => string;
  helpAnt: string;
  helpKng: string;
  helpTux: string;

  // Hub & Login extras
  hubLoadingStats: string;
  hubMissions: string;
  hubClassics: string;
  loginSubHint: string;
  loginMissingFields: string;
  loginFailed: string;
  loginServerError: string;
  togglePasswordAria: string;

  // Studio Status Footer
  footerLines: (count: number) => string;
  footerHome: string;
  footerHelp: string;
  footerLeaderboard: string;
}

export const UI_I18N: Record<LanguageId, UiDictionary> = {
  ru: {
    loadingApp: "Загрузка Eduka+ Web 2.0...",
    back: "← Назад",
    backToHubTitle: "Вернуться к выбору приложений",
    levelSelectAria: "Выбор уровня",
    soundOnTitle: "Выключить звук",
    soundOffTitle: "Включить звук",
    helpTitle: "Справка",
    moreBtn: "⋯ Ещё",
    logout: "Выйти",
    logoutTitle: "Выйти из аккаунта",
    classPrefix: "Класс",
    appsTab: "🎮 Приложения (3)",
    adminPanel: "🛡️ Админ-панель",
    teacherPanel: "🏫 Классы и ученики",
    roleAdmin: "🛡️ Администратор",
    roleTeacher: "🏫 Учитель",
    roleStudent: "🎓 Ученик",

    gameModeHeader: "Режим игры",
    modeQuest: "🎮 Миссии",
    modeClassic: "📚 Классика",
    modeExercises: "🏆 Задачи",
    modeSandbox: "🛠️ Конструктор карт",
    leaderboardMenu: "🏆 Таблица рекордов",
    loadFile: "📂 Загрузить файл",
    saveCode: "💾 Скачать код",

    sandboxTitle: "🛠️ Конструктор (кликните по полю):",
    goalThreeStarsTitle: "Цель на 3 звезды",
    hintBtn: "💡 Подсказка",
    classicTip: "Изучите алгоритм или измените его, затем нажмите «▶ Запустить».",
    brushLetter: "🔤 Буква",
    brushWall: "🧱 Стена",
    brushReactor: "🧱 Реактор",
    brushPit: "🌊 Яма",
    brushSpike: "⚙️ Шипы",
    brushIce: "🧊 Лёд",
    brushPlate: "🟨 Плита",
    brushDoor: "🚪 Дверь",
    brushSpider: "🕷️ Паук",
    brushScorpion: "🦂 Скорпион",
    brushVirus: "👾 Вирус",
    brushDrone: "🤖 Дрон",
    brushStart: "📍 Старт",
    brushGoal: "🏁 Финиш",
    brushClear: "🧹 Стереть",
    promptLetter: "Введите букву (A-Z):",

    tabCommands: "Команды",
    tabControl: "Циклы / Если",
    tabConditions: "Условия",
    checkCode: "✓ Проверить код",

    viewPlay: "Игровое поле",
    viewTarget: "Целевое поле",
    pocketLabel: "🎒 Карман:",
    memoryLabel: "🧠 Память:",
    emptyLabel: "пусто",
    runBtn: "▶ Запустить",
    pauseBtn: "⏸ Пауза",
    resetTitle: "Сбросить поле",
    stepBackTitle: "Шаг назад",
    stepFwdTitle: "Шаг вперёд",
    speedLabel: "Скорость:",

    statusReady: "Готово к запуску.",
    statusReadyPrompt: "Готово к запуску. Нажмите «▶ Запустить».",
    statusPaused: "⏸ Пауза.",
    statusRunning: "▶ Выполняется алгоритм...",
    statusReset: "Поле сброшено. Готово к запуску.",
    statusSyntaxOk: "✓ Синтаксис верный! Можно запускать.",
    statusLineError: (line, msg) => `Строка ${line}: ${msg}`,
    statusBreakpoint: (line) => `🔴 Пауза на точке останова (строка ${line})`,
    statusLoadedFile: (name) => `Загружен файл: ${name}`,
    statusVictory: (stars, steps, lines) => `🎉 Победа! ${stars} — выполнено за ${steps} шагов (${lines} строк).`,
    statusNotSolved: "Алгоритм завершён, но цель миссии ещё не достигнута.",
    statusDoneSteps: (steps) => `✓ Алгоритм выполнен за ${steps} шагов.`,
    loadingWorld: (name) => `Загрузка ${name}...`,
    loadingWorldSub: "Подготовка миссий и игрового поля...",
    loadErrorFallback: "Ошибка загрузки данных приложения.",
    loadServerError: "Не удалось загрузить данные мини-приложения с сервера.",
    backToHubBtn: "← Вернуться к выбору приложений",
    sandboxMapLabel: (name) => `🛠️ Своя карта (${name})`,
    taskPrefix: "🏆 Задача",

    leaderboardTitle: (name) => `🏆 Таблица рекордов • ${name}`,
    closeBtn: "✕ Закрыть",
    yourAccount: "Ваша учётная запись:",
    colPlayer: "Игрок",
    colLevel: "Уровень",
    colStars: "Звёзды",
    colSteps: "Шаги",
    helpModalTitle: (icon, name) => `📖 Справка • ${icon} ${name}`,
    helpAnt:
      "Furnica (Муравей): команды Stanga, Dreapta, Sus, Jos, Asteapta (блок Inceput ... Sfarsit). Толкайте буквы в ямы для постройки моста и на золотые плиты-ключи для открытия дверей.",
    helpKng:
      "Cangurul (Кенгурёнок): команды Pas, Salt, Rotire, Asteapta. Перепрыгивайте шипы через «Daca Capcana In Fata Atunci Salt» и захватывайте Вирусов-Ластиков замкнутым контуром.",
    helpTux:
      "Pinguinul (Пингвин Tux): команды Pas, Rotire, Ridica, Lasa, Schimb, Memorare, Intoarcere (телепорт), Uitare. Тонкий лёд ломается после прохода — используйте стек памяти для возвращения на базу.",

    hubLoadingStats: "Загрузка данных пакета...",
    hubMissions: "миссий",
    hubClassics: "классических",
    loginSubHint: "Введите учётные данные, выданные администратором или учителем",
    loginMissingFields: "Введите логин и пароль.",
    loginFailed: "Ошибка авторизации.",
    loginServerError: "Не удалось подключиться к серверу.",
    togglePasswordAria: "Показать или скрыть пароль",

    footerLines: (count) => `${count} строк кода`,
    footerHome: "Главная",
    footerHelp: "Справка",
    footerLeaderboard: "Рекорды"
  },

  ro: {
    loadingApp: "Se încarcă Eduka+ Web 2.0...",
    back: "← Înapoi",
    backToHubTitle: "Înapoi la alegerea aplicațiilor",
    levelSelectAria: "Selectare nivel",
    soundOnTitle: "Dezactivează sunetul",
    soundOffTitle: "Activează sunetul",
    helpTitle: "Ajutor",
    moreBtn: "⋯ Mai mult",
    logout: "Ieșire",
    logoutTitle: "Deconectare din cont",
    classPrefix: "Clasa",
    appsTab: "🎮 Aplicații (3)",
    adminPanel: "🛡️ Panou Admin",
    teacherPanel: "🏫 Clase și elevi",
    roleAdmin: "🛡️ Administrator",
    roleTeacher: "🏫 Profesor",
    roleStudent: "🎓 Elev",

    gameModeHeader: "Mod de joc",
    modeQuest: "🎮 Misiuni",
    modeClassic: "📚 Clasic",
    modeExercises: "🏆 Exerciții",
    modeSandbox: "🛠️ Constructor hărți",
    leaderboardMenu: "🏆 Clasament",
    loadFile: "📂 Încarcă fișier",
    saveCode: "💾 Descarcă codul",

    sandboxTitle: "🛠️ Constructor (clic pe tablă):",
    goalThreeStarsTitle: "Țintă pentru 3 stele",
    hintBtn: "💡 Indiciu",
    classicTip: "Studiază algoritmul sau modifică-l, apoi apasă «▶ Rulează».",
    brushLetter: "🔤 Literă",
    brushWall: "🧱 Zid",
    brushReactor: "🧱 Reactor",
    brushPit: "🌊 Apă",
    brushSpike: "⚙️ Țepi",
    brushIce: "🧊 Gheață",
    brushPlate: "🟨 Placă",
    brushDoor: "🚪 Poartă",
    brushSpider: "🕷️ Păianjen",
    brushScorpion: "🦂 Scorpion",
    brushVirus: "👾 Virus",
    brushDrone: "🤖 Dronă",
    brushStart: "📍 Start",
    brushGoal: "🏁 Țintă",
    brushClear: "🧹 Șterge",
    promptLetter: "Introduceți o literă (A-Z):",

    tabCommands: "Comenzi",
    tabControl: "Cicluri / Dacă",
    tabConditions: "Condiții",
    checkCode: "✓ Verifică codul",

    viewPlay: "Tabla de joc",
    viewTarget: "Tabla țintă",
    pocketLabel: "🎒 Buzunar:",
    memoryLabel: "🧠 Memorie:",
    emptyLabel: "gol",
    runBtn: "▶ Rulează",
    pauseBtn: "⏸ Pauză",
    resetTitle: "Resetează tabla",
    stepBackTitle: "Pas înapoi",
    stepFwdTitle: "Pas înainte",
    speedLabel: "Viteză:",

    statusReady: "Gata de rulare.",
    statusReadyPrompt: "Gata de rulare. Apasă «▶ Rulează».",
    statusPaused: "⏸ Pauză.",
    statusRunning: "▶ Se execută algoritmul...",
    statusReset: "Tabla a fost resetată. Gata de rulare.",
    statusSyntaxOk: "✓ Sintaxă corectă! Poți rula algoritmul.",
    statusLineError: (line, msg) => `Linia ${line}: ${msg}`,
    statusBreakpoint: (line) => `🔴 Pauză la punctul de oprire (linia ${line})`,
    statusLoadedFile: (name) => `Fișier încărcat: ${name}`,
    statusVictory: (stars, steps, lines) => `🎉 Victorie! ${stars} — rezolvat în ${steps} pași (${lines} linii).`,
    statusNotSolved: "Algoritmul s-a terminat, dar obiectivul misiunii nu a fost atins încă.",
    statusDoneSteps: (steps) => `✓ Algoritm executat în ${steps} pași.`,
    loadingWorld: (name) => `Se încarcă ${name}...`,
    loadingWorldSub: "Se pregătesc misiunile și tabla de joc...",
    loadErrorFallback: "Eroare la încărcarea datelor aplicației.",
    loadServerError: "Nu s-au putut încărca datele aplicației de la server.",
    backToHubBtn: "← Înapoi la alegerea aplicațiilor",
    sandboxMapLabel: (name) => `🛠️ Harta mea (${name})`,
    taskPrefix: "🏆 Exercițiu",

    leaderboardTitle: (name) => `🏆 Clasament • ${name}`,
    closeBtn: "✕ Închide",
    yourAccount: "Contul tău:",
    colPlayer: "Jucător",
    colLevel: "Nivel",
    colStars: "Stele",
    colSteps: "Pași",
    helpModalTitle: (icon, name) => `📖 Ajutor • ${icon} ${name}`,
    helpAnt:
      "Furnica: comenzi Stanga, Dreapta, Sus, Jos, Asteapta. Împinge literele în gropile cu apă pentru a construi poduri și pe plăcile aurii pentru a deschide porțile.",
    helpKng:
      "Cangurul: comenzi Pas, Salt, Rotire, Asteapta. Sari peste țepi cu «Daca Capcana In Fata Atunci Salt» și capturează Virușii-Radieră într-un contur închis.",
    helpTux:
      "Pinguinul Tux: comenzi Pas, Rotire, Ridica, Lasa, Schimb, Memorare, Intoarcere (teleportare), Uitare. Gheața subțire se sparge după trecere — folosește stiva de memorie pentru a reveni la bază.",

    hubLoadingStats: "Se încarcă datele pachetului...",
    hubMissions: "misiuni",
    hubClassics: "clasice",
    loginSubHint: "Introduceți datele de acces oferite de administrator sau profesor",
    loginMissingFields: "Introduceți numele de utilizator și parola.",
    loginFailed: "Eroare de autentificare.",
    loginServerError: "Nu s-a putut conecta la server.",
    togglePasswordAria: "Afișează sau ascunde parola",

    footerLines: (count) => `${count} linii de cod`,
    footerHome: "Acasă",
    footerHelp: "Ajutor",
    footerLeaderboard: "Clasament"
  },

  en: {
    loadingApp: "Loading Eduka+ Web 2.0...",
    back: "← Back",
    backToHubTitle: "Back to app selector",
    levelSelectAria: "Select level",
    soundOnTitle: "Mute sound",
    soundOffTitle: "Unmute sound",
    helpTitle: "Help",
    moreBtn: "⋯ More",
    logout: "Sign Out",
    logoutTitle: "Sign out of account",
    classPrefix: "Class",
    appsTab: "🎮 Apps (3)",
    adminPanel: "🛡️ Admin Panel",
    teacherPanel: "🏫 Classes & Students",
    roleAdmin: "🛡️ Administrator",
    roleTeacher: "🏫 Teacher",
    roleStudent: "🎓 Student",

    gameModeHeader: "Game Mode",
    modeQuest: "🎮 Missions",
    modeClassic: "📚 Classics",
    modeExercises: "🏆 Exercises",
    modeSandbox: "🛠️ Map Builder",
    leaderboardMenu: "🏆 Leaderboard",
    loadFile: "📂 Load file",
    saveCode: "💾 Download code",

    sandboxTitle: "🛠️ Map Builder (click on board):",
    goalThreeStarsTitle: "Target for 3 stars",
    hintBtn: "💡 Hint",
    classicTip: "Explore or edit the algorithm, then click «▶ Run».",
    brushLetter: "🔤 Letter",
    brushWall: "🧱 Wall",
    brushReactor: "🧱 Reactor",
    brushPit: "🌊 Water",
    brushSpike: "⚙️ Spikes",
    brushIce: "🧊 Thin Ice",
    brushPlate: "🟨 Plate",
    brushDoor: "🚪 Door",
    brushSpider: "🕷️ Spider",
    brushScorpion: "🦂 Scorpion",
    brushVirus: "👾 Virus",
    brushDrone: "🤖 Drone",
    brushStart: "📍 Start",
    brushGoal: "🏁 Goal",
    brushClear: "🧹 Erase",
    promptLetter: "Enter a letter (A-Z):",

    tabCommands: "Commands",
    tabControl: "Loops / If",
    tabConditions: "Conditions",
    checkCode: "✓ Check Code",

    viewPlay: "Play Board",
    viewTarget: "Target Board",
    pocketLabel: "🎒 Pocket:",
    memoryLabel: "🧠 Memory:",
    emptyLabel: "empty",
    runBtn: "▶ Run",
    pauseBtn: "⏸ Pause",
    resetTitle: "Reset board",
    stepBackTitle: "Step backward",
    stepFwdTitle: "Step forward",
    speedLabel: "Speed:",

    statusReady: "Ready to run.",
    statusReadyPrompt: "Ready to run. Click «▶ Run».",
    statusPaused: "⏸ Paused.",
    statusRunning: "▶ Running algorithm...",
    statusReset: "Board reset. Ready to run.",
    statusSyntaxOk: "✓ Syntax is valid! Ready to run.",
    statusLineError: (line, msg) => `Line ${line}: ${msg}`,
    statusBreakpoint: (line) => `🔴 Paused at breakpoint (line ${line})`,
    statusLoadedFile: (name) => `Loaded file: ${name}`,
    statusVictory: (stars, steps, lines) => `🎉 Victory! ${stars} — solved in ${steps} steps (${lines} lines).`,
    statusNotSolved: "Algorithm finished, but the mission goal is not reached yet.",
    statusDoneSteps: (steps) => `✓ Algorithm completed in ${steps} steps.`,
    loadingWorld: (name) => `Loading ${name}...`,
    loadingWorldSub: "Preparing missions and game board...",
    loadErrorFallback: "Failed to load application data.",
    loadServerError: "Could not load mini-app data from server.",
    backToHubBtn: "← Back to app selector",
    sandboxMapLabel: (name) => `🛠️ Custom Map (${name})`,
    taskPrefix: "🏆 Exercise",

    leaderboardTitle: (name) => `🏆 Leaderboard • ${name}`,
    closeBtn: "✕ Close",
    yourAccount: "Your account:",
    colPlayer: "Player",
    colLevel: "Level",
    colStars: "Stars",
    colSteps: "Steps",
    helpModalTitle: (icon, name) => `📖 Help • ${icon} ${name}`,
    helpAnt:
      "Furnica (Ant): commands Stanga, Dreapta, Sus, Jos, Asteapta (block Inceput ... Sfarsit). Push letters into water pits to build bridges and onto golden pressure plates to unlock doors.",
    helpKng:
      "Cangurul (Kangaroo): commands Pas, Salt, Rotire, Asteapta. Leap over spikes with «Daca Capcana In Fata Atunci Salt» and trap Eraser Bugs inside a closed contour.",
    helpTux:
      "Pinguinul (Penguin Tux): commands Pas, Rotire, Ridica, Lasa, Schimb, Memorare, Intoarcere (teleport), Uitare. Thin ice breaks after crossing — use the memory stack to return safely.",

    hubLoadingStats: "Loading package data...",
    hubMissions: "missions",
    hubClassics: "classic",
    loginSubHint: "Enter the credentials provided by your administrator or teacher",
    loginMissingFields: "Please enter username and password.",
    loginFailed: "Authentication failed.",
    loginServerError: "Could not connect to server.",
    togglePasswordAria: "Show or hide password",

    footerLines: (count) => `${count} lines of code`,
    footerHome: "Home",
    footerHelp: "Help",
    footerLeaderboard: "Leaderboard"
  }
};
