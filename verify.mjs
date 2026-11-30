import fs from "node:fs";

global.window = global;

for (const rel of [
  "js/data/classic-bundle.js",
  "js/data/quests-2.0.js",
  "js/core/i18n.js",
  "js/core/parser.js",
  "js/core/world.js",
  "js/core/vm.js",
  "js/core/files.js"
]) {
  const code = fs.readFileSync(new URL(rel, import.meta.url), "utf8");
  (0, eval)(code);
}

const vm = new global.EdukaVM();
let questPass = 0;

for (const q of global.EDUKA_QUESTS_2_0) {
  for (const lang of ["ru", "ro", "en"]) {
    const code = global.EdukaI18n.translateCode(q.starterCode, lang);
    vm.reset(q, code, lang);
    const res = vm.buildTrace(code, lang);
    if (!res.ok || res.missionSolved !== true) {
      console.error("FAIL QUEST:", q.id, lang, res.error || `missionSolved=${res.missionSolved}`);
      process.exit(1);
    }
  }
  questPass++;
}
console.log(`✓ All ${questPass} Quest 2.0 missions (Ant, Kangaroo, Penguin) solved across RU, RO, and EN!`);

let classicPass = 0;
for (const s of global.EDUKA_CLASSIC_BUNDLE.samples) {
  const parsed = global.EdukaFiles.parseAlgorithmFile(s.raw, s.id);
  for (const lang of ["ru", "ro", "en"]) {
    const locCode = global.EdukaI18n.translateCode(parsed.canonicalCode, lang);
    const comp = vm.compile(locCode, lang);
    if (!comp.ok) {
      console.error("FAIL CLASSIC COMPILE:", s.id, lang, comp.error);
      process.exit(1);
    }
  }
  classicPass++;
}
console.log(`✓ All ${classicPass} Classic Eduka+ 1.6 samples compiled cleanly across RU, RO, and EN!`);

let exercisePass = 0;
for (const ex of global.EDUKA_CLASSIC_BUNDLE.exercises) {
  const parsed = global.EdukaFiles.parseAlgorithmFile(ex.raw, ex.id);
  if (!parsed || parsed.fileType !== "exercise") {
    console.error("FAIL EXERCISE PARSE:", ex.id);
    process.exit(1);
  }
  exercisePass++;
}
console.log(`✓ All ${exercisePass} Classic Eduka+ .etk exercises parsed cleanly!`);
