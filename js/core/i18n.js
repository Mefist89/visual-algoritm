// Eduka+ Web 2.0 — Multilingual Dictionary & Bidirectional Code Translator (RU / RO / EN)
// Preserves 100% compatibility with canonical Eduka+ 1.6 (.ant, .kng, .tux) token streams
// and adds World 2.0 commands (Wait) and sensors (Obstacle Ahead, Hazard Ahead, Enemy Ahead, Enemy Near).

(function () {
  const LANGUAGES = {
    ru: {
      code: "ru",
      name: "Русский",
      flag: "🇷🇺",
      ui: {
        appTitle: "Eduka+ Web 2.0",
        appSubtitle: "Муравей • Кенгурёнок • Пингвин",
        modeQuest: "🎮 Кампания 2.0 (Враги и Препятствия)",
        modeClassic: "📚 Классика (59 примеров)",
        modeExercises: "🏆 Задачи и Тесты (.etk/.ett)",
        modeSandbox: "🛠️ Конструктор карт",
        interpreters: {
          ant: "🐜 Муравей",
          kng: "🦘 Кенгурёнок",
          tux: "🐧 Пингвин"
        },
        editorTitle: "Алгоритм",
        insertBasic: "Простые команды",
        insertCompound: "Циклы и Ветвления",
        insertConditions: "Условия и Сенсоры 2.0",
        btnCheckSyntax: "✓ Проверить",
        btnRun: "▶ Запуск",
        btnPause: "⏸ Пауза",
        btnStepBack: "⏪ Шаг назад",
        btnStepFwd: "⏩ Шаг вперёд",
        btnReset: "⏮ Сброс",
        speedLabel: "Скорость:",
        pocketLabel: "Карман Пингвина:",
        pocketEmpty: "пусто",
        memoriesLabel: "Стек памяти:",
        memoriesEmpty: "нет записей",
        tabPlayGrid: "Игровое поле",
        tabTargetGrid: "Целевое поле (Задача)",
        questGoalTitle: "Задание и Условия",
        consoleTitle: "Журнал выполнения и отладки",
        builderTitle: "Инструменты конструктора поля",
        importFile: "📂 Открыть (.ant/.kng/.tux/.etk)",
        exportFile: "💾 Скачать файл",
        exportHtml: "🌐 HTML-отчёт",
        helpBtn: "❓ Справка",
        soundOn: "🔊 Звук Вкл",
        soundOff: "🔇 Звук Выкл",
        statusReady: "Готов к запуску",
        statusRunning: "Выполняется...",
        statusPaused: "Пауза (Отладка)",
        statusSuccess: "🎉 Задание выполнено успешно!",
        statusFailed: "⚠️ Ошибка выполнения",
        stepCounter: "Шаг",
        lineLabel: "Строка",
        syntaxOk: "(0x00) Синтаксический контроль не выявил никаких ошибок."
      },
      keywords: {
        Begin: "Начало",
        End: "Конец",
        Procedure: "Процедура",
        "End Procedure": "Конец Процедура",
        Call: "Вызов",
        If: "Если",
        Then: "Тогда",
        Else: "Иначе",
        "End If": "Конец Если",
        Repeat: "Повтори",
        Times: "Раз",
        "End Repeat": "Конец Повтори",
        While: "Пока",
        Do: "Делай",
        "End While": "Конец Пока",
        Until: "До",
        Not: "Не",
        // Kangaroo & Penguin basic
        Step: "Шаг",
        Jump: "Прыжок",
        Rotate: "Поворот",
        // Ant basic
        Left: "Влево",
        Right: "Вправо",
        Up: "Вверх",
        Down: "Вниз",
        // Penguin memory & pocket
        Pick: "Поднять",
        Drop: "Бросить",
        Swap: "Обменять",
        Memorize: "Запомнить",
        Restore: "Возврат",
        Forget: "Забыть",
        // World 2.0 command
        Wait: "Ждать",
        // Classic conditions
        IsBorder: "Край",
        IsLine: "Линия",
        // Penguin 18 conditions
        "Border Will Follow": "Будет Следовать Стена",
        "Cell Contains Letter": "Ячейка Содержит Букву",
        "Pocket Contains Letter": "Карман Содержит Букву",
        "Can Remember": "Могу Вспомнить",
        "Cell = Pocket": "Ячейка = Карман",
        "Cell > Pocket": "Ячейка > Карман",
        "Cell < Pocket": "Ячейка < Карман",
        "Cell =": "Ячейка =",
        "Cell >": "Ячейка >",
        "Cell <": "Ячейка <",
        "Pocket =": "Карман =",
        "Pocket >": "Карман >",
        "Pocket <": "Карман <",
        "Pocket Is Uppercase": "Карман Содержит Прописную",
        "Cell Is Uppercase": "Ячейка Содержит Прописную",
        "Pocket = Cell": "Карман = Ячейка",
        "Pocket > Cell": "Карман > Ячейка",
        "Pocket < Cell": "Карман < Ячейка",
        // World 2.0 conditions
        IsObstacle: "Впереди Препятствие",
        IsHazard: "Впереди Ловушка",
        IsEnemyAhead: "Впереди Враг",
        IsEnemyNear: "Враг Рядом",
        IsGoal: "На Цели"
      },
      errors: {
        ERR_0x00: "(0x00) Синтаксический контроль не выявил никаких ошибок.",
        ERR_0x01: "(0x01) Незаконченный алгоритм (ожидается 'Конец').",
        ERR_0x03: "(0x03) Ошибочное или неправильное условие '{0}'.",
        ERR_0x05: "(0x05) Ключевое слово '{0}' отсутствует в структуре команды '{1}'.",
        ERR_0x06: "(0x06) Ошибочный номер повторений '{0}'.",
        ERR_0x07: "(0x07) Тело составной команды '{0}' должно содержать хотя бы одну команду.",
        ERR_0x0A: "(0x0A) Выполнение прервано: впереди препятствие или край поля!",
        ERR_0x0D: "(0x0D) Алгоритм вошёл в бесконечный цикл (превышен лимит шагов).",
        ERR_0x0E: "(0x0E) Отсутствует имя процедуры.",
        ERR_0x0F: "(0x0F) Процедура '{0}' уже определена.",
        ERR_0x11: "(0x11) Процедура '{0}' не была определена.",
        ERR_0x12: "(0x12) Неизвестная команда или ключевое слово '{0}'.",
        ERR_0x16: "(0x16) Не найдено ключевое слово 'Начало'. Алгоритм не может быть выполнен.",
        ERR_0x18: "(0x18) Отсутствует имя воспоминания в команде '{0}'.",
        ERR_0x1A: "(0x1A) Ошибка выполнения: Карман Пингвина пуст!",
        ERR_0x1B: "(0x1B) Ошибка выполнения: Карман Пингвина уже занят буквой!",
        ERR_0x1C: "(0x1C) Ошибка выполнения: Текущая ячейка пуста — нечего поднимать!",
        ERR_0x1D: "(0x1D) Ошибка выполнения: Текущая ячейка уже занята другой буквой!",
        ERR_0x1E: "(0x1E) Ошибка выполнения: Воспоминание '{0}' пусто или не найдено!",
        ERR_HAZARD: "(0x20) Герой попал в ловушку (яма / шипы / полынья)!",
        ERR_ENEMY: "(0x21) Герой столкнулся с врагом ({0})!"
      }
    },

    ro: {
      code: "ro",
      name: "Română",
      flag: "🇷🇴",
      ui: {
        appTitle: "Eduka+ Web 2.0",
        appSubtitle: "Furnică • Cangur • Pinguin",
        modeQuest: "🎮 Campania 2.0 (Obstacole și Inamici)",
        modeClassic: "📚 Clasic (59 exemple)",
        modeExercises: "🏆 Exerciții și Teste (.etk/.ett)",
        modeSandbox: "🛠️ Constructor Hărți",
        interpreters: {
          ant: "🐜 Furnică",
          kng: "🦘 Cangur",
          tux: "🐧 Pinguin"
        },
        editorTitle: "Algoritm",
        insertBasic: "Instrucțiuni Simple",
        insertCompound: "Instrucțiuni Structurate",
        insertConditions: "Condiții și Senzori 2.0",
        btnCheckSyntax: "✓ Verificare",
        btnRun: "▶ Pornire",
        btnPause: "⏸ Pauză",
        btnStepBack: "⏪ Pas înapoi",
        btnStepFwd: "⏩ Pas înainte",
        btnReset: "⏮ Resetare",
        speedLabel: "Viteza:",
        pocketLabel: "Buzunar Pinguin:",
        pocketEmpty: "gol",
        memoriesLabel: "Amintiri (Stivă):",
        memoriesEmpty: "niciuna",
        tabPlayGrid: "Câmpul de joc",
        tabTargetGrid: "Câmpul final (Țintă)",
        questGoalTitle: "Condițiile Problemei",
        consoleTitle: "Fereastra de Mesaje",
        builderTitle: "Constructor Câmp",
        importFile: "📂 Deschide (.ant/.kng/.tux/.etk)",
        exportFile: "💾 Salvează",
        exportHtml: "🌐 Export HTML",
        helpBtn: "❓ Ajutor",
        soundOn: "🔊 Sunet Pornit",
        soundOff: "🔇 Sunet Oprit",
        statusReady: "Gata de execuție",
        statusRunning: "În execuție...",
        statusPaused: "Pauză (Depanare)",
        statusSuccess: "🎉 S-a obținut o rezolvare corectă!",
        statusFailed: "⚠️ Eroare de execuție",
        stepCounter: "Pasul",
        lineLabel: "Rândul",
        syntaxOk: "(0x00) Controlul sintactic nu a detectat nici o eroare."
      },
      keywords: {
        Begin: "Inceput",
        End: "Sfarsit",
        Procedure: "Procedura",
        "End Procedure": "Sfarsit Procedura",
        Call: "Apel",
        If: "Daca",
        Then: "Atunci",
        Else: "Altfel",
        "End If": "Sfarsit Daca",
        Repeat: "Repeta",
        Times: "Ori",
        "End Repeat": "Sfarsit Repeta",
        While: "Cat",
        Do: "Executa",
        "End While": "Sfarsit Cat",
        Until: "Pana",
        Not: "Nu",
        Step: "Pas",
        Jump: "Salt",
        Rotate: "Rotire",
        Left: "Stanga",
        Right: "Dreapta",
        Up: "Sus",
        Down: "Jos",
        Pick: "Ridica",
        Drop: "Lasa",
        Swap: "Schimb",
        Memorize: "Memorare",
        Restore: "Intoarcere",
        Forget: "Uitare",
        Wait: "Asteapta",
        IsBorder: "EMargine",
        IsLine: "ELinie",
        "Border Will Follow": "Va Urma Perete",
        "Cell Contains Letter": "Celula Contine Litera",
        "Pocket Contains Letter": "Buzunar Contine Litera",
        "Can Remember": "Tin Minte",
        "Cell = Pocket": "Celula = Buzunar",
        "Cell > Pocket": "Celula > Buzunar",
        "Cell < Pocket": "Celula < Buzunar",
        "Cell =": "Celula =",
        "Cell >": "Celula >",
        "Cell <": "Celula <",
        "Pocket =": "Buzunar =",
        "Pocket >": "Buzunar >",
        "Pocket <": "Buzunar <",
        "Pocket Is Uppercase": "Buzunar Contine Majuscula",
        "Cell Is Uppercase": "Celula Contine Majuscula",
        "Pocket = Cell": "Buzunar = Celula",
        "Pocket > Cell": "Buzunar > Celula",
        "Pocket < Cell": "Buzunar < Celula",
        IsObstacle: "Obstacol In Fata",
        IsHazard: "Capcana In Fata",
        IsEnemyAhead: "Inamic In Fata",
        IsEnemyNear: "Inamic Aproape",
        IsGoal: "La Tinta"
      },
      errors: {
        ERR_0x00: "(0x00) Controlul sintactic nu a detectat nici o eroare.",
        ERR_0x01: "(0x01) Algoritm incomplet.",
        ERR_0x03: "(0x03) Condiție incorectă sau incompletă '{0}'.",
        ERR_0x05: "(0x05) Cuvântul-cheie '{0}' lipsește în '{1}'.",
        ERR_0x06: "(0x06) Număr incorect '{0}'.",
        ERR_0x07: "(0x07) Corpul instrucțiunii compuse '{0}' nu poate fi gol.",
        ERR_0x0A: "(0x0A) Execuția nu poate continua. A fost întâlnit un obstacol.",
        ERR_0x0D: "(0x0D) Algoritmul a intrat într-un ciclu infinit.",
        ERR_0x0E: "(0x0E) Lipsește numele de procedură.",
        ERR_0x0F: "(0x0F) Procedura '{0}' este deja definită.",
        ERR_0x11: "(0x11) Procedura '{0}' nu e definită.",
        ERR_0x12: "(0x12) Identificatorul '{0}' nu reprezintă cuvânt-cheie.",
        ERR_0x16: "(0x16) Nu a fost găsit cuvântul-cheie 'Inceput'.",
        ERR_0x18: "(0x18) Lipsește numele amintirii în '{0}'.",
        ERR_0x1A: "(0x1A) Execuția nu poate continua. Buzunarul e gol.",
        ERR_0x1B: "(0x1B) Execuția nu poate continua. Buzunarul nu e gol.",
        ERR_0x1C: "(0x1C) Execuția nu poate continua. Celula e goală.",
        ERR_0x1D: "(0x1D) Execuția nu poate continua. Celula nu e goală.",
        ERR_0x1E: "(0x1E) Execuția nu poate continua. Amintirea '{0}' nu a fost găsită.",
        ERR_HAZARD: "(0x20) Executantul a căzut într-o capcană!",
        ERR_ENEMY: "(0x21) Executantul s-a ciocnit cu un inamic ({0})!"
      }
    },

    en: {
      code: "en",
      name: "English",
      flag: "🇬🇧",
      ui: {
        appTitle: "Eduka+ Web 2.0",
        appSubtitle: "Ant • Kangaroo • Penguin",
        modeQuest: "🎮 Campaign 2.0 (Obstacles & Enemies)",
        modeClassic: "📚 Classic Suite (59 Samples)",
        modeExercises: "🏆 Exercises & Tests (.etk/.ett)",
        modeSandbox: "🛠️ Map Builder",
        interpreters: {
          ant: "🐜 Ant",
          kng: "🦘 Kangaroo",
          tux: "🐧 Penguin"
        },
        editorTitle: "Algorithm Code",
        insertBasic: "Basic Commands",
        insertCompound: "Loops & Branches",
        insertConditions: "Conditions & Sensors 2.0",
        btnCheckSyntax: "✓ Check Syntax",
        btnRun: "▶ Run",
        btnPause: "⏸ Pause",
        btnStepBack: "⏪ Step Back",
        btnStepFwd: "⏩ Step Into",
        btnReset: "⏮ Reset",
        speedLabel: "Speed:",
        pocketLabel: "Penguin Pocket:",
        pocketEmpty: "empty",
        memoriesLabel: "Memory Stack:",
        memoriesEmpty: "none",
        tabPlayGrid: "Simulation Grid",
        tabTargetGrid: "Target Grid (Goal)",
        questGoalTitle: "Mission Briefing",
        consoleTitle: "Execution & Debug Console",
        builderTitle: "Grid & Hazard Builder",
        importFile: "📂 Open (.ant/.kng/.tux/.etk)",
        exportFile: "💾 Save File",
        exportHtml: "🌐 HTML Report",
        helpBtn: "❓ Help",
        soundOn: "🔊 Sound On",
        soundOff: "🔇 Muted",
        statusReady: "Ready",
        statusRunning: "Running...",
        statusPaused: "Paused (Debugging)",
        statusSuccess: "🎉 Mission accomplished!",
        statusFailed: "⚠️ Execution halted",
        stepCounter: "Step",
        lineLabel: "Line",
        syntaxOk: "(0x00) Program syntax is OK."
      },
      keywords: {
        Begin: "Begin",
        End: "End",
        Procedure: "Procedure",
        "End Procedure": "End Procedure",
        Call: "Call",
        If: "If",
        Then: "Then",
        Else: "Else",
        "End If": "End If",
        Repeat: "Repeat",
        Times: "Times",
        "End Repeat": "End Repeat",
        While: "While",
        Do: "Do",
        "End While": "End While",
        Until: "Until",
        Not: "Not",
        Step: "Step",
        Jump: "Jump",
        Rotate: "Rotate",
        Left: "Left",
        Right: "Right",
        Up: "Up",
        Down: "Down",
        Pick: "Pick",
        Drop: "Drop",
        Swap: "Swap",
        Memorize: "Memorize",
        Restore: "Restore",
        Forget: "Forget",
        Wait: "Wait",
        IsBorder: "IsBorder",
        IsLine: "IsLine",
        "Border Will Follow": "Border Will Follow",
        "Cell Contains Letter": "Cell Contains Letter",
        "Pocket Contains Letter": "Pocket Contains Letter",
        "Can Remember": "Can Remember",
        "Cell = Pocket": "Cell = Pocket",
        "Cell > Pocket": "Cell > Pocket",
        "Cell < Pocket": "Cell < Pocket",
        "Cell =": "Cell =",
        "Cell >": "Cell >",
        "Cell <": "Cell <",
        "Pocket =": "Pocket =",
        "Pocket >": "Pocket >",
        "Pocket <": "Pocket <",
        "Pocket Is Uppercase": "Pocket Is Uppercase",
        "Cell Is Uppercase": "Cell Is Uppercase",
        "Pocket = Cell": "Pocket = Cell",
        "Pocket > Cell": "Pocket > Cell",
        "Pocket < Cell": "Pocket < Cell",
        IsObstacle: "Obstacle Ahead",
        IsHazard: "Hazard Ahead",
        IsEnemyAhead: "Enemy Ahead",
        IsEnemyNear: "Enemy Near",
        IsGoal: "At Goal"
      },
      errors: {
        ERR_0x00: "(0x00) Program syntax is OK.",
        ERR_0x01: "(0x01) Unexpected end of code text.",
        ERR_0x03: "(0x03) Invalid or incomplete condition '{0}'.",
        ERR_0x05: "(0x05) Keyword '{0}' expected in '{1}' structure.",
        ERR_0x06: "(0x06) Invalid repeat count '{0}'.",
        ERR_0x07: "(0x07) The body of structure '{0}' must contain at least one instruction.",
        ERR_0x0A: "(0x0A) Execution cannot continue. Interpreter has faced an obstacle.",
        ERR_0x0D: "(0x0D) The program has entered an infinite loop.",
        ERR_0x0E: "(0x0E) Procedure name expected.",
        ERR_0x0F: "(0x0F) Procedure '{0}' has already been defined.",
        ERR_0x11: "(0x11) Procedure '{0}' has not been defined.",
        ERR_0x12: "(0x12) Unknown keyword or command '{0}'.",
        ERR_0x16: "(0x16) Keyword 'Begin' not found.",
        ERR_0x18: "(0x18) Memory group name expected in '{0}'.",
        ERR_0x1A: "(0x1A) Execution error: The pocket is empty.",
        ERR_0x1B: "(0x1B) Execution error: The pocket is not empty.",
        ERR_0x1C: "(0x1C) Execution error: The current cell is empty.",
        ERR_0x1D: "(0x1D) Execution error: The current cell is not empty.",
        ERR_0x1E: "(0x1E) Execution error: The '{0}' memory group was not found!",
        ERR_HAZARD: "(0x20) Interpreter stepped into a hazard (pit / spikes / water)!",
        ERR_ENEMY: "(0x21) Interpreter collided with an enemy ({0})!"
      }
    }
  };

  // Penguin macro-token map stored in .tux files (#1$1 #1$2 [#1$3] -> canonical condition)
  const TUX_FILE_MACRO_TO_CANONICAL = [
    { pattern: /#1\$1\s+#1\$2(?:\s+#1\$3)?/g, canonical: "Border Will Follow" },
    { pattern: /#2\$1\s+#2\$2(?:\s+#2\$3)?/g, canonical: "Cell Contains Letter" },
    { pattern: /#3\$1\s+#3\$2(?:\s+#3\$3)?/g, canonical: "Pocket Contains Letter" },
    { pattern: /#4\$1\s+#4\$2/g, canonical: "Can Remember" },
    { pattern: /#5\$1\s+#5\$2\s+#5\$3/g, canonical: "Cell = Pocket" },
    { pattern: /#6\$1\s+#6\$2\s+#6\$3/g, canonical: "Cell > Pocket" },
    { pattern: /#7\$1\s+#7\$2\s+#7\$3/g, canonical: "Cell < Pocket" },
    { pattern: /#8\$1\s+#8\$2/g, canonical: "Cell =" },
    { pattern: /#9\$1\s+#9\$2/g, canonical: "Cell >" },
    { pattern: /#10\$1\s+#10\$2/g, canonical: "Cell <" },
    { pattern: /#11\$1\s+#11\$2/g, canonical: "Pocket =" },
    { pattern: /#12\$1\s+#12\$2/g, canonical: "Pocket >" },
    { pattern: /#13\$1\s+#13\$2/g, canonical: "Pocket <" },
    { pattern: /#14\$1\s+#14\$2\s+#14\$3/g, canonical: "Pocket Is Uppercase" },
    { pattern: /#15\$1\s+#15\$2\s+#15\$3/g, canonical: "Cell Is Uppercase" },
    { pattern: /#16\$1\s+#16\$2\s+#16\$3/g, canonical: "Pocket = Cell" },
    { pattern: /#17\$1\s+#17\$2\s+#17\$3/g, canonical: "Pocket > Cell" },
    { pattern: /#18\$1\s+#18\$2\s+#18\$3/g, canonical: "Pocket < Cell" }
  ];

  // Expand #X$Y macros from raw .tux files into canonical English phrases
  function expandFileMacros(code) {
    let result = code;
    for (const rule of TUX_FILE_MACRO_TO_CANONICAL) {
      result = result.replace(rule.pattern, rule.canonical);
    }
    return result;
  }

  // Collapse canonical English penguin conditions back into #X$Y macros when exporting .tux
  function collapseToFileMacros(canonicalCode) {
    let result = canonicalCode;
    const replacements = [
      ["Border Will Follow", "#1$1 #1$2 #1$3"],
      ["Cell Contains Letter", "#2$1 #2$2 #2$3"],
      ["Pocket Contains Letter", "#3$1 #3$2 #3$3"],
      ["Can Remember", "#4$1 #4$2"],
      ["Cell = Pocket", "#5$1 #5$2 #5$3"],
      ["Cell > Pocket", "#6$1 #6$2 #6$3"],
      ["Cell < Pocket", "#7$1 #7$2 #7$3"],
      ["Pocket Is Uppercase", "#14$1 #14$2 #14$3"],
      ["Cell Is Uppercase", "#15$1 #15$2 #15$3"],
      ["Pocket = Cell", "#16$1 #16$2 #16$3"],
      ["Pocket > Cell", "#17$1 #17$2 #17$3"],
      ["Pocket < Cell", "#18$1 #18$2 #18$3"],
      ["Cell =", "#8$1 #8$2"],
      ["Cell >", "#9$1 #9$2"],
      ["Cell <", "#10$1 #10$2"],
      ["Pocket =", "#11$1 #11$2"],
      ["Pocket >", "#12$1 #12$2"],
      ["Pocket <", "#13$1 #13$2"]
    ];
    for (const [phrase, macro] of replacements) {
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      result = result.replace(new RegExp("\\b" + escaped, "gi"), macro);
    }
    return result;
  }

  // Protect comments { ... } and backtick/quoted literals `...' or '...' during translation
  function translatePreservingProtected(code, replacerFn) {
    const tokens = [];
    const protectedCode = code.replace(/(\{[\s\S]*?\}|`[^']*'|'[^']*')/g, (match) => {
      const idx = tokens.length;
      tokens.push(match);
      return `__EDUKA_PROT_${idx}__`;
    });
    const translated = replacerFn(protectedCode);
    return translated.replace(/__EDUKA_PROT_(\d+)__/g, (_, idx) => tokens[Number(idx)]);
  }

  // Convert code from ANY language (ru, ro, en, or macro-encoded) into Canonical English
  function toCanonicalCode(inputCode) {
    return translatePreservingProtected(expandFileMacros(inputCode), (text) => {
      let current = text;
      // Collect all localized phrases across ru, ro, en sorted by length descending
      const pairs = [];
      for (const langKey of ["ru", "ro", "en"]) {
        const kwMap = LANGUAGES[langKey].keywords;
        for (const [canonical, localized] of Object.entries(kwMap)) {
          pairs.push({ localized, canonical });
        }
      }
      // Also support alternative Romanian/Russian spellings from menu items
      pairs.push(
        { localized: "Ridicare", canonical: "Pick" },
        { localized: "Lasare", canonical: "Drop" },
        { localized: "Schimbare", canonical: "Swap" },
        { localized: "Край", canonical: "IsBorder" },
        { localized: "Линия", canonical: "IsLine" },
        { localized: "Впереди Стена", canonical: "IsObstacle" },
        { localized: "Конец Процедуры", canonical: "End Procedure" }
      );
      pairs.sort((a, b) => b.localized.length - a.localized.length);

      // Replace using placeholders so already-replaced canonical tokens don't get re-matched
      const canonicalHolders = [];
      for (const { localized, canonical } of pairs) {
        const escaped = localized
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
          .replace(/\s+/g, "\\s+");
        const regex = new RegExp(`(?<![А-Яа-яЁёA-Za-z0-9_])(${escaped})(?![А-Яа-яЁёA-Za-z0-9_])`, "giu");
        current = current.replace(regex, () => {
          const id = canonicalHolders.length;
          canonicalHolders.push(canonical);
          return `__CANON_${id}__`;
        });
      }
      return current.replace(/__CANON_(\d+)__/g, (_, id) => canonicalHolders[Number(id)]);
    });
  }

  // Convert code from any language into target language ('ru' | 'ro' | 'en')
  function translateCode(inputCode, targetLang) {
    const langObj = LANGUAGES[targetLang] || LANGUAGES.ru;
    const canonical = toCanonicalCode(inputCode);
    if (targetLang === "en") {
      // Map internal World 2.0 tokens to their readable English labels
      return translatePreservingProtected(canonical, (text) => {
        let out = text;
        const enMap = LANGUAGES.en.keywords;
        const keys = Object.keys(enMap).sort((a, b) => b.length - a.length);
        const holders = [];
        for (const k of keys) {
          const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
          const regex = new RegExp(`(?<![A-Za-z0-9_])(${escaped})(?![A-Za-z0-9_])`, "gi");
          out = out.replace(regex, () => {
            const id = holders.length;
            holders.push(enMap[k]);
            return `__LOC_${id}__`;
          });
        }
        return out.replace(/__LOC_(\d+)__/g, (_, id) => holders[Number(id)]);
      });
    }

    return translatePreservingProtected(canonical, (text) => {
      let out = text;
      const kwMap = langObj.keywords;
      const canonicalKeys = Object.keys(kwMap).sort((a, b) => b.length - a.length);
      const holders = [];
      for (const k of canonicalKeys) {
        const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
        const regex = new RegExp(`(?<![A-Za-z0-9_])(${escaped})(?![A-Za-z0-9_])`, "gi");
        out = out.replace(regex, () => {
          const id = holders.length;
          holders.push(kwMap[k]);
          return `__LOC_${id}__`;
        });
      }
      return out.replace(/__LOC_(\d+)__/g, (_, id) => holders[Number(id)]);
    });
  }

  function formatError(lang, code, ...args) {
    const dict = (LANGUAGES[lang] || LANGUAGES.ru).errors;
    let template = dict[code] || code;
    args.forEach((val, idx) => {
      template = template.replace(`{${idx}}`, val);
    });
    return template;
  }

  window.EdukaI18n = {
    LANGUAGES,
    expandFileMacros,
    collapseToFileMacros,
    toCanonicalCode,
    translateCode,
    formatError
  };
})();
