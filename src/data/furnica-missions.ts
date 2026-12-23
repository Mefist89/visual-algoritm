import { QuestMission } from "../core/types";

const wallCol = (x: number, yFrom: number, yTo: number, skip: number[] = []) => {
  const out: Array<{ x: number; y: number; type: "wall" }> = [];
  for (let y = yFrom; y <= yTo; y++) {
    if (!skip.includes(y)) out.push({ x, y, type: "wall" });
  }
  return out;
};

const wallRow = (y: number, xFrom: number, xTo: number, skip: number[] = []) => {
  const out: Array<{ x: number; y: number; type: "wall" }> = [];
  for (let x = xFrom; x <= xTo; x++) {
    if (!skip.includes(x)) out.push({ x, y, type: "wall" });
  }
  return out;
};

export const FURNICA_MISSIONS: QuestMission[] = [
  // =========================================================================
  // ЭТАП 1: УРОВНИ 1–20 (БЕЗ ПРОТИВНИКОВ — ОТКРЫТЫ СРАЗУ ПРИ ВХОДЕ)
  // =========================================================================

  {
    id: "ant-q1",
    interpreter: "ant",
    stage: 1,
    difficulty: "Начинающий",
    parSteps: 15,
    parLines: 12,
    gridSize: 8,
    heroStart: { x: 1, y: 1, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 8 },
    letters: [{ x: 3, y: 1, char: "A" }],
    targetLetters: [{ x: 7, y: 1, char: "A" }],
    obstacles: wallCol(4, 2, 7),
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
      ru: "Сделайте 5 шагов Вправо (буква 'A' встанет на 7, 1), затем спуститесь вниз до края и сделайте 2 шага Вправо!",
      ro: "Faceți 5 pași Dreapta (litera 'A' ajunge la 7, 1), coborâți până la margine și faceți 2 pași Dreapta!",
      en: "Move Right 5 times (placing 'A' at 7, 1), move Down to the bottom border, then Right twice!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`5' Times
    Right
  End Repeat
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
    stage: 1,
    difficulty: "Начинающий",
    parSteps: 8,
    parLines: 6,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [{ x: 3, y: 4, char: "B" }],
    targetLetters: [],
    obstacles: [...wallCol(5, 1, 8, [4]), { x: 5, y: 4, type: "pit" }],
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
      en: "Move Right until you push 'B' into the water and cross the newly built bridge."
    },
    starterCode: "",
    solutionCode: `Begin
  While Not IsBorder Do
    Right
  End While
End`
  },

  {
    id: "ant-q3",
    interpreter: "ant",
    stage: 1,
    difficulty: "Начинающий",
    parSteps: 12,
    parLines: 13,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 6 },
    letters: [{ x: 2, y: 2, char: "K" }],
    targetLetters: [],
    obstacles: [
      { x: 5, y: 2, type: "plate", keyChar: "K" },
      ...wallCol(6, 1, 8, [6]),
      { x: 6, y: 6, type: "door", keyChar: "K" }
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
      ru: "Сделайте 3 шага Вправо (ключ 'K' встанет на плиту 5,2), затем 4 шага Вниз и 4 шага Вправо.",
      ro: "3 pași Dreapta, 4 pași Jos, 4 pași Dreapta.",
      en: "3 steps Right (places 'K' on plate 5,2), 4 steps Down, 4 steps Right."
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`3' Times
    Right
  End Repeat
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
    stage: 1,
    difficulty: "Начинающий",
    parSteps: 14,
    parLines: 9,
    gridSize: 8,
    heroStart: { x: 1, y: 1, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 8 },
    letters: [],
    targetLetters: [],
    obstacles: [...wallRow(2, 1, 7), ...wallCol(7, 2, 8)],
    enemies: [],
    title: {
      ru: "4. Прямой коридор",
      ro: "4. Culoarul în unghi",
      en: "4. Corner Corridor"
    },
    description: {
      ru: "Пройдите по узкому Г-образному каменному коридору от старта (1, 1) до правого верхнего угла, а затем вниз к муравейнику (8, 8).",
      ro: "Mergeți prin culoarul de piatră de la (1, 1) până în colțul din dreapta sus, apoi coborâți la ținta (8, 8).",
      en: "Walk along the L-shaped stone corridor from (1, 1) to the top-right corner, then down to the anthill at (8, 8)."
    },
    hint: {
      ru: "Используйте два цикла `Повтори 7 Раз` (Вправо, затем Вниз) или `Пока Не Край Делай`!",
      ro: "Folosiți două cicluri `Repeta 7 Ori` (Dreapta, apoi Jos) sau `Cat Nu EMargine`!",
      en: "Use two `Repeat 7 Times` loops (Right, then Down) or `While Not IsBorder`!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`7' Times
    Right
  End Repeat
  Repeat \`7' Times
    Down
  End Repeat
End`
  },

  {
    id: "ant-q5",
    interpreter: "ant",
    stage: 1,
    difficulty: "Начинающий",
    parSteps: 26,
    parLines: 17,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 6 },
    letters: [],
    targetLetters: [],
    obstacles: [...wallRow(3, 1, 7), ...wallRow(5, 2, 8)],
    enemies: [],
    title: {
      ru: "5. Змейка в лабиринте",
      ro: "5. Labirintul șarpe",
      en: "5. Serpent Maze"
    },
    description: {
      ru: "Пройдите змейкой между двумя длинными каменными стенами: сначала вправо до края, спуститесь на 2 клетки, пройдите влево до края, снова вниз и вправо к (8, 6).",
      ro: "Treceți în zig-zag printre cele două ziduri: Dreapta până la margine, 2 pași Jos, Stanga până la margine, 2 pași Jos și Dreapta la (8, 6).",
      en: "Navigate the S-shaped stone corridors: Right to the edge, Down 2, Left to the edge, Down 2, then Right to (8, 6)."
    },
    hint: {
      ru: "Чередуйте `Повтори 7 Раз` (Вправо / Влево / Вправо) с двумя шагами `Вниз` между ними.",
      ro: "Alternați `Repeta 7 Ori` (Dreapta / Stanga / Dreapta) cu câte 2 pași `Jos`.",
      en: "Alternate `Repeat 7 Times` (Right / Left / Right) with two `Down` moves between corridors."
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`7' Times
    Right
  End Repeat
  Down
  Down
  Repeat \`7' Times
    Left
  End Repeat
  Down
  Down
  Repeat \`7' Times
    Right
  End Repeat
End`
  },

  {
    id: "ant-q6",
    interpreter: "ant",
    stage: 1,
    difficulty: "Начинающий",
    parSteps: 13,
    parLines: 11,
    gridSize: 8,
    heroStart: { x: 2, y: 1, dx: 0, dy: 1 },
    heroGoal: { x: 7, y: 7 },
    letters: [{ x: 2, y: 2, char: "M" }],
    targetLetters: [{ x: 2, y: 7, char: "M" }],
    obstacles: wallCol(4, 1, 5),
    enemies: [],
    title: {
      ru: "6. Доставка по вертикали",
      ro: "6. Livrare pe verticală",
      en: "6. Vertical Cargo Drop"
    },
    description: {
      ru: "Толкните букву 'M' строго вниз на метку (2, 7), затем обойдите стену снизу и дойдите до финиша (7, 7).",
      ro: "Împingeți litera 'M' în jos până pe celula (2, 7), apoi mergeți spre dreapta până la (7, 7).",
      en: "Push letter 'M' straight down onto target (2, 7), then bypass the wall below to reach (7, 7)."
    },
    hint: {
      ru: "Сделайте 5 шагов Вниз (ящик встанет на 2,7, а Муравей на 2,6), затем Вправо, Вниз и ещё 4 раза Вправо!",
      ro: "5 pași Jos, apoi Dreapta, Jos și 4 pași Dreapta!",
      en: "5 steps Down (puts 'M' at 2,7 while Ant is at 2,6), then Right, Down, and 4 steps Right!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`5' Times
    Down
  End Repeat
  Right
  Down
  Repeat \`4' Times
    Right
  End Repeat
End`
  },

  {
    id: "ant-q7",
    interpreter: "ant",
    stage: 1,
    difficulty: "Начинающий",
    parSteps: 14,
    parLines: 16,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 7 },
    letters: [{ x: 2, y: 2, char: "A" }],
    targetLetters: [{ x: 5, y: 6, char: "A" }],
    obstacles: [...wallCol(3, 4, 8), ...wallCol(7, 1, 5)],
    enemies: [],
    title: {
      ru: "7. Угловая доставка",
      ro: "7. Livrare cu ocolire",
      en: "7. Corner Delivery"
    },
    description: {
      ru: "Дотолкайте букву 'A' вправо до столбца X=5, затем зайдите сверху и толкните её вниз на целевую клетку (5, 6), после чего дойдите до (8, 7).",
      ro: "Împingeți litera 'A' spre dreapta până la coloana X=5, apoi ocoliți-o pe sus și împingeți-o în jos la (5, 6), apoi mergeți la (8, 7).",
      en: "Push 'A' right to column X=5, step above it and push it down onto (5, 6), then reach (8, 7)."
    },
    hint: {
      ru: "3 шага Вправо поставят 'A' на (5, 2). Поднимитесь на (4, 1), шагните на (5, 1) и толкните 'A' 4 раза Вниз!",
      ro: "3 pași Dreapta pun 'A' la (5, 2). Urcați la (5, 1) și împingeți 'A' de 4 ori Jos!",
      en: "3 Right puts 'A' at (5, 2). Move Up, Right to (5, 1), push Down 4 times, then head to (8, 7)!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`3' Times
    Right
  End Repeat
  Up
  Right
  Repeat \`4' Times
    Down
  End Repeat
  Right
  Down
  Down
  Right
  Right
End`
  },

  {
    id: "ant-q8",
    interpreter: "ant",
    stage: 1,
    difficulty: "Средний",
    parSteps: 22,
    parLines: 20,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 7 },
    letters: [
      { x: 2, y: 2, char: "A" },
      { x: 2, y: 5, char: "B" }
    ],
    targetLetters: [
      { x: 6, y: 2, char: "A" },
      { x: 6, y: 5, char: "B" }
    ],
    obstacles: [...wallRow(3, 3, 7), ...wallRow(6, 1, 4)],
    enemies: [],
    title: {
      ru: "8. Двойной груз",
      ro: "8. Livrare dublă",
      en: "8. Double Cargo"
    },
    description: {
      ru: "На складе два ящика: 'A' (2, 2) и 'B' (2, 5). Доставьте оба ящика в столбец X=6 — на клетки (6, 2) и (6, 5), затем дойдите до финиша (8, 7).",
      ro: "Aveți două lăzi: 'A' (2, 2) și 'B' (2, 5). Împingeți ambele lăzi pe coloana X=6 la (6, 2) și (6, 5), apoi mergeți la (8, 7).",
      en: "Deliver both crates 'A' and 'B' right to column X=6 at (6, 2) and (6, 5), then reach (8, 7)."
    },
    hint: {
      ru: "Толкните 'A' 4 раза Вправо, вернитесь влево к (1, 2), спуститесь на (1, 5), толкните 'B' 4 раза Вправо и обойдите к (8, 7).",
      ro: "Împingeți 'A' 4 pași Dreapta, reveniți la (1, 5), împingeți 'B' 4 pași Dreapta și mergeți la (8, 7).",
      en: "Push 'A' Right 4 times, backtrack to (1, 5), push 'B' Right 4 times, then move to (8, 7)."
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`4' Times
    Right
  End Repeat
  Repeat \`4' Times
    Left
  End Repeat
  Repeat \`3' Times
    Down
  End Repeat
  Repeat \`4' Times
    Right
  End Repeat
  Down
  Right
  Right
  Down
  Right
End`
  },

  {
    id: "ant-q9",
    interpreter: "ant",
    stage: 1,
    difficulty: "Средний",
    parSteps: 10,
    parLines: 7,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [
      { x: 2, y: 4, char: "A" },
      { x: 5, y: 4, char: "B" }
    ],
    targetLetters: [],
    obstacles: [
      ...wallCol(3, 1, 8, [4]),
      { x: 3, y: 4, type: "pit" },
      ...wallCol(6, 1, 8, [4]),
      { x: 6, y: 4, type: "pit" }
    ],
    enemies: [],
    title: {
      ru: "9. Две переправы",
      ro: "9. Două poduri peste apă",
      en: "9. Twin River Crossings"
    },
    description: {
      ru: "Путь к финишу (8, 4) преграждают две реки с ямами на (3, 4) и (6, 4). Толкните по очереди ящики 'A' и 'B' в воду, построив два моста!",
      ro: "Două râuri blochează drumul la (3, 4) și (6, 4). Împingeți lăzile 'A' și 'B' în apă pentru a construi două poduri până la (8, 4)!",
      en: "Two rivers block the path at (3, 4) and (6, 4). Push crates 'A' and 'B' into the water to build both bridges to (8, 4)!"
    },
    hint: {
      ru: "Цикл `Пока Не Край Делай Вправо` сам протолкнёт оба ящика в ямы и переведёт Муравья через оба моста!",
      ro: "Un singur ciclu `Cat Nu EMargine Executa Dreapta` construiește ambele poduri!",
      en: "A single `While Not IsBorder Do Right` loop builds both bridges and crosses to the finish!"
    },
    starterCode: "",
    solutionCode: `Begin
  While Not IsBorder Do
    Right
  End While
End`
  },

  {
    id: "ant-q10",
    interpreter: "ant",
    stage: 1,
    difficulty: "Средний",
    parSteps: 13,
    parLines: 13,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 4, y: 8 },
    letters: [{ x: 2, y: 2, char: "B" }],
    targetLetters: [],
    obstacles: [...wallRow(5, 1, 8, [4]), { x: 4, y: 5, type: "pit" }],
    enemies: [],
    title: {
      ru: "10. Поворотный мост",
      ro: "10. Podul de la cotitură",
      en: "10. Turning Bridge"
    },
    description: {
      ru: "Яма в горизонтальной стене находится на (4, 5). Сначала толкните ящик 'B' вправо на (4, 2), затем зайдите сверху и столкните его вниз в яму!",
      ro: "Groapa din zidul orizontal este la (4, 5). Împingeți lada 'B' la (4, 2), apoi de sus în jos în groapa (4, 5) și treceți la (4, 8)!",
      en: "The pit in the horizontal wall is at (4, 5). Push crate 'B' right to (4, 2), step above it, push it down into (4, 5), and cross to (4, 8)!"
    },
    hint: {
      ru: "2 шага Вправо -> Вверх -> Вправо -> и затем Вниз до края!",
      ro: "2 pași Dreapta -> Sus -> Dreapta -> apoi Jos până la margine!",
      en: "2 Right -> Up -> Right -> then Down until border!"
    },
    starterCode: "",
    solutionCode: `Begin
  Right
  Right
  Up
  Right
  While Not IsBorder Do
    Down
  End While
End`
  },

  {
    id: "ant-q11",
    interpreter: "ant",
    stage: 1,
    difficulty: "Средний",
    parSteps: 16,
    parLines: 15,
    gridSize: 8,
    heroStart: { x: 1, y: 6, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 2 },
    letters: [{ x: 2, y: 6, char: "K" }],
    targetLetters: [],
    obstacles: [
      { x: 4, y: 6, type: "plate", keyChar: "K" },
      ...wallCol(6, 1, 8, [2]),
      { x: 6, y: 2, type: "door", keyChar: "K" }
    ],
    enemies: [],
    title: {
      ru: "11. Скрытый ключ",
      ro: "11. Cheia ascunsă",
      en: "11. Hidden Key"
    },
    description: {
      ru: "Дверь наверху на (6, 2) закрыта. Толкните ключ 'K' на плиту (4, 6), поднимитесь на строку Y=2 и пройдите через открывшуюся дверь к (8, 2).",
      ro: "Poarta de sus (6, 2) este încuiată. Împingeți cheia 'K' pe placa (4, 6), urcați pe rândul Y=2 și treceți prin poartă la (8, 2).",
      en: "The upper door at (6, 2) is locked. Push key 'K' onto plate (4, 6), climb up to row Y=2, and cross to (8, 2)."
    },
    hint: {
      ru: "2 шага Вправо (ключ на плите), затем 4 шага Вверх и 5 шагов Вправо!",
      ro: "2 pași Dreapta, 4 pași Sus, apoi 5 pași Dreapta!",
      en: "2 Right (unlocks door), 4 Up, then 5 Right!"
    },
    starterCode: "",
    solutionCode: `Begin
  Right
  Right
  Repeat \`4' Times
    Up
  End Repeat
  Repeat \`5' Times
    Right
  End Repeat
End`
  },

  {
    id: "ant-q12",
    interpreter: "ant",
    stage: 1,
    difficulty: "Средний",
    parSteps: 20,
    parLines: 17,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 7 },
    letters: [
      { x: 2, y: 2, char: "A" },
      { x: 5, y: 4, char: "B" }
    ],
    targetLetters: [],
    obstacles: [
      { x: 3, y: 2, type: "plate", keyChar: "A" },
      ...wallCol(4, 1, 8, [4]),
      { x: 4, y: 4, type: "door", keyChar: "A" },
      { x: 6, y: 4, type: "plate", keyChar: "B" },
      ...wallCol(7, 1, 8, [7]),
      { x: 7, y: 7, type: "door", keyChar: "B" }
    ],
    enemies: [],
    title: {
      ru: "12. Два замка",
      ro: "12. Două lacăte",
      en: "12. Dual Locks"
    },
    description: {
      ru: "Последовательно откройте две кодовые двери! Сначала ключом 'A' откройте дверь (4, 4), пройдите за стену, нажмите ключом 'B' плиту (6, 4) и дойдите до (8, 7).",
      ro: "Deschideți pe rând două porți! Mai întâi deschideți poarta (4, 4) cu cheia 'A', treceți dincolo, împingeți 'B' pe placa (6, 4) și mergeți la (8, 7).",
      en: "Unlock two doors in sequence! Use key 'A' to open door (4, 4), pass through, push 'B' onto plate (6, 4) to unlock (7, 7), and reach (8, 7)."
    },
    hint: {
      ru: "1 шаг Вправо ('A' на плите 3,2), затем 2 Вниз, 3 Вправо ('B' на плите 6,4), 3 Вниз и 3 Вправо!",
      ro: "Dreapta ('A' pe 3,2), 2 Jos, 3 Dreapta ('B' pe 6,4), 3 Jos, 3 Dreapta!",
      en: "Right ('A' to 3,2), Down 2, Right 3 ('B' to 6,4), Down 3, Right 3!"
    },
    starterCode: "",
    solutionCode: `Begin
  Right
  Down
  Down
  Repeat \`3' Times
    Right
  End Repeat
  Repeat \`3' Times
    Down
  End Repeat
  Repeat \`3' Times
    Right
  End Repeat
End`
  },

  {
    id: "ant-q13",
    interpreter: "ant",
    stage: 1,
    difficulty: "Средний",
    parSteps: 14,
    parLines: 13,
    gridSize: 8,
    heroStart: { x: 1, y: 3, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 6 },
    letters: [
      { x: 2, y: 3, char: "B" },
      { x: 5, y: 3, char: "K" }
    ],
    targetLetters: [],
    obstacles: [
      ...wallCol(3, 1, 8, [3]),
      { x: 3, y: 3, type: "pit" },
      { x: 6, y: 3, type: "plate", keyChar: "K" },
      ...wallCol(7, 1, 8, [6]),
      { x: 7, y: 6, type: "door", keyChar: "K" }
    ],
    enemies: [],
    title: {
      ru: "13. Мост к ключу",
      ro: "13. Podul către cheie",
      en: "13. Bridge to the Key"
    },
    description: {
      ru: "Сначала столкните ящик 'B' в яму (3, 3), перейдите по мосту, надвиньте ключ 'K' на плиту (6, 3), чтобы открыть дверь (7, 6), и доберитесь до (8, 6).",
      ro: "Împingeți lada 'B' în groapa (3, 3), treceți podul, împingeți cheia 'K' pe placa (6, 3) și mergeți prin poarta (7, 6) la (8, 6).",
      en: "Push 'B' into pit (3, 3), cross the bridge, push key 'K' onto plate (6, 3) to unlock (7, 6), and finish at (8, 6)."
    },
    hint: {
      ru: "4 шага Вправо построят мост и сразу поставят ключ 'K' на плиту (6, 3)! Затем 3 Вниз и 3 Вправо.",
      ro: "4 pași Dreapta construiesc podul și pun cheia 'K' pe placă! Apoi 3 Jos și 3 Dreapta.",
      en: "4 Right builds the bridge AND pushes 'K' onto plate (6, 3)! Then 3 Down and 3 Right."
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`4' Times
    Right
  End Repeat
  Repeat \`3' Times
    Down
  End Repeat
  Repeat \`3' Times
    Right
  End Repeat
End`
  },

  {
    id: "ant-q14",
    interpreter: "ant",
    stage: 1,
    difficulty: "Средний",
    parSteps: 30,
    parLines: 20,
    gridSize: 8,
    heroStart: { x: 1, y: 1, dx: 1, dy: 0 },
    heroGoal: { x: 5, y: 4 },
    letters: [],
    targetLetters: [],
    obstacles: [
      ...wallRow(2, 1, 6),
      ...wallCol(6, 2, 6),
      ...wallRow(6, 3, 6),
      ...wallCol(3, 4, 6),
      ...wallRow(4, 3, 4)
    ],
    enemies: [],
    title: {
      ru: "14. Лабиринт-спираль",
      ro: "14. Labirintul spirală",
      en: "14. Spiral Labyrinth"
    },
    description: {
      ru: "Пройдите по закрученной каменной спирали от входа (1, 1) до самого центра лабиринта на клетку (5, 4).",
      ro: "Parcurgeți spirala de piatră de la (1, 1) până în centrul labirintului la (5, 4).",
      en: "Follow the stone spiral inward from (1, 1) all the way to the center at (5, 4)."
    },
    hint: {
      ru: "Двигайтесь вдоль каждой стены до упора (`Пока Не Край Делай`), поворачивая по часовой стрелке: Вправо → Вниз → Влево → Вверх → Вправо!",
      ro: "Mergeți de-a lungul fiecărui perete (`Cat Nu EMargine`) în sensul acelor de ceasornic: Dreapta → Jos → Stanga → Sus → Dreapta!",
      en: "Follow each corridor with `While Not IsBorder Do`: Right → Down → Left → Up → Right → Down → Left!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`7' Times
    Right
  End Repeat
  Repeat \`7' Times
    Down
  End Repeat
  Repeat \`6' Times
    Left
  End Repeat
  Repeat \`5' Times
    Up
  End Repeat
  Repeat \`3' Times
    Right
  End Repeat
  Down
End`
  },

  {
    id: "ant-q15",
    interpreter: "ant",
    stage: 1,
    difficulty: "Средний",
    parSteps: 30,
    parLines: 22,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 6 },
    letters: [
      { x: 2, y: 2, char: "A" },
      { x: 2, y: 4, char: "N" },
      { x: 2, y: 6, char: "T" }
    ],
    targetLetters: [
      { x: 5, y: 2, char: "A" },
      { x: 5, y: 4, char: "N" },
      { x: 5, y: 6, char: "T" }
    ],
    obstacles: [...wallRow(3, 2, 6), ...wallRow(5, 2, 6)],
    enemies: [],
    title: {
      ru: "15. Склад букв: слово ANT",
      ro: "15. Depozitul de litere: ANT",
      en: "15. Letter Warehouse: ANT"
    },
    description: {
      ru: "Выстройте слово 'ANT' по вертикали в столбце X=5! Дотолкайте 'A' на (5, 2), 'N' на (5, 4) и 'T' на (5, 6), затем перейдите к муравейнику (8, 6).",
      ro: "Formați cuvântul 'ANT' pe coloana X=5: împingeți 'A' la (5, 2), 'N' la (5, 4), 'T' la (5, 6), apoi mergeți la (8, 6).",
      en: "Align the word 'ANT' in column X=5: push 'A' to (5, 2), 'N' to (5, 4), 'T' to (5, 6), then walk to (8, 6)."
    },
    hint: {
      ru: "Удобно вынести доставку одного ящика и возврат в процедуру `PushRow`! После 'T' просто обойдите стену к (8, 6).",
      ro: "Creați o procedură `PushRow` pentru a împinge o ladă 3 pași Dreapta și a reveni la stânga!",
      en: "Create a `PushRow` procedure to push 3 Right and return Left, then bypass the wall to (8, 6)."
    },
    starterCode: "",
    solutionCode: `Procedure \`PushRow'
  Repeat \`3' Times
    Right
  End Repeat
  Repeat \`3' Times
    Left
  End Repeat
  Down
  Down
End Procedure

Begin
  Call \`PushRow'
  Call \`PushRow'
  Repeat \`3' Times
    Right
  End Repeat
  Down
  Repeat \`4' Times
    Right
  End Repeat
  Up
End`
  },

  {
    id: "ant-q16",
    interpreter: "ant",
    stage: 1,
    difficulty: "Средний",
    parSteps: 15,
    parLines: 9,
    gridSize: 8,
    heroStart: { x: 1, y: 1, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 8 },
    letters: [],
    targetLetters: [],
    obstacles: [
      { x: 3, y: 1, type: "wall" },
      { x: 4, y: 2, type: "wall" },
      { x: 5, y: 3, type: "wall" },
      { x: 6, y: 4, type: "wall" },
      { x: 7, y: 5, type: "wall" },
      { x: 8, y: 6, type: "wall" },
      { x: 1, y: 2, type: "wall" },
      { x: 2, y: 3, type: "wall" },
      { x: 3, y: 4, type: "wall" },
      { x: 4, y: 5, type: "wall" },
      { x: 5, y: 6, type: "wall" },
      { x: 6, y: 7, type: "wall" },
      { x: 7, y: 8, type: "wall" }
    ],
    enemies: [],
    title: {
      ru: "16. Лестница из стен",
      ro: "16. Scara de piatră",
      en: "16. Stone Staircase"
    },
    description: {
      ru: "Спуститесь по узкой диагональной каменной лестнице от (1, 1) до (8, 8). Идеальная задача для одного короткого цикла!",
      ro: "Coborâți pe scara diagonală îngustă de la (1, 1) la (8, 8) folosind un singur ciclu scurt!",
      en: "Descend the narrow diagonal stone staircase from (1, 1) to (8, 8) with a single compact loop!"
    },
    hint: {
      ru: "Повторите 7 раз пару команд: `Вправо` и `Вниз`!",
      ro: "Repetați de 7 ori perechea de comenzi: `Dreapta` și `Jos`!",
      en: "Repeat `Right` then `Down` 7 times!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`7' Times
    Right
    Down
  End Repeat
End`
  },

  {
    id: "ant-q17",
    interpreter: "ant",
    stage: 1,
    difficulty: "Сложный",
    parSteps: 18,
    parLines: 15,
    gridSize: 8,
    heroStart: { x: 1, y: 3, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 6 },
    letters: [
      { x: 2, y: 3, char: "B" },
      { x: 5, y: 4, char: "K" }
    ],
    targetLetters: [],
    obstacles: [
      ...wallCol(3, 1, 8, [3]),
      { x: 3, y: 3, type: "pit" },
      { x: 5, y: 6, type: "plate", keyChar: "K" },
      ...wallCol(7, 1, 8, [6]),
      { x: 7, y: 6, type: "door", keyChar: "K" }
    ],
    enemies: [],
    title: {
      ru: "17. Ключ за рекой",
      ro: "17. Cheia de peste râu",
      en: "17. Key Across the River"
    },
    description: {
      ru: "Постройте мост на (3, 3) с помощью ящика 'B', перейдите реку, затем толкните ключ 'K' вниз с (5, 4) на плиту (5, 6), чтобы открыть дверь (7, 6) и выйти на (8, 6).",
      ro: "Construiți podul la (3, 3) cu 'B', treceți râul, împingeți cheia 'K' în jos pe placa (5, 6) și treceți prin poarta (7, 6) la (8, 6).",
      en: "Bridge pit (3, 3) with 'B', cross the river, push key 'K' down onto plate (5, 6) to open door (7, 6), and finish at (8, 6)."
    },
    hint: {
      ru: "4 шага Вправо приведут на (5, 3) прямо над ключом 'K'. Сделайте 2 шага Вниз, затем Вправо, Вниз и 2 Вправо!",
      ro: "4 Dreapta vă duc la (5, 3) deasupra cheii 'K'. Apoi 2 Jos, Dreapta, Jos și 2 Dreapta!",
      en: "4 Right lands at (5, 3) right above 'K'. Push Down 2 times, then Right, Down, Right 2!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`4' Times
    Right
  End Repeat
  Down
  Down
  Right
  Down
  Right
  Right
End`
  },

  {
    id: "ant-q18",
    interpreter: "ant",
    stage: 1,
    difficulty: "Сложный",
    parSteps: 12,
    parLines: 7,
    gridSize: 10,
    heroStart: { x: 1, y: 5, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 5 },
    letters: [
      { x: 2, y: 5, char: "A" },
      { x: 5, y: 5, char: "B" },
      { x: 8, y: 5, char: "C" }
    ],
    targetLetters: [],
    obstacles: [
      ...wallCol(3, 1, 10, [5]),
      { x: 3, y: 5, type: "pit" },
      ...wallCol(6, 1, 10, [5]),
      { x: 6, y: 5, type: "pit" },
      ...wallCol(9, 1, 10, [5]),
      { x: 9, y: 5, type: "pit" }
    ],
    enemies: [],
    title: {
      ru: "18. Тройной мост (10×10)",
      ro: "18. Triplul pod (10×10)",
      en: "18. Triple Bridge (10×10)"
    },
    description: {
      ru: "Большое поле 10×10! Три водные преграды на X=3, X=6 и X=9 отделяют вас от финиша (10, 5). Постройте три моста из ящиков 'A', 'B' и 'C'!",
      ro: "Tablă mare 10×10! Trei râuri la X=3, X=6 și X=9 vă despart de (10, 5). Construiți 3 poduri cu lăzile 'A', 'B' și 'C'!",
      en: "Large 10×10 map! Three water rivers at X=3, X=6, and X=9 block the way to (10, 5). Bridge all three using 'A', 'B', and 'C'!"
    },
    hint: {
      ru: "Все три ящика и три ямы на одной линии — цикл `Пока Не Край Делай Вправо` справится за 9 шагов!",
      ro: "Toate cele trei lăzi sunt pe aceeași linie — `Cat Nu EMargine Executa Dreapta` rezolvă totul!",
      en: "All three crates and pits are aligned — `While Not IsBorder Do Right` solves the whole crossing!"
    },
    starterCode: "",
    solutionCode: `Begin
  While Not IsBorder Do
    Right
  End While
End`
  },

  {
    id: "ant-q19",
    interpreter: "ant",
    stage: 1,
    difficulty: "Сложный",
    parSteps: 22,
    parLines: 19,
    gridSize: 10,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 8 },
    letters: [
      { x: 2, y: 2, char: "K" },
      { x: 5, y: 5, char: "B" },
      { x: 7, y: 6, char: "M" }
    ],
    targetLetters: [],
    obstacles: [
      { x: 3, y: 2, type: "plate", keyChar: "K" },
      ...wallCol(4, 1, 10, [5]),
      { x: 4, y: 5, type: "door", keyChar: "K" },
      ...wallCol(6, 1, 10, [5]),
      { x: 6, y: 5, type: "pit" },
      { x: 7, y: 8, type: "plate", keyChar: "M" },
      ...wallCol(9, 1, 10, [8]),
      { x: 9, y: 8, type: "door", keyChar: "M" }
    ],
    enemies: [],
    title: {
      ru: "19. Кодовый лабиринт (10×10)",
      ro: "19. Labirintul codat (10×10)",
      en: "19. Code Labyrinth (10×10)"
    },
    description: {
      ru: "Комбинация всех механизмов! Откройте дверь 'K' (4, 5), постройте мост через яму (6, 5) ящиком 'B', толкните ключ 'M' вниз на плиту (7, 8) и выйдите через дверь (9, 8) к (10, 8).",
      ro: "Combinație de mecanisme! Deschideți poarta 'K' (4, 5), faceți pod la (6, 5) cu 'B', împingeți cheia 'M' în jos pe placa (7, 8) și ieșiți la (10, 8).",
      en: "Combine every mechanism! Unlock door 'K' (4, 5), bridge pit (6, 5) with 'B', push key 'M' down onto plate (7, 8), and exit via (9, 8) to (10, 8)."
    },
    hint: {
      ru: "Вправо ('K' на 3,2) → 3 Вниз → 5 Вправо (через дверь и мост на 7,5) → 2 Вниз ('M' на 7,8) → Вправо, Вниз, 2 Вправо!",
      ro: "Dreapta ('K') → 3 Jos → 5 Dreapta (pod la 6,5, ajungeți la 7,5) → 2 Jos ('M' pe 7,8) → Dreapta, Jos, 2 Dreapta!",
      en: "Right ('K') → Down 3 → Right 5 (crosses bridge to 7,5) → Down 2 ('M' to 7,8) → Right, Down, Right 2!"
    },
    starterCode: "",
    solutionCode: `Begin
  Right
  Repeat \`3' Times
    Down
  End Repeat
  Repeat \`5' Times
    Right
  End Repeat
  Down
  Down
  Right
  Down
  Right
  Right
End`
  },

  {
    id: "ant-q20",
    interpreter: "ant",
    stage: 1,
    difficulty: "Экзамен Этапа 1",
    parSteps: 26,
    parLines: 22,
    gridSize: 10,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 9 },
    letters: [
      { x: 2, y: 2, char: "B" },
      { x: 5, y: 2, char: "K" },
      { x: 7, y: 6, char: "A" }
    ],
    targetLetters: [
      { x: 6, y: 2, char: "K" },
      { x: 9, y: 6, char: "A" }
    ],
    obstacles: [
      ...wallCol(3, 1, 10, [2]),
      { x: 3, y: 2, type: "pit" },
      { x: 6, y: 2, type: "plate", keyChar: "K" },
      ...wallCol(7, 1, 5),
      ...wallRow(5, 4, 7, [5]),
      ...wallCol(8, 7, 10, [9]),
      { x: 8, y: 9, type: "door", keyChar: "K" }
    ],
    enemies: [],
    title: {
      ru: "20. Экзамен Этапа 1: Великая переправа",
      ro: "20. Examen Etapa 1: Marea trecere",
      en: "20. Stage 1 Exam: Grand Crossing"
    },
    description: {
      ru: "Финальная миссия Этапа 1! Постройте мост 'B' (3, 2), нажмите ключ 'K' на плиту (6, 2), спуститесь в зал (Y=6), доставьте груз 'A' на метку (9, 6) и выйдите через дверь (8, 9) на (10, 9). Победа откроет уровни 21–40 с врагами!",
      ro: "Misiunea finală a Etapei 1! Construiți podul 'B' (3, 2), activați placa 'K' (6, 2), coborâți pe Y=6, livrați 'A' la (9, 6) și treceți prin poarta (8, 9) la (10, 9). Victoria deblochează nivelele 21–40 cu inamici!",
      en: "Stage 1 Finale! Build bridge 'B' (3, 2), push key 'K' onto plate (6, 2), descend to row Y=6, deliver 'A' to (9, 6), and exit via door (8, 9) to (10, 9). Winning unlocks Stage 2 (Levels 21–40 with enemies)!"
    },
    hint: {
      ru: "4 Вправо (мост + ключ 'K' на 6,2) → 4 Вниз (на 5,6) → 3 Вправо ('A' встанет на 9,6) → 3 Вниз (на 8,9? Нет, на 7,9!) → 3 Вправо к (10,9)!",
      ro: "4 Dreapta (pod + cheia 'K') → 4 Jos → 3 Dreapta ('A' ajunge la 9,6) → 3 Jos → 2 Dreapta (prin poarta 8,9 la 10,9)!",
      en: "Right 4 (bridge + key 'K') → Down 4 → Right 3 (pushes 'A' to 9,6) → Left 1 → Down 3 → Right 3 to (10,9)!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`4' Times
    Right
  End Repeat
  Repeat \`4' Times
    Down
  End Repeat
  Repeat \`3' Times
    Right
  End Repeat
  Left
  Repeat \`3' Times
    Down
  End Repeat
  Repeat \`3' Times
    Right
  End Repeat
End`
  },

  // =========================================================================
  // ЭТАП 2: УРОВНИ 21–40 (С ПРОТИВНИКАМИ — ОТКРЫВАЮТСЯ ПОСЛЕ МИССИИ 20)
  // =========================================================================

  {
    id: "ant-q21",
    interpreter: "ant",
    stage: 2,
    difficulty: "Враги • Старт",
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
        id: "spider-21",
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
      ru: "21. Патруль Паука-Стража",
      ro: "21. Patrula Păianjenului",
      en: "21. Spider Sentinel Patrol"
    },
    description: {
      ru: "Добро пожаловать на Этап 2! Проход X=4 охраняет Паук-Страж. Переждите врага с помощью сенсора 'Впереди Враг' и команды 'Ждать', затем проскочите к (8, 4)!",
      ro: "Bun venit în Etapa 2! Trecerea X=4 este păzită de un Păianjen! Folosiți condiția 'Inamic In Fata' și comanda 'Asteapta' pentru a trece la (8, 4).",
      en: "Welcome to Stage 2! Column X=4 is guarded by a patrolling Spider! Wait while 'Enemy Ahead' is true using 'Wait', and dash to (8, 4)."
    },
    hint: {
      ru: "Если `Впереди Враг`, выполняйте `Ждать`, иначе двигайтесь `Вправо`!",
      ro: "Dacă `Inamic In Fata` atunci `Asteapta`, altfel `Dreapta`.",
      en: "If `Enemy Ahead` Then `Wait` Else `Right`."
    },
    starterCode: "",
    solutionCode: `Begin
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
    id: "ant-q22",
    interpreter: "ant",
    stage: 2,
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
        id: "spider-22a",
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
        id: "spider-22b",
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
      ru: "22. Двойной патруль Пауков",
      ro: "22. Dublă patrulă de Păianjeni",
      en: "22. Double Spider Patrol"
    },
    description: {
      ru: "Два Паука-Стража перекрывают коридоры X=3 и X=6 в противофазе! Один универсальный цикл с условием 'Впереди Враг' поможет пройти оба рубежа до (8, 4).",
      ro: "Doi Păianjeni păzesc coloanele X=3 și X=6! Un singur ciclu cu condiția 'Inamic In Fata' te va trece de ambele patrule până la (8, 4).",
      en: "Two Spider Sentinels guard columns X=3 and X=6 in opposite phases! One loop with 'Enemy Ahead' gets you safely past both to (8, 4)."
    },
    hint: {
      ru: "Внутри `Пока Не Край Делай` проверяйте `Если Впереди Враг Тогда Ждать Иначе Вправо`.",
      ro: "În `Cat Nu EMargine Executa`, folosește `Daca Inamic In Fata Atunci Asteapta Altfel Dreapta`.",
      en: "Inside `While Not IsBorder Do`, check `If Enemy Ahead Then Wait Else Right`."
    },
    starterCode: "",
    solutionCode: `Begin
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
    id: "ant-q23",
    interpreter: "ant",
    stage: 2,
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
        id: "spider-23",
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
      ru: "23. Баррикада из ящика",
      ro: "23. Baricada din ladă",
      en: "23. Crate Barricade"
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
    starterCode: "",
    solutionCode: `Begin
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
    id: "ant-q24",
    interpreter: "ant",
    stage: 2,
    difficulty: "Сложный",
    parSteps: 14,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [{ x: 2, y: 4, char: "B" }],
    targetLetters: [],
    obstacles: [
      ...wallCol(4, 1, 8, [4]),
      { x: 4, y: 4, type: "pit" },
      { x: 6, y: 1, type: "wall" },
      { x: 6, y: 7, type: "wall" },
      { x: 6, y: 8, type: "wall" }
    ],
    enemies: [
      {
        id: "scorpion-24",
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
      ru: "24. Переправа под охраной Скорпиона",
      ro: "24. Podul păzit de Scorpion",
      en: "24. Scorpion-Guarded Bridge"
    },
    description: {
      ru: "Бронированный Скорпион-Страж охраняет берег сразу за водной ямой! Толкните ящик 'B' в воду на (4, 4), чтобы построить мост, переждите Скорпиона и доберитесь до (8, 4).",
      ro: "Scorpionul blindat păzește malul dincolo de apă! Împinge lada 'B' în apă la (4, 4) pentru a face un pod, așteaptă Scorpionul și treci la (8, 4).",
      en: "The armored Scorpion Guard patrols right past the water pit! Push crate 'B' into (4, 4) to build a bridge, wait past the Scorpion, and reach (8, 4)."
    },
    hint: {
      ru: "Один цикл `Пока Не Край Делай` с проверкой `Впереди Враг` сам протолкнёт блок в воду, построит мост и переждёт Скорпиона!",
      ro: "Un singur ciclu `Cat Nu EMargine` cu `Inamic In Fata` construiește podul și așteaptă Scorpionul!",
      en: "A single `While Not IsBorder` loop checking `Enemy Ahead` builds the bridge and times past the Scorpion!"
    },
    starterCode: "",
    solutionCode: `Begin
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
    id: "ant-q25",
    interpreter: "ant",
    stage: 2,
    difficulty: "Сложный",
    parSteps: 18,
    parLines: 20,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 6 },
    letters: [{ x: 2, y: 2, char: "K" }],
    targetLetters: [],
    obstacles: [
      { x: 5, y: 2, type: "plate", keyChar: "K" },
      ...wallCol(6, 1, 8, [6]),
      { x: 6, y: 6, type: "door", keyChar: "K" }
    ],
    enemies: [
      {
        id: "spider-25",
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
        id: "scorpion-25",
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
      ru: "25. Штурм цитадели: Паук и Скорпион",
      ro: "25. Asaltul citadelei: Păianjen și Scorpion",
      en: "25. Citadel Assault: Spider & Scorpion"
    },
    description: {
      ru: "Толкните ключ 'K' на золотую плиту (5, 2), чтобы открыть дверь (6, 6), пересеките горизонтальный патруль Паука на Y=4 и проскочите мимо Скорпиона на X=7 к (8, 6)!",
      ro: "Împinge cheia 'K' pe placa (5, 2) pentru a deschide poarta (6, 6), treci de patrula Păianjenului pe Y=4 și evită Scorpionul pe X=7 până la (8, 6)!",
      en: "Push key 'K' onto plate (5, 2) to unlock door (6, 6), cross the Spider's horizontal patrol on Y=4, and dash past the Scorpion on X=7 to (8, 6)!"
    },
    hint: {
      ru: "3 шага Вправо (ключ на плите), затем 4 шага Вниз (проверяя `Пока Впереди Враг Делай Ждать`), затем цикл Вправо мимо Скорпиона!",
      ro: "3 Dreapta (cheia pe placă), 4 Jos (așteptând Păianjenul), apoi ciclu Dreapta evitând Scorpionul!",
      en: "3 Right (unlocks door), 4 Down (waiting past the Spider), then a Right loop timing past the Scorpion!"
    },
    starterCode: "",
    solutionCode: `Begin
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

  {
    id: "ant-q26",
    interpreter: "ant",
    stage: 2,
    difficulty: "Средний",
    parSteps: 14,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 4, y: 1, dx: 0, dy: 1 },
    heroGoal: { x: 4, y: 8 },
    letters: [],
    targetLetters: [],
    obstacles: [
      { x: 1, y: 3, type: "wall" },
      { x: 8, y: 3, type: "wall" },
      { x: 1, y: 6, type: "wall" },
      { x: 8, y: 6, type: "wall" }
    ],
    enemies: [
      {
        id: "spider-26a",
        type: "patrol",
        name: "Паук-Страж I",
        x: 3,
        y: 3,
        dx: 1,
        dy: 0,
        minX: 2,
        maxX: 7,
        minY: 3,
        maxY: 3
      },
      {
        id: "spider-26b",
        type: "patrol",
        name: "Паук-Страж II",
        x: 6,
        y: 6,
        dx: -1,
        dy: 0,
        minX: 2,
        maxX: 7,
        minY: 6,
        maxY: 6
      }
    ],
    title: {
      ru: "26. Горизонтальная засада",
      ro: "26. Ambuscadă orizontală",
      en: "26. Horizontal Ambush"
    },
    description: {
      ru: "Спуститесь сверху вниз от (4, 1) до (4, 8), пересекая два горизонтальных патруля Пауков на строках Y=3 и Y=6!",
      ro: "Coborâți de la (4, 1) la (4, 8), traversând două patrule orizontale de Păianjeni pe rândurile Y=3 și Y=6!",
      en: "March straight down from (4, 1) to (4, 8), crossing two horizontal Spider patrols on rows Y=3 and Y=6!"
    },
    hint: {
      ru: "Муравей уже смотрит Вниз — используйте `Пока Не Край Делай Если Впереди Враг Тогда Ждать Иначе Вниз`!",
      ro: "Furnica privește deja în jos — folosiți `Cat Nu EMargine Executa Daca Inamic In Fata Atunci Asteapta Altfel Jos`!",
      en: "The Ant already faces Down — use `While Not IsBorder Do If Enemy Ahead Then Wait Else Down`!"
    },
    starterCode: "",
    solutionCode: `Begin
  While Not IsBorder Do
    If IsEnemyAhead Then
      Wait
    Else
      Down
    End If
  End While
End`
  },

  {
    id: "ant-q27",
    interpreter: "ant",
    stage: 2,
    difficulty: "Средний",
    parSteps: 16,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [],
    targetLetters: [],
    obstacles: [
      { x: 3, y: 1, type: "wall" },
      { x: 3, y: 8, type: "wall" },
      { x: 5, y: 1, type: "wall" },
      { x: 5, y: 8, type: "wall" },
      { x: 7, y: 1, type: "wall" },
      { x: 7, y: 8, type: "wall" }
    ],
    enemies: [
      {
        id: "spider-27a",
        type: "patrol",
        name: "Паук I",
        x: 3,
        y: 3,
        dx: 0,
        dy: 1,
        minX: 3,
        maxX: 3,
        minY: 2,
        maxY: 7
      },
      {
        id: "scorpion-27b",
        type: "scorpion",
        name: "Скорпион",
        x: 5,
        y: 5,
        dx: 0,
        dy: -1,
        minX: 5,
        maxX: 5,
        minY: 2,
        maxY: 7
      },
      {
        id: "spider-27c",
        type: "patrol",
        name: "Паук II",
        x: 7,
        y: 2,
        dx: 0,
        dy: 1,
        minX: 7,
        maxX: 7,
        minY: 2,
        maxY: 7
      }
    ],
    title: {
      ru: "27. Коридор Скорпионов",
      ro: "27. Coridorul Scorpionilor",
      en: "27. Scorpion Corridor"
    },
    description: {
      ru: "Три вражеских патруля подряд (Паук X=3, Скорпион X=5, Паук X=7) охраняют дорогу к муравейнику (8, 4)! Проведите Муравья без единого столкновения.",
      ro: "Trei patrule la rând (X=3, X=5, X=7) păzesc drumul spre (8, 4)! Treceți în siguranță folosind senzorul de inamici.",
      en: "Three patrols in a row (X=3, X=5, X=7) guard the straightaway to (8, 4)! Slip past all three without colliding."
    },
    hint: {
      ru: "Цикл `Пока Не Край Делай` с `Если Впереди Враг Тогда Ждать Иначе Вправо` пройдёт все три линии обороны!",
      ro: "Un ciclu `Cat Nu EMargine` cu `Daca Inamic In Fata Atunci Asteapta Altfel Dreapta` trece toate cele 3 linii!",
      en: "A `While Not IsBorder` loop with `If Enemy Ahead Then Wait Else Right` beats all three patrols!"
    },
    starterCode: "",
    solutionCode: `Begin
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
    id: "ant-q28",
    interpreter: "ant",
    stage: 2,
    difficulty: "Средний",
    parSteps: 20,
    parLines: 17,
    gridSize: 8,
    heroStart: { x: 2, y: 1, dx: 0, dy: 1 },
    heroGoal: { x: 7, y: 8 },
    letters: [],
    targetLetters: [],
    obstacles: [...wallRow(4, 1, 5), ...wallRow(4, 7, 8)],
    enemies: [
      {
        id: "scorpion-28a",
        type: "scorpion",
        name: "Скорпион I",
        x: 3,
        y: 3,
        dx: 1,
        dy: 0,
        minX: 1,
        maxX: 7,
        minY: 3,
        maxY: 3
      },
      {
        id: "scorpion-28b",
        type: "scorpion",
        name: "Скорпион II",
        x: 6,
        y: 6,
        dx: -1,
        dy: 0,
        minX: 2,
        maxX: 8,
        minY: 6,
        maxY: 6
      }
    ],
    title: {
      ru: "28. Спуск мимо Скорпионов",
      ro: "28. Coborârea printre Scorpioni",
      en: "28. Scorpion Descent"
    },
    description: {
      ru: "Два Скорпиона патрулируют строки Y=3 и Y=6, а между ними каменная стена с проходом только на (6, 4). Проберитесь от (2, 1) к (7, 8)!",
      ro: "Doi Scorpioni patrulează pe Y=3 și Y=6, despărțiți de un zid cu o singură trecere la (6, 4). Ajungeți de la (2, 1) la (7, 8)!",
      en: "Two Scorpions patrol Y=3 and Y=6, split by a wall with a single gap at (6, 4). Navigate from (2, 1) to (7, 8)!"
    },
    hint: {
      ru: "Сначала перейдите в столбец X=6 по верхней безопасной строке Y=1 (4 шага Вправо), затем спускайтесь по X=6 до края, пережидая Скорпионов, и шагните Вправо!",
      ro: "Mergeți 4 pași Dreapta pe rândul sigur Y=1 până la X=6, apoi coborâți pe X=6 așteptând Scorpionii și faceți 1 pas Dreapta!",
      en: "Walk Right 4 times on safe row Y=1 to X=6, descend column X=6 waiting past both Scorpions, then step Right!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`4' Times
    Right
  End Repeat
  Down
  While Not IsBorder Do
    If IsEnemyAhead Then
      Wait
    Else
      Down
    End If
  End While
  Right
End`
  },

  {
    id: "ant-q29",
    interpreter: "ant",
    stage: 2,
    difficulty: "Сложный",
    parSteps: 18,
    parLines: 17,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 7 },
    letters: [{ x: 2, y: 4, char: "A" }],
    targetLetters: [{ x: 7, y: 4, char: "A" }],
    obstacles: [
      { x: 4, y: 1, type: "wall" },
      { x: 4, y: 8, type: "wall" },
      ...wallRow(6, 1, 5)
    ],
    enemies: [
      {
        id: "spider-29",
        type: "patrol",
        name: "Паук-Страж",
        x: 4,
        y: 2,
        dx: 0,
        dy: 1,
        minX: 4,
        maxX: 4,
        minY: 2,
        maxY: 5
      }
    ],
    title: {
      ru: "29. Опасный груз",
      ro: "29. Marfă periculoasă",
      en: "29. Hazardous Cargo"
    },
    description: {
      ru: "Доставьте букву 'A' мимо патрульного Паука на клетку (7, 4), затем спуститесь в правый нижний угол (8, 7)!",
      ro: "Împingeți litera 'A' pe lângă Păianjen până la (7, 4), apoi coborâți la ținta (8, 7)!",
      en: "Push crate 'A' safely past the patrolling Spider onto target (7, 4), then head down to (8, 7)!"
    },
    hint: {
      ru: "Сделайте 5 шагов Вправо (проверяя `Впереди Враг`, если нужно, чтобы не столкнуться с Пауком), затем 3 Вниз и 2 Вправо!",
      ro: "5 pași Dreapta (cu `Inamic In Fata`), apoi 3 Jos și 2 Dreapta!",
      en: "Move Right 5 times (checking `Enemy Ahead` if needed), then Down 3 and Right 2!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`5' Times
    While IsEnemyAhead Do
      Wait
    End While
    Right
  End Repeat
  Repeat \`3' Times
    Down
  End Repeat
  Right
  Right
End`
  },

  {
    id: "ant-q30",
    interpreter: "ant",
    stage: 2,
    difficulty: "Сложный",
    parSteps: 18,
    parLines: 17,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 3 },
    letters: [
      { x: 2, y: 4, char: "S" },
      { x: 5, y: 4, char: "T" }
    ],
    targetLetters: [
      { x: 3, y: 4, char: "S" },
      { x: 6, y: 4, char: "T" }
    ],
    obstacles: [
      { x: 3, y: 1, type: "wall" },
      { x: 3, y: 2, type: "wall" },
      { x: 3, y: 7, type: "wall" },
      { x: 3, y: 8, type: "wall" },
      { x: 6, y: 1, type: "wall" },
      { x: 6, y: 2, type: "wall" },
      { x: 6, y: 7, type: "wall" },
      { x: 6, y: 8, type: "wall" }
    ],
    enemies: [
      {
        id: "spider-30a",
        type: "patrol",
        name: "Паук I",
        x: 3,
        y: 5,
        dx: 0,
        dy: 1,
        minX: 3,
        maxX: 3,
        minY: 3,
        maxY: 6
      },
      {
        id: "scorpion-30b",
        type: "scorpion",
        name: "Скорпион",
        x: 6,
        y: 5,
        dx: 0,
        dy: 1,
        minX: 6,
        maxX: 6,
        minY: 3,
        maxY: 6
      }
    ],
    title: {
      ru: "30. Двойная баррикада",
      ro: "30. Baricadă dublă",
      en: "30. Double Barricade"
    },
    description: {
      ru: "Заприте сразу двух врагов! Поставьте ящик 'S' на (3, 4) против Паука, обойдите сверху через (3, 3), затем поставьте 'T' на (6, 4) против Скорпиона и дойдите до (8, 3)!",
      ro: "Blocați doi inamici cu lăzi! Puneți 'S' la (3, 4), ocoliți pe la (3, 3), împingeți 'T' la (6, 4) și treceți la (8, 3)!",
      en: "Barricade both enemies! Push 'S' onto (3, 4) to trap the Spider, bypass via (3, 3), push 'T' onto (6, 4) to trap the Scorpion, and finish at (8, 3)!"
    },
    hint: {
      ru: "Вправо ('S' на 3,4) → Вверх → 2 Вправо → Вниз (на 4,4) → Вправо ('T' на 6,4) → Вверх → 3 Вправо!",
      ro: "Dreapta ('S') → Sus → 2 Dreapta → Jos → Dreapta ('T') → Sus → 3 Dreapta!",
      en: "Right ('S' to 3,4) → Up → Right 2 → Down → Right ('T' to 6,4) → Up → Right 3!"
    },
    starterCode: "",
    solutionCode: `Begin
  Right
  Up
  Right
  Right
  Down
  Right
  Up
  Repeat \`3' Times
    Right
  End Repeat
End`
  },

  {
    id: "ant-q31",
    interpreter: "ant",
    stage: 2,
    difficulty: "Сложный",
    parSteps: 16,
    parLines: 10,
    gridSize: 8,
    heroStart: { x: 1, y: 4, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 4 },
    letters: [{ x: 4, y: 4, char: "B" }],
    targetLetters: [],
    obstacles: [
      { x: 3, y: 1, type: "wall" },
      { x: 3, y: 8, type: "wall" },
      ...wallCol(5, 1, 8, [4]),
      { x: 5, y: 4, type: "pit" },
      { x: 7, y: 1, type: "wall" },
      { x: 7, y: 8, type: "wall" }
    ],
    enemies: [
      {
        id: "spider-31",
        type: "patrol",
        name: "Паук-Страж",
        x: 3,
        y: 3,
        dx: 0,
        dy: 1,
        minX: 3,
        maxX: 3,
        minY: 2,
        maxY: 7
      },
      {
        id: "scorpion-31",
        type: "scorpion",
        name: "Скорпион-Страж",
        x: 7,
        y: 5,
        dx: 0,
        dy: -1,
        minX: 7,
        maxX: 7,
        minY: 2,
        maxY: 7
      }
    ],
    title: {
      ru: "31. Мост между хищниками",
      ro: "31. Podul dintre prădători",
      en: "31. Bridge Between Predators"
    },
    description: {
      ru: "Паук патрулирует ДО реки (X=3), а Скорпион — ПОСЛЕ реки (X=7)! Проскочите мимо Паука, столкните ящик 'B' в яму (5, 4) и обойдите Скорпиона к (8, 4).",
      ro: "Păianjenul patrulează ÎNAINTE de râu (X=3), iar Scorpionul DUPĂ râu (X=7)! Treceți de Păianjen, faceți pod la (5, 4) și evitați Scorpionul până la (8, 4).",
      en: "A Spider patrols BEFORE the river (X=3) and a Scorpion patrols AFTER (X=7)! Slip past the Spider, push 'B' into pit (5, 4), and time past the Scorpion to (8, 4)."
    },
    hint: {
      ru: "Один умный цикл `Пока Не Край Делай Если Впереди Враг Тогда Ждать Иначе Вправо` решит всю миссию!",
      ro: "Un singur ciclu `Cat Nu EMargine` cu `Inamic In Fata` rezolvă toată misiunea!",
      en: "A single `While Not IsBorder` loop checking `Enemy Ahead` solves the entire crossing!"
    },
    starterCode: "",
    solutionCode: `Begin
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
    id: "ant-q32",
    interpreter: "ant",
    stage: 2,
    difficulty: "Сложный",
    parSteps: 22,
    parLines: 20,
    gridSize: 8,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 8, y: 7 },
    letters: [{ x: 2, y: 2, char: "K" }],
    targetLetters: [],
    obstacles: [
      { x: 5, y: 2, type: "plate", keyChar: "K" },
      ...wallCol(6, 1, 8, [7]),
      { x: 6, y: 7, type: "door", keyChar: "K" }
    ],
    enemies: [
      {
        id: "spider-32",
        type: "patrol",
        name: "Паук-Страж",
        x: 2,
        y: 5,
        dx: 1,
        dy: 0,
        minX: 1,
        maxX: 5,
        minY: 5,
        maxY: 5
      },
      {
        id: "scorpion-32",
        type: "scorpion",
        name: "Скорпион-Страж",
        x: 7,
        y: 3,
        dx: 0,
        dy: 1,
        minX: 7,
        maxX: 7,
        minY: 2,
        maxY: 8
      }
    ],
    title: {
      ru: "32. Замок Скорпиона",
      ro: "32. Castelul Scorpionului",
      en: "32. Scorpion's Castle"
    },
    description: {
      ru: "Активируйте плиту (5, 2) ключом 'K', чтобы открыть дверь (6, 7), спуститесь мимо горизонтального Паука на Y=5 и пройдите за дверь мимо Скорпиона на X=7 к (8, 7)!",
      ro: "Activați placa (5, 2) cu cheia 'K', coborâți pe lângă Păianjenul de pe Y=5 și treceți prin poarta (6, 7) pe lângă Scorpion până la (8, 7)!",
      en: "Push key 'K' onto plate (5, 2) to open door (6, 7), descend past the horizontal Spider on Y=5, and cross past the Scorpion on X=7 to (8, 7)!"
    },
    hint: {
      ru: "3 Вправо (ключ на 5,2) → спуск Вниз с проверкой `Впереди Враг` (5 шагов до Y=7) → цикл Вправо мимо Скорпиона к (8, 7)!",
      ro: "3 Dreapta → 5 Jos cu verificare `Inamic In Fata` → ciclu Dreapta evitând Scorpionul!",
      en: "Right 3 → Down 5 checking `Enemy Ahead` → Right loop waiting past the Scorpion!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`3' Times
    Right
  End Repeat
  Down
  Repeat \`4' Times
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

  {
    id: "ant-q33",
    interpreter: "ant",
    stage: 2,
    difficulty: "Сложный",
    parSteps: 36,
    parLines: 26,
    gridSize: 10,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 8 },
    letters: [],
    targetLetters: [],
    obstacles: [...wallRow(5, 1, 9), ...wallRow(7, 2, 10)],
    enemies: [
      {
        id: "spider-33a",
        type: "patrol",
        name: "Паук I",
        x: 5,
        y: 1,
        dx: 0,
        dy: 1,
        minX: 5,
        maxX: 5,
        minY: 1,
        maxY: 4
      },
      {
        id: "scorpion-33b",
        type: "scorpion",
        name: "Скорпион",
        x: 5,
        y: 10,
        dx: 0,
        dy: -1,
        minX: 5,
        maxX: 5,
        minY: 8,
        maxY: 10
      }
    ],
    title: {
      ru: "33. Зигзаг среди врагов (10×10)",
      ro: "33. Zig-zag printre inamici (10×10)",
      en: "33. Enemy Zigzag (10×10)"
    },
    description: {
      ru: "В лабиринте-змейке появились охранники! Паук патрулирует верхний коридор (X=5), а Скорпион — нижний (X=5). Проведите Муравья от (1, 2) до (10, 8).",
      ro: "Paznici în labirintul șarpe! Un Păianjen păzește culoarul de sus (X=5) și un Scorpion pe cel de jos (X=5). Ajungeți de la (1, 2) la (10, 8).",
      en: "Guards have entered the serpent maze! A Spider patrols the top hall (X=5) and a Scorpion guards the bottom (X=5). Reach (10, 8)."
    },
    hint: {
      ru: "Пройдите верхний коридор вправо с `Если Впереди Враг Тогда Ждать`, спуститесь на строку Y=6, пройдите влево до края, спуститесь на Y=8 и пройдите вправо мимо Скорпиона!",
      ro: "Treceți culoarul de sus cu `Inamic In Fata`, coborâți pe Y=6, mergeți Stanga până la margine, coborâți pe Y=8 și treceți Dreapta de Scorpion!",
      en: "Cross the top hall checking `Enemy Ahead`, go down to Y=6, Left to the border, down to Y=8, and Right past the Scorpion!"
    },
    starterCode: "",
    solutionCode: `Begin
  While Not IsBorder Do
    If IsEnemyAhead Then
      Wait
    Else
      Right
    End If
  End While
  Repeat \`4' Times
    Down
  End Repeat
  Repeat \`9' Times
    Left
  End Repeat
  Down
  Down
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

  {
    id: "ant-q34",
    interpreter: "ant",
    stage: 2,
    difficulty: "Сложный",
    parSteps: 28,
    parLines: 24,
    gridSize: 10,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 8 },
    letters: [
      { x: 2, y: 2, char: "A" },
      { x: 6, y: 5, char: "B" }
    ],
    targetLetters: [],
    obstacles: [
      { x: 3, y: 2, type: "plate", keyChar: "A" },
      ...wallCol(4, 1, 10, [5]),
      { x: 4, y: 5, type: "door", keyChar: "A" },
      { x: 7, y: 5, type: "plate", keyChar: "B" },
      ...wallCol(8, 1, 10, [8]),
      { x: 8, y: 8, type: "door", keyChar: "B" }
    ],
    enemies: [
      {
        id: "scorpion-34a",
        type: "scorpion",
        name: "Скорпион",
        x: 5,
        y: 3,
        dx: 0,
        dy: 1,
        minX: 5,
        maxX: 5,
        minY: 2,
        maxY: 8
      },
      {
        id: "spider-34b",
        type: "patrol",
        name: "Паук",
        x: 9,
        y: 6,
        dx: 0,
        dy: 1,
        minX: 9,
        maxX: 9,
        minY: 4,
        maxY: 9
      }
    ],
    title: {
      ru: "34. Две двери под охраной (10×10)",
      ro: "34. Două porți păzite (10×10)",
      en: "34. Twin Guarded Doors (10×10)"
    },
    description: {
      ru: "Карта 10×10: откройте первую дверь ключом 'A', проскочите мимо Скорпиона на X=5, нажмите ключом 'B' плиту (7, 5) и пройдите за вторую дверь мимо Паука на X=9 к (10, 8)!",
      ro: "Hartă 10×10: deschideți poarta 'A', treceți de Scorpionul de pe X=5, activați placa 'B' (7, 5) și treceți prin a doua poartă pe lângă Păianjen până la (10, 8)!",
      en: "10×10 Fortress: unlock door 'A', time past the Scorpion on X=5, press plate 'B' at (7, 5), and pass door 2 past the Spider on X=9 to (10, 8)!"
    },
    hint: {
      ru: "Вправо ('A' на 3,2) → 3 Вниз → 4 Вправо с проверкой Скорпиона ('B' встанет на 7,5!) → 3 Вниз → цикл Вправо мимо Паука к (10, 8)!",
      ro: "Dreapta ('A') → 3 Jos → 4 Dreapta cu verificare Scorpion ('B' pe 7,5) → 3 Jos → Dreapta evitând Păianjenul!",
      en: "Right ('A') → Down 3 → Right 4 waiting past Scorpion ('B' to 7,5) → Down 3 → Right past Spider!"
    },
    starterCode: "",
    solutionCode: `Begin
  Right
  Repeat \`3' Times
    Down
  End Repeat
  Right
  Repeat \`3' Times
    While IsEnemyAhead Do
      Wait
    End While
    Right
  End Repeat
  Repeat \`3' Times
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

  {
    id: "ant-q35",
    interpreter: "ant",
    stage: 2,
    difficulty: "Сложный",
    parSteps: 18,
    parLines: 10,
    gridSize: 10,
    heroStart: { x: 1, y: 5, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 5 },
    letters: [
      { x: 2, y: 5, char: "A" },
      { x: 6, y: 5, char: "B" }
    ],
    targetLetters: [],
    obstacles: [
      ...wallCol(3, 1, 10, [5]),
      { x: 3, y: 5, type: "pit" },
      ...wallCol(7, 1, 10, [5]),
      { x: 7, y: 5, type: "pit" }
    ],
    enemies: [
      {
        id: "scorpion-35a",
        type: "scorpion",
        name: "Скорпион I",
        x: 5,
        y: 3,
        dx: 0,
        dy: 1,
        minX: 5,
        maxX: 5,
        minY: 2,
        maxY: 8
      },
      {
        id: "scorpion-35b",
        type: "scorpion",
        name: "Скорпион II",
        x: 9,
        y: 7,
        dx: 0,
        dy: -1,
        minX: 9,
        maxX: 9,
        minY: 2,
        maxY: 8
      }
    ],
    title: {
      ru: "35. Осада переправы (10×10)",
      ro: "35. Asediul podurilor (10×10)",
      en: "35. Crossing Under Siege (10×10)"
    },
    description: {
      ru: "Две водные ямы (X=3 и X=7) и два бронированных Скорпиона между ними (X=5 и X=9)! Постройте оба моста и доберитесь до (10, 5).",
      ro: "Două gropi cu apă (X=3, X=7) și doi Scorpioni între ele (X=5, X=9)! Construiți ambele poduri și ajungeți la (10, 5).",
      en: "Two water pits (X=3, X=7) and two armored Scorpions (X=5, X=9)! Build both bridges and reach (10, 5)."
    },
    hint: {
      ru: "Один цикл `Пока Не Край Делай Если Впереди Враг Тогда Ждать Иначе Вправо` пройдёт и мосты, и Скорпионов!",
      ro: "Un singur ciclu `Cat Nu EMargine` cu `Inamic In Fata` trece ambele poduri și ambii Scorpioni!",
      en: "One `While Not IsBorder` loop checking `Enemy Ahead` builds both bridges and dodges both Scorpions!"
    },
    starterCode: "",
    solutionCode: `Begin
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
    id: "ant-q36",
    interpreter: "ant",
    stage: 2,
    difficulty: "Эксперт",
    parSteps: 26,
    parLines: 20,
    gridSize: 10,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 9, y: 9 },
    letters: [{ x: 2, y: 2, char: "A" }],
    targetLetters: [{ x: 8, y: 2, char: "A" }],
    obstacles: [...wallCol(5, 5, 10)],
    enemies: [
      {
        id: "spider-36a",
        type: "patrol",
        name: "Паук-Страж",
        x: 5,
        y: 1,
        dx: 0,
        dy: 1,
        minX: 5,
        maxX: 5,
        minY: 1,
        maxY: 4
      },
      {
        id: "scorpion-36b",
        type: "scorpion",
        name: "Скорпион-Страж",
        x: 7,
        y: 6,
        dx: 1,
        dy: 0,
        minX: 6,
        maxX: 10,
        minY: 6,
        maxY: 6
      }
    ],
    title: {
      ru: "36. Перекрёстный патруль (10×10)",
      ro: "36. Patrulă încrucișată (10×10)",
      en: "36. Cross Patrol (10×10)"
    },
    description: {
      ru: "Дотолкайте груз 'A' мимо вертикального Паука (X=5) на метку (8, 2), затем спуститесь вниз мимо горизонтального Скорпиона (Y=6) к муравейнику (9, 9)!",
      ro: "Împingeți lada 'A' pe lângă Păianjen (X=5) la (8, 2), apoi coborâți pe lângă Scorpionul orizontal (Y=6) până la (9, 9)!",
      en: "Push cargo 'A' past the vertical Spider (X=5) to (8, 2), then descend past the horizontal Scorpion (Y=6) to (9, 9)!"
    },
    hint: {
      ru: "6 шагов Вправо (с проверкой Паука) поставят 'A' на (8, 2). Затем спускайтесь до Y=9 (проверяя Скорпиона) и сделайте 2 шага Вправо!",
      ro: "6 pași Dreapta (cu verificare Păianjen) pun 'A' la (8, 2). Apoi 7 Jos (evitând Scorpionul) și 2 Dreapta!",
      en: "Right 6 (waiting past Spider) delivers 'A' to (8, 2). Then Down 7 (waiting past Scorpion) and Right 2!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`6' Times
    While IsEnemyAhead Do
      Wait
    End While
    Right
  End Repeat
  Down
  Repeat \`6' Times
    While IsEnemyAhead Do
      Wait
    End While
    Down
  End Repeat
  Right
  Right
End`
  },

  {
    id: "ant-q37",
    interpreter: "ant",
    stage: 2,
    difficulty: "Эксперт",
    parSteps: 20,
    parLines: 10,
    gridSize: 10,
    heroStart: { x: 1, y: 5, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 5 },
    letters: [],
    targetLetters: [],
    obstacles: [
      { x: 3, y: 1, type: "wall" },
      { x: 3, y: 10, type: "wall" },
      { x: 5, y: 1, type: "wall" },
      { x: 5, y: 10, type: "wall" },
      { x: 7, y: 1, type: "wall" },
      { x: 7, y: 10, type: "wall" },
      { x: 9, y: 1, type: "wall" },
      { x: 9, y: 10, type: "wall" }
    ],
    enemies: [
      {
        id: "spider-37a",
        type: "patrol",
        name: "Паук I",
        x: 3,
        y: 4,
        dx: 0,
        dy: 1,
        minX: 3,
        maxX: 3,
        minY: 2,
        maxY: 9
      },
      {
        id: "scorpion-37b",
        type: "scorpion",
        name: "Скорпион I",
        x: 5,
        y: 6,
        dx: 0,
        dy: -1,
        minX: 5,
        maxX: 5,
        minY: 2,
        maxY: 9
      },
      {
        id: "spider-37c",
        type: "patrol",
        name: "Паук II",
        x: 7,
        y: 3,
        dx: 0,
        dy: 1,
        minX: 7,
        maxX: 7,
        minY: 2,
        maxY: 9
      },
      {
        id: "scorpion-37d",
        type: "scorpion",
        name: "Скорпион II",
        x: 9,
        y: 7,
        dx: 0,
        dy: -1,
        minX: 9,
        maxX: 9,
        minY: 2,
        maxY: 9
      }
    ],
    title: {
      ru: "37. Четыре рубежа (10×10)",
      ro: "37. Patru linii de apărare (10×10)",
      en: "37. Four-Line Gauntlet (10×10)"
    },
    description: {
      ru: "Четыре вертикальных патруля подряд (Пауки и Скорпионы на X=3, 5, 7, 9)! Проведите Муравья через всю арену к (10, 5).",
      ro: "Patru patrule verticale la rând (Păianjeni și Scorpioni pe X=3, 5, 7, 9)! Traversați arena până la (10, 5).",
      en: "Four vertical patrols in sequence (Spiders & Scorpions on X=3, 5, 7, 9)! Sprint across the arena to (10, 5)."
    },
    hint: {
      ru: "Универсальный цикл `Пока Не Край Делай Если Впереди Враг Тогда Ждать Иначе Вправо` пройдёт все 4 рубежа!",
      ro: "Ciclul universal `Cat Nu EMargine` cu `Inamic In Fata` trece toate cele 4 linii!",
      en: "The universal `While Not IsBorder` + `If Enemy Ahead Then Wait Else Right` beats all 4!"
    },
    starterCode: "",
    solutionCode: `Begin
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
    id: "ant-q38",
    interpreter: "ant",
    stage: 2,
    difficulty: "Эксперт",
    parSteps: 18,
    parLines: 15,
    gridSize: 10,
    heroStart: { x: 1, y: 5, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 4 },
    letters: [
      { x: 2, y: 5, char: "B" },
      { x: 6, y: 5, char: "S" }
    ],
    targetLetters: [{ x: 7, y: 5, char: "S" }],
    obstacles: [
      ...wallCol(4, 1, 10, [5]),
      { x: 4, y: 5, type: "pit" },
      ...wallCol(7, 1, 3),
      ...wallCol(7, 9, 10)
    ],
    enemies: [
      {
        id: "scorpion-38",
        type: "scorpion",
        name: "Скорпион-Страж",
        x: 7,
        y: 6,
        dx: 0,
        dy: 1,
        minX: 7,
        maxX: 7,
        minY: 4,
        maxY: 8
      }
    ],
    title: {
      ru: "38. Инженер под прикрытием (10×10)",
      ro: "38. Inginerul tactic (10×10)",
      en: "38. Tactical Engineer (10×10)"
    },
    description: {
      ru: "Постройте мост 'B' в яме (4, 5), перейдите реку, толкните ящик 'S' на клетку (7, 5), чтобы запереть Скорпиона внизу, поднимитесь на Y=4 и выйдите на (10, 4)!",
      ro: "Faceți podul 'B' la (4, 5), treceți râul, împingeți lada 'S' la (7, 5) pentru a bloca Scorpionul jos, urcați pe Y=4 și ajungeți la (10, 4)!",
      en: "Bridge pit (4, 5) with 'B', cross the river, push crate 'S' onto (7, 5) to trap the Scorpion below, step up to Y=4, and reach (10, 4)!"
    },
    hint: {
      ru: "5 шагов Вправо построят мост и сразу поставят 'S' на (7, 5)! Затем Вверх и 4 Вправо!",
      ro: "5 pași Dreapta construiesc podul și pun 'S' la (7, 5)! Apoi Sus și 4 Dreapta!",
      en: "5 Right builds the bridge AND traps the Scorpion with 'S' at (7, 5)! Then Up and 4 Right!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`5' Times
    Right
  End Repeat
  Up
  Repeat \`4' Times
    Right
  End Repeat
End`
  },

  {
    id: "ant-q39",
    interpreter: "ant",
    stage: 2,
    difficulty: "Эксперт",
    parSteps: 28,
    parLines: 24,
    gridSize: 10,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 8 },
    letters: [
      { x: 2, y: 2, char: "B" },
      { x: 5, y: 2, char: "K" }
    ],
    targetLetters: [],
    obstacles: [
      ...wallCol(3, 1, 10, [2]),
      { x: 3, y: 2, type: "pit" },
      { x: 7, y: 2, type: "plate", keyChar: "K" },
      ...wallCol(8, 1, 10, [8]),
      { x: 8, y: 8, type: "door", keyChar: "K" }
    ],
    enemies: [
      {
        id: "spider-39a",
        type: "patrol",
        name: "Паук I",
        x: 4,
        y: 5,
        dx: 1,
        dy: 0,
        minX: 4,
        maxX: 7,
        minY: 5,
        maxY: 5
      },
      {
        id: "spider-39b",
        type: "patrol",
        name: "Паук II",
        x: 7,
        y: 7,
        dx: -1,
        dy: 0,
        minX: 4,
        maxX: 7,
        minY: 7,
        maxY: 7
      },
      {
        id: "scorpion-39c",
        type: "scorpion",
        name: "Скорпион-Страж",
        x: 9,
        y: 5,
        dx: 0,
        dy: 1,
        minX: 9,
        maxX: 9,
        minY: 3,
        maxY: 9
      }
    ],
    title: {
      ru: "39. Лабиринт Цитадели (10×10)",
      ro: "39. Labirintul Citadelei (10×10)",
      en: "39. Citadel Fortress (10×10)"
    },
    description: {
      ru: "Постройте мост 'B' (3, 2), откройте дверь (8, 8) ключом 'K' на плите (7, 2), спуститесь сквозь два горизонтальных патруля Пауков (Y=5 и Y=7) и проскочите мимо Скорпиона (X=9) к (10, 8)!",
      ro: "Construiți podul 'B' (3, 2), deschideți poarta (8, 8) cu 'K' pe (7, 2), coborâți printre cei doi Păianjeni (Y=5, Y=7) și evitați Scorpionul (X=9) până la (10, 8)!",
      en: "Bridge pit (3, 2) with 'B', open door (8, 8) with 'K' on (7, 2), descend past two horizontal Spiders (Y=5, Y=7), and time past the Scorpion (X=9) to (10, 8)!"
    },
    hint: {
      ru: "5 Вправо (мост + ключ 'K' на 7,2) → 6 Вниз с проверкой `Впереди Враг` (мимо обоих Пауков) → цикл Вправо мимо Скорпиона к (10, 8)!",
      ro: "5 Dreapta (pod + cheia 'K') → 6 Jos cu `Inamic In Fata` → ciclu Dreapta evitând Scorpionul!",
      en: "Right 5 (bridge + key 'K') → Down 6 checking `Enemy Ahead` → Right loop past Scorpion!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`5' Times
    Right
  End Repeat
  Down
  Repeat \`5' Times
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

  {
    id: "ant-q40",
    interpreter: "ant",
    stage: 2,
    difficulty: "ФИНАЛЬНЫЙ БОСС",
    parSteps: 34,
    parLines: 28,
    gridSize: 10,
    heroStart: { x: 1, y: 2, dx: 1, dy: 0 },
    heroGoal: { x: 10, y: 9 },
    letters: [
      { x: 2, y: 2, char: "B" },
      { x: 5, y: 2, char: "K" }
    ],
    targetLetters: [],
    obstacles: [
      ...wallCol(3, 1, 10, [2]),
      { x: 3, y: 2, type: "pit" },
      { x: 7, y: 2, type: "plate", keyChar: "K" },
      ...wallCol(8, 1, 10, [9]),
      { x: 8, y: 9, type: "door", keyChar: "K" }
    ],
    enemies: [
      {
        id: "spider-40a",
        type: "patrol",
        name: "Паук-Страж I",
        x: 4,
        y: 4,
        dx: 1,
        dy: 0,
        minX: 4,
        maxX: 7,
        minY: 4,
        maxY: 4
      },
      {
        id: "scorpion-40b",
        type: "scorpion",
        name: "Скорпион I",
        x: 7,
        y: 6,
        dx: -1,
        dy: 0,
        minX: 4,
        maxX: 7,
        minY: 6,
        maxY: 6
      },
      {
        id: "spider-40c",
        type: "patrol",
        name: "Паук-Страж II",
        x: 5,
        y: 8,
        dx: 1,
        dy: 0,
        minX: 4,
        maxX: 7,
        minY: 8,
        maxY: 8
      },
      {
        id: "scorpion-40d",
        type: "scorpion",
        name: "Босс-Скорпион",
        x: 9,
        y: 6,
        dx: 0,
        dy: 1,
        minX: 9,
        maxX: 9,
        minY: 3,
        maxY: 10
      }
    ],
    title: {
      ru: "40. ФИНАЛЬНЫЙ БОСС: Логово Скорпионов",
      ro: "40. BOSS FINAL: Bârlogul Scorpionilor",
      en: "40. FINAL BOSS: Scorpion Lair"
    },
    description: {
      ru: "Решающая битва Furnica! Постройте мост 'B' (3, 2), дотолкайте ключ 'K' на плиту (7, 2), прорвитесь вниз через три линии врагов (Y=4, Y=6, Y=8), откройте врата (8, 9) и обойдите Босса-Скорпиона (X=9) к королевскому муравейнику (10, 9)!",
      ro: "Bătălia finală Furnica! Construiți podul 'B' (3, 2), împingeți cheia 'K' pe (7, 2), coborâți prin 3 linii de inamici (Y=4, Y=6, Y=8) și evitați Boss-Scorpionul (X=9) până la (10, 9)!",
      en: "The Ultimate Furnica Finale! Bridge pit (3, 2) with 'B', push key 'K' onto plate (7, 2), descend through 3 enemy lines (Y=4, Y=6, Y=8), cross door (8, 9), and dodge the Boss Scorpion (X=9) to (10, 9)!"
    },
    hint: {
      ru: "5 Вправо (мост + ключ 'K' на 7,2) → 7 Вниз с проверкой `Пока Впереди Враг Делай Ждать` → цикл Вправо мимо Босса-Скорпиона к (10, 9)!",
      ro: "5 Dreapta (pod + cheia 'K') → 7 Jos cu `Cat Inamic In Fata Executa Asteapta` → ciclu Dreapta evitând Boss-Scorpionul!",
      en: "Right 5 (bridge + key 'K') → Down 7 with `While Enemy Ahead Do Wait` → Right loop past the Boss Scorpion!"
    },
    starterCode: "",
    solutionCode: `Begin
  Repeat \`5' Times
    Right
  End Repeat
  Down
  Repeat \`6' Times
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
  }
];
