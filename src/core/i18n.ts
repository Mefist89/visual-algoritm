import { LanguageId } from "./types";

export const LANGUAGES: Record<LanguageId, any> = {
  ru: {
    code: "ru",
    name: "Русский",
    flag: "🇷🇺",
    ui: {
      appTitle: "Eduka+ Web 2.0",
      appSubtitle: "Next.js • Monaco Editor • Phaser 3 WebGL",
      modeQuest: "🎮 Кампания 2.0",
      modeClassic: "📚 Классика (59)",
      modeExercises: "🏆 Задачи (.etk)",
      modeSandbox: "🛠️ Конструктор карт",
      interpreters: {
        ant: "🐜 Муравей",
        kng: "🦘 Кенгурёнок",
        tux: "🐧 Пингвин"
      },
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
      tabPlayGrid: "Игровое поле (Phaser 3)",
      tabTargetGrid: "Целевое поле (Задача)",
      stepCounter: "Шаг",
      lineLabel: "Строка",
      syntaxOk: "(0x00) Синтаксический контроль не выявил никаких ошибок.",
      statusSuccess: "🎉 Миссия успешно выполнена!"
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
      Step: "Шаг",
      Jump: "Прыжок",
      Rotate: "Поворот",
      Left: "Влево",
      Right: "Вправо",
      Up: "Вверх",
      Down: "Вниз",
      Pick: "Поднять",
      Drop: "Бросить",
      Swap: "Обменять",
      Memorize: "Запомнить",
      Restore: "Возврат",
      Forget: "Забыть",
      Wait: "Ждать",
      IsBorder: "Край",
      IsLine: "Линия",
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
      ERR_0x10: "(0x10) Отсутствует имя процедуры в команде '{0}'.",
      ERR_0x11: "(0x11) Процедура '{0}' не была определена.",
      ERR_0x12: "(0x12) Неизвестная команда или ключевое слово '{0}'.",
      ERR_0x16: "(0x16) Не найдено ключевое слово 'Начало'. Алгоритм не может быть выполнен.",
      ERR_0x18: "(0x18) Отсутствует имя воспоминания в команде '{0}'.",
      ERR_0x19: "(0x19) Ожидается один символ (буква) в сравнении '{0}'.",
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
      appSubtitle: "Next.js • Monaco Editor • Phaser 3 WebGL",
      modeQuest: "🎮 Campania 2.0",
      modeClassic: "📚 Clasic (59)",
      modeExercises: "🏆 Exerciții (.etk)",
      modeSandbox: "🛠️ Constructor Hărți",
      interpreters: {
        ant: "🐜 Furnică",
        kng: "🦘 Cangur",
        tux: "🐧 Pinguin"
      },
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
      tabPlayGrid: "Câmpul de joc (Phaser 3)",
      tabTargetGrid: "Câmpul final (Țintă)",
      stepCounter: "Pasul",
      lineLabel: "Rândul",
      syntaxOk: "(0x00) Controlul sintactic nu a detectat nici o eroare.",
      statusSuccess: "🎉 S-a obținut o rezolvare corectă!"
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
      ERR_0x10: "(0x10) Lipsește numele procedurii în '{0}'.",
      ERR_0x11: "(0x11) Procedura '{0}' nu e definită.",
      ERR_0x12: "(0x12) Identificatorul '{0}' nu reprezintă cuvânt-cheie.",
      ERR_0x16: "(0x16) Nu a fost găsit cuvântul-cheie 'Inceput'.",
      ERR_0x18: "(0x18) Lipsește numele amintirii în '{0}'.",
      ERR_0x19: "(0x19) Se așteaptă un singur caracter (literă) în '{0}'.",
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
      appSubtitle: "Next.js • Monaco Editor • Phaser 3 WebGL",
      modeQuest: "🎮 Campaign 2.0",
      modeClassic: "📚 Classic (59)",
      modeExercises: "🏆 Exercises (.etk)",
      modeSandbox: "🛠️ Map Builder",
      interpreters: {
        ant: "🐜 Ant",
        kng: "🦘 Kangaroo",
        tux: "🐧 Penguin"
      },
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
      tabPlayGrid: "Simulation Grid (Phaser 3)",
      tabTargetGrid: "Target Grid (Goal)",
      stepCounter: "Step",
      lineLabel: "Line",
      syntaxOk: "(0x00) Program syntax is OK.",
      statusSuccess: "🎉 Mission accomplished!"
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
      ERR_0x10: "(0x10) Procedure name expected in '{0}'.",
      ERR_0x11: "(0x11) Procedure '{0}' has not been defined.",
      ERR_0x12: "(0x12) Unknown keyword or command '{0}'.",
      ERR_0x16: "(0x16) Keyword 'Begin' not found.",
      ERR_0x18: "(0x18) Memory group name expected in '{0}'.",
      ERR_0x19: "(0x19) Single character expected in comparison '{0}'.",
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

export function expandFileMacros(code: string): string {
  let result = code;
  for (const rule of TUX_FILE_MACRO_TO_CANONICAL) {
    result = result.replace(rule.pattern, rule.canonical);
  }
  return result;
}

export function collapseToFileMacros(canonicalCode: string): string {
  let result = canonicalCode;
  const replacements: [string, string][] = [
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

function translatePreservingProtected(code: string, replacerFn: (text: string) => string): string {
  const tokens: string[] = [];
  const protectedCode = code.replace(/(\{[\s\S]*?\}|`[^']*'|'[^']*')/g, (match) => {
    const idx = tokens.length;
    tokens.push(match);
    return `__EDUKA_PROT_${idx}__`;
  });
  const translated = replacerFn(protectedCode);
  return translated.replace(/__EDUKA_PROT_(\d+)__/g, (_, idx) => tokens[Number(idx)]);
}

function stripRomanianDiacritics(text: string): string {
  return text
    .replace(/[ăâ]/g, "a")
    .replace(/[ĂÂ]/g, "A")
    .replace(/î/g, "i")
    .replace(/Î/g, "I")
    .replace(/[șş]/g, "s")
    .replace(/[ȘŞ]/g, "S")
    .replace(/[țţ]/g, "t")
    .replace(/[ȚŢ]/g, "T");
}

export function toCanonicalCode(inputCode: string): string {
  return translatePreservingProtected(expandFileMacros(inputCode), (text) => {
    let current = stripRomanianDiacritics(text);
    const pairs: Array<{ localized: string; canonical: string }> = [];
    for (const langKey of ["ru", "ro", "en"] as LanguageId[]) {
      const kwMap = LANGUAGES[langKey].keywords;
      for (const [canonical, localized] of Object.entries(kwMap)) {
        pairs.push({ localized: String(localized), canonical });
      }
    }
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

    const canonicalHolders: string[] = [];
    for (const { localized, canonical } of pairs) {
      const escaped = localized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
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

const CODE_COMMENT_TRANSLATIONS: Array<Record<LanguageId, string>> = [
  {
    ru: "Дотолкайте букву 'A' до клетки (7, 1)",
    ro: "Împingeți litera 'A' până la celula (7, 1)",
    en: "Push letter 'A' to cell (7, 1)"
  },
  {
    ru: "Спуститесь вниз до края (6, 8) и дойдите до финиша (8, 8)",
    ro: "Coborâți până la margine (6, 8) și ajungeți la ținta (8, 8)",
    en: "Move down to the bottom border (6, 8) and reach the goal (8, 8)"
  },
  {
    ru: "Толкаем блок 'B' в воду — он превратит яму в мост!",
    ro: "Împingem blocul 'B' în apă — va transforma groapa în pod!",
    en: "Push block 'B' into the water — it turns the pit into a bridge!"
  },
  {
    ru: "1. Толкаем ключ 'K' на нажимную плиту (5, 2)",
    ro: "1. Împingem cheia 'K' pe placa de presiune (5, 2)",
    en: "1. Push key 'K' onto the pressure plate (5, 2)"
  },
  {
    ru: "2. Спускаемся к открывшейся двери и идём к цели (8, 6)",
    ro: "2. Coborâm spre poarta deschisă și mergem la ținta (8, 6)",
    en: "2. Move down to the opened door and walk to the goal (8, 6)"
  },
  {
    ru: "1. Ставим маяк телепортации на базе (1, 4)",
    ro: "1. Punem un punct de teleportare la bază (1, 4)",
    en: "1. Set a teleport marker at the base (1, 4)"
  },
  {
    ru: "2. Бежим по тонкому льду за артефактом 'X'",
    ro: "2. Mergem pe gheața subțire după artefactul 'X'",
    en: "2. Cross the thin ice to pick up artifact 'X'"
  },
  {
    ru: "3. Телепортируемся обратно на базу из-под носа Дрона!",
    ro: "3. Ne teleportăm înapoi la bază din fața Dronei!",
    en: "3. Teleport back to base right before the Drone arrives!"
  },
  {
    ru: "Запоминаем (1, 1) и (2, 1) в стек 'Home'",
    ro: "Memorăm (1, 1) și (2, 1) în stiva 'Home'",
    en: "Push (1, 1) and (2, 1) onto memory stack 'Home'"
  },
  {
    ru: "Идём за первой буквой 'K' на (4, 1)",
    ro: "Mergem după prima literă 'K' la (4, 1)",
    en: "Go pick up the first letter 'K' at (4, 1)"
  },
  {
    ru: "Телепортируемся на вершину стека 'Home' -> (2, 1) и кладём 'K'",
    ro: "Ne teleportăm în vârful stivei 'Home' -> (2, 1) și lăsăm 'K'",
    en: "Teleport to the top of stack 'Home' -> (2, 1) and drop 'K'"
  },
  {
    ru: "Возвращаемся на (4, 1), поворачиваем вниз и идём за 'E' на (4, 5)",
    ro: "Revenim la (4, 1), ne rotim în jos și mergem după 'E' la (4, 5)",
    en: "Return to (4, 1), rotate downward, and fetch 'E' at (4, 5)"
  },
  {
    ru: "Телепортируемся на (1, 1) и кладём 'E'",
    ro: "Ne teleportăm la (1, 1) și lăsăm 'E'",
    en: "Teleport to (1, 1) and drop 'E'"
  },
  {
    ru: "Напишите алгоритм для достижения финиша",
    ro: "Scrieți algoritmul pentru a ajunge la țintă",
    en: "Write an algorithm to reach the goal"
  },
  {
    ru: "Используйте циклы и доставьте все буквы к целям",
    ro: "Folosiți cicluri și livrați toate literele la ținte",
    en: "Use loops and deliver all letters to their targets"
  },
  {
    ru: "Постройте мост и откройте дверь для прохода",
    ro: "Construiți podul și deschideți poarta pentru a trece",
    en: "Build the bridge and unlock the door to pass through"
  },
  {
    ru: "Используйте условие 'Впереди Враг' и команду 'Ждать'",
    ro: "Folosiți condiția 'Inamic In Fata' și comanda 'Asteapta'",
    en: "Use condition 'Enemy Ahead' and command 'Wait'"
  },
  {
    ru: "Скомбинируйте механизмы и обход врагов",
    ro: "Combinați mecanismele și ocolirea inamicilor",
    en: "Combine mechanisms with enemy evasion"
  }
];

export function translateKnownComments(code: string, targetLang: LanguageId): string {
  return code.replace(/\{([^}]*)\}/g, (fullMatch, inner: string) => {
    const trimmed = inner.trim();
    const entry = CODE_COMMENT_TRANSLATIONS.find(
      (item) => item.ru === trimmed || item.ro === trimmed || item.en === trimmed
    );
    if (!entry) return fullMatch;
    return `{ ${entry[targetLang] || entry.ru} }`;
  });
}

export function translateCode(
  inputCode: string,
  targetLang: LanguageId,
  commentLang: LanguageId = targetLang
): string {
  const langObj = LANGUAGES[targetLang] || LANGUAGES.ru;
  const canonical = toCanonicalCode(inputCode);
  const translatedKeywords = translatePreservingProtected(canonical, (text) => {
    let out = text;
    const kwMap = langObj.keywords;
    const canonicalKeys = Object.keys(kwMap).sort((a, b) => b.length - a.length);
    const holders: string[] = [];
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
  return translateKnownComments(translatedKeywords, commentLang);
}

export function formatError(lang: LanguageId, code: string, ...args: any[]): string {
  const dict = (LANGUAGES[lang] || LANGUAGES.ru).errors;
  let template: string = dict[code] || code;
  args.forEach((val, idx) => {
    template = template.replace(`{${idx}}`, String(val));
  });
  return template;
}
