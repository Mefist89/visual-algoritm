import { QuestMission } from "../core/types";

export const EDUKA_QUESTS_2_0: QuestMission[] = [
  // =========================================================================
  // 🐜 МУРАВЕЙ (ANT) — 8 МИССИЙ
  // =========================================================================
  {
    id: "ant-q1",
    interpreter: "ant",
    difficulty: "Начинающий",
    parSteps: 15,
    parLines: 12,
    gridSize: 8,
    heroStart: { x: 1, y: 1, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 8 },
    letters: [{ x: 3, y: 1, char: "A" }],
    targetLetters: [{ x: 7, y: 1, char: "A" }],
    obstacles: [
      { x: 4, y: 2, type: "wall" },
      { x: 4, y: 3, type: "wall" },
      { x: 4, y: 4, type: "wall" },
      { x: 4, y: 5, type: "wall" },
      { x: 4, y: 6, type: "wall" },
      { x: 4, y: 7, type: "wall" }
    ],
    enemies: [],
    title: {
      ru: "1. Каменный барьер и доставка груза",
      ro: "1. Bariera de piatră și livrarea",
      en: "1. Stone Barrier & Cargo Delivery"
    },
    description: {
      ru: "Толкните букву 'A' по верхнему коридору на клетку (7, 1), обойдите каменную стену и доберитесь до финишной клетки (8, 8).",
      ro: "Împingeți litera 'A' pe culoarul de sus până la (7, 1), ocoliți zidul de piatră și ajungeți la ținta (8, 8).",
      en: "Push letter 'A' along the top corridor to (7, 1), bypass the stone wall, and reach the goal at (8, 8)."
    },
    hint: {
      ru: "Остановитесь за шаг до правого края (на 6, 1), когда буква 'A' встанет на (7, 1), затем спуститесь вниз!",
      ro: "Opriți-vă cu un pas înainte de margine când împingeți litera 'A'.",
      en: "Stop one cell before the right border when pushing 'A', then move Down to (8, 8)."
    },
    starterCode: `Begin
  { Дотолкайте букву 'A' до клетки (7, 1) }
  Repeat \`5' Times
    Right
  End Repeat

  { Спуститесь вниз до края (6, 8) и дойдите до финиша (8, 8) }
  While Not IsBorder Do
    Down
  End While
  Right
  Right
End`
  },

  {
    id: "ant-q2",
    interpreter: "ant",
    difficulty: "Средний",
    parSteps: 8,
    parLines: 6,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [{ x: 3, y: 4, char: "B" }],
    targetLetters: [],
    obstacles: [
      { x: 5, y: 1, type: "wall" },
      { x: 5, y: 2, type: "wall" },
      { x: 5, y: 3, type: "wall" },
      { x: 5, y: 4, type: "pit" },
      { x: 5, y: 5, type: "wall" },
      { x: 5, y: 6, type: "wall" },
      { x: 5, y: 7, type: "wall" },
      { x: 5, y: 8, type: "wall" }
    ],
    enemies: [],
    title: {
      ru: "2. Мост через пропасть",
      ro: "2. Podul peste prăpastie",
      en: "2. Bridge Over the Abyss"
    },
    description: {
      ru: "Единственный проход в стене (5, 4) затоплен водой! Толкните ящик-букву 'B' прямо в яму с водой, чтобы построить мост, и перейдите на (8, 4).",
      ro: "Singura trecere (5, 4) este o groapă cu apă! Împingeți blocul 'B' în apă pentru a construi un pod și treceți la (8, 4).",
      en: "The only passage at (5, 4) is a water pit! Push block 'B' into the pit to build a bridge and cross to (8, 4)."
    },
    hint: {
      ru: "Когда Муравей толкает букву в клетку с ямой, она превращается в деревянный мост!",
      ro: "Împingeți 'B' spre dreapta până când cade în apă și devine pod.",
      en: "Move Right until you cross the newly built bridge to the right border."
    },
    starterCode: `Begin
  { Толкаем блок 'B' в воду — он превратит яму в мост! }
  While Not IsBorder Do
    Right
  End While
End`
  },

  {
    id: "ant-q3",
    interpreter: "ant",
    difficulty: "Средний",
    parSteps: 12,
    parLines: 13,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 6 },
    letters: [{ x: 2, y: 2, char: "K" }],
    targetLetters: [],
    obstacles: [
      { x: 5, y: 2, type: "plate", keyChar: "K" },
      { x: 6, y: 1, type: "wall" },
      { x: 6, y: 2, type: "wall" },
      { x: 6, y: 3, type: "wall" },
      { x: 6, y: 4, type: "wall" },
      { x: 6, y: 5, type: "wall" },
      { x: 6, y: 6, type: "door", keyChar: "K" },
      { x: 6, y: 7, type: "wall" },
      { x: 6, y: 8, type: "wall" }
    ],
    enemies: [],
    title: {
      ru: "3. Нажимная плита и Кодовая дверь",
      ro: "3. Placa de presiune și Poarta",
      en: "3. Pressure Plate & Code Door"
    },
    description: {
      ru: "Дверь в стене на (6, 6) заперта! Надвиньте букву-ключ 'K' на золотую нажимную плиту (5, 2), чтобы дверь открылась, затем пройдите через неё к финишу (8, 6).",
      ro: "Poarta de la (6, 6) este încuiată! Împingeți cheia 'K' pe placa (5, 2) pentru a deschide poarta, apoi mergeți la (8, 6).",
      en: "The door at (6, 6) is locked! Push key letter 'K' onto the golden plate at (5, 2) to unlock the door, then walk to (8, 6)."
    },
    hint: {
      ru: "Сделайте 3 шага Вправо (буква 'K' встанет на плиту 5,2), затем 4 шага Вниз и 4 шага Вправо.",
      ro: "3 pași Dreapta, 4 pași Jos, 4 pași Dreapta.",
      en: "3 steps Right (places 'K' on plate 5,2), 4 steps Down, 4 steps Right."
    },
    starterCode: `Begin
  { 1. Толкаем ключ 'K' на нажимную плиту (5, 2) }
  Repeat \`3' Times
    Right
  End Repeat

  { 2. Спускаемся к открывшейся двери и идём к цели (8, 6) }
  Repeat \`4' Times
    Down
  End Repeat
  Repeat \`4' Times
    Right
  End Repeat
End`
  },

  {
    id: "ant-q4",
    interpreter: "ant",
    difficulty: "Эксперт",
    parSteps: 12,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [],
    targetLetters: [],
    obstacles: [
      { x: 4, y: 1, type: "wall" },
      { x: 4, y: 7, type: "wall" },
      { x: 4, y: 8, type: "wall" }
    ],
    enemies: [
      {
        id: "spider-1",
        type: "patrol",
        name: "Паук-Страж",
        x: 4,
        y: 3,
        dx: 0,
        dy: 1,
        minX: 4,
        maxX: 4,
        minY: 2,
        maxY: 6
      }
    ],
    title: {
      ru: "4. Патруль Паука-Стража",
      ro: "4. Patrula Păianjenului",
      en: "4. Spider Sentinel Patrol"
    },
    description: {
      ru: "Проход в столбце X=4 охраняет Паук-Страж! Переждите врага с помощью сенсора 'Впереди Враг' и команды 'Ждать', затем проскочите к (8, 4)!",
      ro: "Trecerea X=4 este păzită de un Păianjen! Folosiți condiția 'Inamic In Fata' și comanda 'Asteapta' pentru a trece la (8, 4).",
      en: "Column X=4 is guarded by a patrolling Spider! Wait while 'Enemy Ahead' is true using 'Wait', and dash to (8, 4)."
    },
    hint: {
      ru: "Если `Впереди Враг`, выполняйте `Ждать`, иначе двигайтесь `Вправо`!",
      ro: "Dacă `Inamic In Fata` atunci `Asteapta`, altfel `Dreapta`.",
      en: "If `Enemy Ahead` Then `Wait` Else `Right`."
    },
    starterCode: `Begin
  While Not IsBorder Do
    If IsEnemyAhead Then
      Wait
    Else
      Right
    End If
  End While
End`
  },

  {
    id: "ant-q5",
    interpreter: "ant",
    difficulty: "Средний",
    parSteps: 14,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [],
    targetLetters: [],
    obstacles: [
      { x: 3, y: 1, type: "wall" },
      { x: 3, y: 7, type: "wall" },
      { x: 3, y: 8, type: "wall" },
      { x: 6, y: 1, type: "wall" },
      { x: 6, y: 7, type: "wall" },
      { x: 6, y: 8, type: "wall" }
    ],
    enemies: [
      {
        id: "spider-left",
        type: "patrol",
        name: "Паук-Страж I",
        x: 3,
        y: 3,
        dx: 0,
        dy: 1,
        minX: 3,
        maxX: 3,
        minY: 2,
        maxY: 6
      },
      {
        id: "spider-right",
        type: "patrol",
        name: "Паук-Страж II",
        x: 6,
        y: 5,
        dx: 0,
        dy: -1,
        minX: 6,
        maxX: 6,
        minY: 2,
        maxY: 6
      }
    ],
    title: {
      ru: "5. Двойной патруль Пауков",
      ro: "5. Dublă patrulă de Păianjeni",
      en: "5. Double Spider Patrol"
    },
    description: {
      ru: "Два Паука-Стража перекрывают коридоры X=3 и X=6 в противофазе! Один универсальный цикл с условием 'Впереди Враг' поможет пройти оба рубежа до муравейника (8, 4).",
      ro: "Doi Păianjeni păzesc coloanele X=3 și X=6! Un singur ciclu cu condiția 'Inamic In Fata' te va trece de ambele patrule până la (8, 4).",
      en: "Two Spider Sentinels guard columns X=3 and X=6 in opposite phases! One loop with 'IsEnemyAhead' gets you safely past both to (8, 4)."
    },
    hint: {
      ru: "Внутри `Пока Не Край Делай` проверяйте `Если Впереди Враг Тогда Ждать Иначе Вправо`.",
      ro: "În `Cat Nu EMargine Executa`, folosește `Daca Inamic In Fata Atunci Asteapta Altfel Dreapta`.",
      en: "Inside `While Not IsBorder Do`, check `If IsEnemyAhead Then Wait Else Right`."
    },
    starterCode: `Begin
  While Not IsBorder Do
    If IsEnemyAhead Then
      Wait
    Else
      Right
    End If
  End While
End`
  },

  {
    id: "ant-q6",
    interpreter: "ant",
    difficulty: "Средний",
    parSteps: 12,
    parLines: 11,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 3 },
    letters: [{ x: 2, y: 4, char: "S" }],
    targetLetters: [{ x: 5, y: 4, char: "S" }],
    obstacles: [
      { x: 5, y: 1, type: "wall" },
      { x: 5, y: 2, type: "wall" },
      { x: 5, y: 7, type: "wall" },
      { x: 5, y: 8, type: "wall" }
    ],
    enemies: [
      {
        id: "spider-barricade",
        type: "patrol",
        name: "Паук-Страж",
        x: 5,
        y: 4,
        dx: 0,
        dy: 1,
        minX: 5,
        maxX: 5,
        minY: 3,
        maxY: 6
      }
    ],
    title: {
      ru: "6. Баррикада из ящика",
      ro: "6. Baricada din ladă",
      en: "6. Crate Barricade"
    },
    description: {
      ru: "Паук-Страж блокирует верхний проход на (5, 3)! Толкните деревянный ящик 'S' на клетку (5, 4), чтобы запереть паука снизу, поднимитесь на строку Y=3 и дойдите до финиша (8, 3).",
      ro: "Păianjenul blochează trecerea (5, 3)! Împinge lada 'S' pe celula (5, 4) pentru a-l bloca dedesubt, urcă pe rândul Y=3 și ajungi la (8, 3).",
      en: "A Spider guards the top passage at (5, 3)! Push wooden crate 'S' onto (5, 4) to barricade the spider below, step up to row Y=3, and walk safely to (8, 3)."
    },
    hint: {
      ru: "Сделайте 3 шага Вправо (ящик 'S' встанет на 5, 4 и перекроет путь пауку), затем Вверх и 4 раза Вправо!",
      ro: "3 pași Dreapta (lada 'S' blochează păianjenul la 5, 4), apoi Sus și 4 pași Dreapta!",
      en: "Move Right 3 times (crate 'S' traps the spider at 5, 4), then Up and Right 4 times!"
    },
    starterCode: `Begin
  Repeat \`3' Times
    Right
  End Repeat
  Up
  Repeat \`4' Times
    Right
  End Repeat
End`
  },

  {
    id: "ant-q7",
    interpreter: "ant",
    difficulty: "Сложный",
    parSteps: 14,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [{ x: 2, y: 4, char: "B" }],
    targetLetters: [],
    obstacles: [
      { x: 4, y: 1, type: "wall" },
      { x: 4, y: 2, type: "wall" },
      { x: 4, y: 3, type: "wall" },
      { x: 4, y: 4, type: "pit" },
      { x: 4, y: 5, type: "wall" },
      { x: 4, y: 6, type: "wall" },
      { x: 4, y: 7, type: "wall" },
      { x: 4, y: 8, type: "wall" },
      { x: 6, y: 1, type: "wall" },
      { x: 6, y: 7, type: "wall" },
      { x: 6, y: 8, type: "wall" }
    ],
    enemies: [
      {
        id: "scorpion-bridge",
        type: "scorpion",
        name: "Скорпион-Страж",
        x: 6,
        y: 3,
        dx: 0,
        dy: 1,
        minX: 6,
        maxX: 6,
        minY: 2,
        maxY: 6
      }
    ],
    title: {
      ru: "7. Переправа под охраной Скорпиона",
      ro: "7. Podul păzit de Scorpion",
      en: "7. Scorpion-Guarded Bridge"
    },
    description: {
      ru: "Новый враг — бронированный Скорпион-Страж охраняет берег сразу за водной ямой! Толкните ящик 'B' в воду на (4, 4), чтобы построить мост, переждите Скорпиона и доберитесь до (8, 4).",
      ro: "Un nou inamic — Scorpionul păzește malul dincolo de apă! Împinge lada 'B' în apă la (4, 4) pentru a face un pod, așteaptă Scorpionul și treci la (8, 4).",
      en: "A new enemy — the armored Scorpion Guard patrols right past the water pit! Push crate 'B' into (4, 4) to build a bridge, wait past the Scorpion, and reach (8, 4)."
    },
    hint: {
      ru: "Один цикл `Пока Не Край Делай` с проверкой `Впереди Враг` сам протолкнёт блок в воду, построит мост и переждёт Скорпиона!",
      ro: "Un singur ciclu `Cat Nu EMargine` cu `Inamic In Fata` construiește podul și așteaptă Scorpionul!",
      en: "A single `While Not IsBorder` loop checking `IsEnemyAhead` builds the bridge and times past the Scorpion!"
    },
    starterCode: `Begin
  While Not IsBorder Do
    If IsEnemyAhead Then
      Wait
    Else
      Right
    End If
  End While
End`
  },

  {
    id: "ant-q8",
    interpreter: "ant",
    difficulty: "Босс",
    parSteps: 18,
    parLines: 20,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 6 },
    letters: [{ x: 2, y: 2, char: "K" }],
    targetLetters: [],
    obstacles: [
      { x: 5, y: 2, type: "plate", keyChar: "K" },
      { x: 6, y: 1, type: "wall" },
      { x: 6, y: 2, type: "wall" },
      { x: 6, y: 3, type: "wall" },
      { x: 6, y: 4, type: "wall" },
      { x: 6, y: 5, type: "wall" },
      { x: 6, y: 6, type: "door", keyChar: "K" },
      { x: 6, y: 7, type: "wall" },
      { x: 6, y: 8, type: "wall" }
    ],
    enemies: [
      {
        id: "spider-citadel",
        type: "patrol",
        name: "Паук-Страж",
        x: 3,
        y: 4,
        dx: 1,
        dy: 0,
        minX: 1,
        maxX: 5,
        minY: 4,
        maxY: 4
      },
      {
        id: "scorpion-citadel",
        type: "scorpion",
        name: "Скорпион-Страж",
        x: 7,
        y: 4,
        dx: 0,
        dy: 1,
        minX: 7,
        maxX: 7,
        minY: 3,
        maxY: 7
      }
    ],
    title: {
      ru: "8. Штурм цитадели: Паук и Скорпион",
      ro: "8. Asaltul citadelei: Păianjen și Scorpion",
      en: "8. Citadel Assault: Spider & Scorpion"
    },
    description: {
      ru: "Босс-миссия! Толкните ключ 'K' на золотую плиту (5, 2), чтобы открыть дверь (6, 6), пересеките горизонтальный патруль Паука на Y=4 и проскочите мимо Скорпиона на X=7 к муравейнику (8, 6)!",
      ro: "Misiune Boss! Împinge cheia 'K' pe placa (5, 2) pentru a deschide poarta (6, 6), treci de patrula Păianjenului pe Y=4 și evită Scorpionul pe X=7 până la (8, 6)!",
      en: "Boss Mission! Push key 'K' onto plate (5, 2) to unlock door (6, 6), cross the Spider's horizontal patrol on Y=4, and dash past the Scorpion on X=7 to (8, 6)!"
    },
    hint: {
      ru: "Сначала 3 шага Вправо (ключ на плите), затем 4 шага Вниз (с проверкой `Пока Впереди Враг Делай Ждать`), затем цикл Вправо с проверкой Скорпиона!",
      ro: "3 pași Dreapta (cheia pe placă), 4 pași Jos (așteptând Păianjenul), apoi ciclu Dreapta evitând Scorpionul!",
      en: "3 steps Right (unlocks door), 4 steps Down (waiting past the Spider), then a Right loop timing past the Scorpion!"
    },
    starterCode: `Begin
  Repeat \`3' Times
    Right
  End Repeat

  Down
  Repeat \`3' Times
    While IsEnemyAhead Do
      Wait
    End While
    Down
  End Repeat

  Right
  While Not IsBorder Do
    If IsEnemyAhead Then
      Wait
    Else
      Right
    End If
  End While
End`
  },

  // =========================================================================
  // 🦘 КЕНГУРЁНОК (KANGAROO) — 4 МИССИИ
  // =========================================================================
  {
    id: "kng-q1",
    interpreter: "kng",
    difficulty: "Начинающий",
    parSteps: 8,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [],
    targetLetters: [],
    requiredBeacons: [
      { x: 1, y: 4 },
      { x: 3, y: 4 },
      { x: 6, y: 4 },
      { x: 8, y: 4 }
    ],
    obstacles: [{ x: 4, y: 4, type: "spike" }],
    enemies: [],
    title: {
      ru: "1. Прыжок через шипы",
      ro: "1. Salt peste țepi",
      en: "1. Jump Over the Spikes"
    },
    description: {
      ru: "Проведите энерго-линию от (1, 4) до (8, 4) по маякам, но на узле (4, 4) стоят шипы! Используйте сенсор 'Впереди Ловушка' и команду 'Прыжок'!",
      ro: "Trasați linia de la (1, 4) la (8, 4), dar săriți peste țepii de la (4, 4) cu 'Salt'!",
      en: "Draw a line from (1, 4) to (8, 4) across the beacons, leaping over the spikes at (4, 4) with 'Jump'!"
    },
    hint: {
      ru: "При команде `Прыжок` перед ловушкой Кенгурёнок перепрыгивает опасный узел!",
      ro: "Comanda `Salt` sare peste nodul cu țepi.",
      en: "When `Hazard Ahead` is true, execute `Jump` to leap safely over the spiked node."
    },
    starterCode: `Begin
  While Not IsBorder Do
    If IsHazard Then
      Jump
    Else
      Step
    End If
  End While
End`
  },

  {
    id: "kng-q2",
    interpreter: "kng",
    difficulty: "Средний",
    parSteps: 22,
    parLines: 9,
    gridSize: 8,
    heroStart: { x: 2, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 2, y: 2 },
    letters: [],
    targetLetters: [],
    requiredBeacons: [
      { x: 2, y: 2 },
      { x: 6, y: 2 },
      { x: 6, y: 6 },
      { x: 2, y: 6 }
    ],
    obstacles: [{ x: 4, y: 4, type: "wall" }],
    enemies: [],
    title: {
      ru: "2. Защитный периметр маяков",
      ro: "2. Perimetrul de protecție",
      en: "2. Protective Beacon Perimeter"
    },
    description: {
      ru: "Начертите замкнутый квадрат 4×4 вокруг центрального реактора (4, 4), соединив все 4 энерго-маяка: (2,2) → (6,2) → (6,6) → (2,6) → (2,2).",
      ro: "Desenați un pătrat închis 4×4 unind cele 4 balize energetice.",
      en: "Draw a closed 4×4 square connecting all 4 energy beacons around the central core."
    },
    hint: {
      ru: "Используйте вложенный цикл `Повтори 4 Раз`!",
      ro: "Folosiți două cicluri `Repeta 4 Ori` imbricate.",
      en: "Use nested `Repeat 4 Times` loops with `Step` and `Rotate`."
    },
    starterCode: `Begin
  Repeat \`4' Times
    Repeat \`4' Times
      Step
    End Repeat
    Rotate
  End Repeat
End`
  },

  {
    id: "kng-q3",
    interpreter: "kng",
    difficulty: "Средний",
    parSteps: 14,
    parLines: 19,
    gridSize: 8,
    heroStart: { x: 2, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 7, y: 7 },
    letters: [],
    targetLetters: [],
    requiredBeacons: [
      { x: 2, y: 2 },
      { x: 7, y: 2 },
      { x: 7, y: 7 }
    ],
    obstacles: [
      { x: 4, y: 2, type: "spike" },
      { x: 7, y: 5, type: "spike" }
    ],
    enemies: [
      {
        id: "eraser-1",
        type: "eraser",
        name: "Жук-Ластик",
        x: 5,
        y: 5,
        dx: 0,
        dy: -1,
        minX: 5,
        maxX: 5,
        minY: 2,
        maxY: 6
      }
    ],
    title: {
      ru: "3. Наперегонки с Жуком-Ластиком",
      ro: "3. Cursa cu Gândacul-Radieră",
      en: "3. Outrunning the Eraser Bug"
    },
    description: {
      ru: "Соедините маяки (2,2) → (7,2) → (7,7), перепрыгивая шипы и не сталкиваясь с Жуком-Ластиком, патрулирующим вертикаль X=5!",
      ro: "Uniți balizele (2,2) → (7,2) → (7,7), sărind peste țepi și evitând Gândacul-Radieră!",
      en: "Connect beacons (2,2) → (7,2) → (7,7), jumping over spikes and avoiding the patrolling Eraser Bug!"
    },
    hint: {
      ru: "Вынесите проход одной стороны в процедуру `SafeLine`!",
      ro: "Folosiți o procedură `SafeLine` pentru fiecare latură.",
      en: "Use a `SafeLine` procedure checking for both enemies and hazards."
    },
    starterCode: `Procedure \`SafeLine'
  Repeat \`4' Times
    If IsEnemyAhead Then
      Wait
    End If
    If IsHazard Then
      Jump
    Else
      Step
    End If
  End Repeat
End Procedure

Begin
  Call \`SafeLine'
  Rotate
  Call \`SafeLine'
End`
  },

  {
    id: "kng-q4",
    interpreter: "kng",
    difficulty: "Эксперт",
    parSteps: 26,
    parLines: 9,
    gridSize: 8,
    heroStart: { x: 2, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 2, y: 2 },
    letters: [],
    targetLetters: [],
    requiredBeacons: [
      { x: 2, y: 2 },
      { x: 7, y: 2 },
      { x: 7, y: 7 },
      { x: 2, y: 7 }
    ],
    obstacles: [],
    enemies: [
      {
        id: "eraser-boss",
        type: "eraser",
        name: "Вирус-Ластик",
        x: 4,
        y: 4,
        dx: 1,
        dy: 0,
        minX: 4,
        maxX: 5,
        minY: 4,
        maxY: 5
      }
    ],
    title: {
      ru: "4. Ловушка контура: Захват Вируса",
      ro: "4. Capcana conturului: Capturarea Virusului",
      en: "4. Contour Trap: Capturing the Eraser"
    },
    description: {
      ru: "Вирус-Ластик мечется в центре поля! Очертите вокруг него замкнутый периметр 5×5 по маякам (2,2) → (7,2) → (7,7) → (2,7) → (2,2), чтобы изолировать и обезвредить его!",
      ro: "Izolați Virusul-Radieră desenând un perimetru închis 5×5 prin toate balizele!",
      en: "Enclose the Eraser Virus inside a closed 5×5 perimeter across all four corner beacons to neutralize it!"
    },
    hint: {
      ru: "4 стороны по 5 шагов с поворотом на каждом углу замкнут контур и обезвредят врага внутри!",
      ro: "4 laturi a câte 5 pași cu rotire la fiecare colț.",
      en: "4 sides of 5 steps each with a Rotate at every corner."
    },
    starterCode: `Begin
  Repeat \`4' Times
    Repeat \`5' Times
      Step
    End Repeat
    Rotate
  End Repeat
End`
  },

  // =========================================================================
  // 🐧 ПИНГВИН TUX (PENGUIN) — 4 МИССИИ
  // =========================================================================
  {
    id: "tux-q1",
    interpreter: "tux",
    difficulty: "Начинающий",
    parSteps: 10,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 7, y: 4 },
    letters: [{ x: 4, y: 4, char: "T" }],
    targetLetters: [{ x: 7, y: 4, char: "T" }],
    obstacles: [
      { x: 2, y: 4, type: "thin_ice" },
      { x: 3, y: 4, type: "thin_ice" },
      { x: 4, y: 4, type: "thin_ice" },
      { x: 5, y: 4, type: "thin_ice" },
      { x: 6, y: 4, type: "thin_ice" }
    ],
    enemies: [],
    title: {
      ru: "1. Переправа по тонкому льду",
      ro: "1. Traversarea pe gheață subțire",
      en: "1. Thin Ice Crossing"
    },
    description: {
      ru: "Клетки (2, 4)..(6, 4) покрыты тонким льдом, который проваливается в воду сразу после прохода! Пройдите вперёд, поднимите букву 'T' на (4, 4) и выложите её на берег (7, 4).",
      ro: "Celulele (2, 4)..(6, 4) au gheață subțire care se sparge după trecere! Ridicați litera 'T' și lăsați-o la (7, 4).",
      en: "Cells (2, 4) to (6, 4) are Thin Ice that cracks into water after you leave them! Pick 'T' at (4, 4) and Drop it at (7, 4)."
    },
    hint: {
      ru: "Используйте условие `Если Ячейка Содержит Букву Тогда Поднять Конец Если`.",
      ro: "Mergeți doar înainte, ridicați litera când o găsiți și lăsați-o la (7, 4).",
      en: "Move strictly forward; Pick when `Cell Contains Letter`, and Drop at (7, 4)."
    },
    starterCode: `Begin
  Repeat \`6' Times
    Step
    If Cell Contains Letter Then
      Pick
    End If
  End Repeat
  Drop
End`
  },

  {
    id: "tux-q2",
    interpreter: "tux",
    difficulty: "Средний",
    parSteps: 10,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 1, y: 4 },
    letters: [{ x: 5, y: 4, char: "X" }],
    targetLetters: [{ x: 1, y: 4, char: "X" }],
    obstacles: [
      { x: 2, y: 4, type: "thin_ice" },
      { x: 3, y: 4, type: "thin_ice" },
      { x: 4, y: 4, type: "thin_ice" }
    ],
    enemies: [
      {
        id: "drone-1",
        type: "drone",
        name: "Ледяной Дрон",
        x: 7,
        y: 4,
        dx: -1,
        dy: 0,
        minX: 5,
        maxX: 8,
        minY: 4,
        maxY: 4
      }
    ],
    title: {
      ru: "2. Стек телепортации: Побег от Дрона",
      ro: "2. Teleportarea: Evadarea de Dronă",
      en: "2. Memory Teleport: Escape the Ice Drone"
    },
    description: {
      ru: "Тонкий лёд отрезает путь назад, а справа летит Ледяной Дрон! Запомните клетку базы (`Запомнить 'Base'`), заберите 'X' на (5, 4) и мгновенно телепортируйтесь обратно (`Возврат 'Base'`)!",
      ro: "Folosiți `Memorare 'Base'`, ridicați 'X' de la (5, 4), apoi `Intoarcere 'Base'` și `Lasa`!",
      en: "Use `Memorize 'Base'` at (1, 4), walk to (5, 4), `Pick` 'X', and teleport back with `Restore 'Base'`!"
    },
    hint: {
      ru: "Команда `Возврат 'Base'` мгновенно переносит Пингвина в запомненную клетку через полынью!",
      ro: "Comanda `Intoarcere 'Base'` teleportează Pinguinul înapoi la bază.",
      en: "`Restore 'Base'` teleports Tux directly back to (1, 4) over the broken ice!"
    },
    starterCode: `Begin
  { 1. Ставим маяк телепортации на базе (1, 4) }
  Memorize \`Base'

  { 2. Бежим по тонкому льду за артефактом 'X' }
  Repeat \`4' Times
    Step
  End Repeat
  Pick

  { 3. Телепортируемся обратно на базу из-под носа Дрона! }
  Restore \`Base'
  Drop
End`
  },

  {
    id: "tux-q3",
    interpreter: "tux",
    difficulty: "Средний",
    parSteps: 18,
    parLines: 19,
    gridSize: 8,
    heroStart: { x: 1, y: 3, dx: 1, dy: 0 },
    heroGoal: { x: 6, y: 3 },
    letters: [
      { x: 2, y: 3, char: "B" },
      { x: 3, y: 3, char: "A" },
      { x: 4, y: 3, char: "D" },
      { x: 5, y: 3, char: "C" }
    ],
    targetLetters: [
      { x: 2, y: 3, char: "A" },
      { x: 3, y: 3, char: "B" },
      { x: 4, y: 3, char: "C" },
      { x: 5, y: 3, char: "D" }
    ],
    obstacles: [
      { x: 6, y: 1, type: "wall" },
      { x: 6, y: 2, type: "wall" },
      { x: 6, y: 3, type: "gate", word: "ABCD" },
      { x: 6, y: 4, type: "wall" },
      { x: 6, y: 5, type: "wall" },
      { x: 6, y: 6, type: "wall" },
      { x: 6, y: 7, type: "wall" },
      { x: 6, y: 8, type: "wall" }
    ],
    enemies: [],
    title: {
      ru: "3. Шифр Ледяных Ворот (Сортировка пар)",
      ro: "3. Cifrul Porții de Gheață (Sortare)",
      en: "3. Ice Gate Cipher (Alphabetical Sort)"
    },
    description: {
      ru: "Кодовые ворота на (6, 3) откроются, когда буквы в клетках (2,3)..(5,3) будут упорядочены по алфавиту: 'A', 'B', 'C', 'D' (сейчас там 'B', 'A', 'D', 'C').",
      ro: "Ordonează alfabetic literele 'B', 'A', 'D', 'C' în 'A', 'B', 'C', 'D' folosind Ridica, Schimb și Lasa!",
      en: "Sort the letters 'B', 'A', 'D', 'C' at (2,3)..(5,3) into 'A', 'B', 'C', 'D' using Pick, Swap, and Drop to unlock the Ice Gate at (6, 3)!"
    },
    hint: {
      ru: "Процедура `SwapPair` меняет местами две соседние буквы с помощью `Запомнить`, `Поднять`, `Обменять` и `Возврат`!",
      ro: "Folosiți procedura `SwapPair` pentru a inversa două litere vecine.",
      en: "Use the `SwapPair` procedure twice to swap (B,A) and (D,C)."
    },
    starterCode: `Procedure \`SwapPair'
  Memorize \`P'
  Pick
  Step
  Swap
  Restore \`P'
  Drop
  Forget \`P'
  Step
End Procedure

Begin
  Step
  Call \`SwapPair'
  Step
  Call \`SwapPair'
  Step
End`
  },

  {
    id: "tux-q4",
    interpreter: "tux",
    difficulty: "Эксперт",
    parSteps: 20,
    parLines: 22,
    gridSize: 8,
    heroStart: { x: 1, y: 1, dx: 1, dy: 0 },
    heroGoal: { x: 1, y: 1 },
    letters: [
      { x: 4, y: 1, char: "K" },
      { x: 4, y: 5, char: "E" }
    ],
    targetLetters: [
      { x: 1, y: 1, char: "E" },
      { x: 2, y: 1, char: "K" }
    ],
    obstacles: [
      { x: 3, y: 1, type: "thin_ice" },
      { x: 4, y: 2, type: "thin_ice" },
      { x: 4, y: 3, type: "thin_ice" },
      { x: 4, y: 4, type: "thin_ice" }
    ],
    enemies: [
      {
        id: "drone-alpha",
        type: "drone",
        name: "Дрон-Альфа",
        x: 7,
        y: 5,
        dx: -1,
        dy: 0,
        minX: 4,
        maxX: 8,
        minY: 5,
        maxY: 5
      }
    ],
    title: {
      ru: "4. Операция «Айсберг»: Двойной стек памяти",
      ro: "4. Operațiunea «Aisberg»: Stiva dublă",
      en: "4. Operation Iceberg: Dual Memory Stack"
    },
    description: {
      ru: "Финальная миссия Пингвина! Запомните две точки на базе: (1,1) и (2,1) в стек 'Home'. Соберите буквы 'K' (4,1) и 'E' (4,5) по тонкому льду и доставьте обе на базу с помощью LIFO-стека!",
      ro: "Memorați (1,1) și (2,1) în stiva 'Home', colectați 'K' și 'E' de pe gheața subțire și teleportați-le la bază!",
      en: "Push both (1,1) and (2,1) onto memory stack 'Home', collect 'K' (4,1) and 'E' (4,5) across thin ice, and teleport them back!"
    },
    hint: {
      ru: "Стек `Home` работает по принципу LIFO: первый `Возврат 'Home'` вернёт на (2,1), а после `Забыть 'Home'` следующий `Возврат 'Home'` вернёт на (1,1)!",
      ro: "Stiva LIFO: `Intoarcere 'Home'` revine la (2,1), iar după `Uitare 'Home'` revine la (1,1).",
      en: "LIFO stack: first `Restore 'Home'` goes to (2,1); after `Forget 'Home'`, the next `Restore 'Home'` goes to (1,1)!"
    },
    starterCode: `Begin
  { Запоминаем (1, 1) и (2, 1) в стек 'Home' }
  Memorize \`Home'
  Step
  Memorize \`Home'

  { Идём за первой буквой 'K' на (4, 1) }
  Step
  Step
  Memorize \`Mid'
  Pick

  { Телепортируемся на вершину стека 'Home' -> (2, 1) и кладём 'K' }
  Restore \`Home'
  Drop
  Forget \`Home'

  { Возвращаемся на (4, 1), поворачиваем вниз и идём за 'E' на (4, 5) }
  Restore \`Mid'
  Rotate
  Repeat \`4' Times
    Step
  End Repeat
  Pick

  { Телепортируемся на (1, 1) и кладём 'E' }
  Restore \`Home'
  Drop
End`
  }
];
