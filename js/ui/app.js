// Eduka+ Web 2.0 — Main Application Controller
// Connects Mode Switcher (Campaign 2.0 / Classic 59 Samples / Exercises & Tests / Map Builder),
// Hero Switcher (Ant / Kangaroo / Penguin), Language Translator (RU / RO / EN),
// Time-Travel Debugger, Sound Engine, and File Import/Export.

(function () {
  const { LANGUAGES, translateCode } = window.EdukaI18n;
  const { EdukaVM } = window;
  const { EdukaCanvasRenderer } = window;
  const { parseAlgorithmFile, serializeAlgorithmFile, generateHtmlReport } = window.EdukaFiles;

  class EdukaWebApp {
    constructor() {
      this.lang = "ru";
      this.mode = "quest"; // 'quest' | 'classic' | 'exercises' | 'sandbox'
      this.hero = "ant"; // 'ant' | 'kng' | 'tux'
      this.soundEnabled = true;
      this.activePaletteTab = "basic"; // 'basic' | 'compound' | 'conditions'
      this.activeBrush = "letter"; // for map builder
      this.breakpoints = new Set();
      this.activeLine = null;
      this.errorLine = null;
      this.playTimer = null;
      this.speedMs = 260;

      this.vm = new EdukaVM();
      this.canvas = document.getElementById("simCanvas");
      this.renderer = new EdukaCanvasRenderer(this.canvas);

      this.sounds = {
        tick: new Audio("assets/sounds/sndtick.wav"),
        success: new Audio("assets/sounds/sndsuccess.wav"),
        error: new Audio("assets/sounds/snderror.wav"),
        rerror: new Audio("assets/sounds/sndrerror.wav"),
        info: new Audio("assets/sounds/sndinfo.wav")
      };

      this._bindElements();
      this._bindEvents();
      this.setLanguage("ru");
      this.selectMode("quest");
    }

    _playSound(name) {
      if (!this.soundEnabled || !this.sounds[name]) return;
      try {
        const s = this.sounds[name];
        s.currentTime = 0;
        s.play().catch(() => {});
      } catch (_) {}
    }

    _bindElements() {
      this.elCode = document.getElementById("codeEditor");
      this.elGutter = document.getElementById("editorGutter");
      this.elItemSelect = document.getElementById("itemSelector");
      this.elPaletteChips = document.getElementById("paletteChips");
      this.elConsole = document.getElementById("consoleLog");
      this.elMissionBadge = document.getElementById("missionBadge");
      this.elMissionTitle = document.getElementById("missionTitle");
      this.elMissionDesc = document.getElementById("missionDesc");
      this.elMissionHint = document.getElementById("missionHint");
      this.elStepSlider = document.getElementById("stepSlider");
      this.elStepCounter = document.getElementById("stepCounterLabel");
      this.elSpeedSlider = document.getElementById("speedSlider");
      this.elPocketVal = document.getElementById("pocketValue");
      this.elMemoriesVal = document.getElementById("memoriesValue");
      this.elHeroCoords = document.getElementById("heroCoordsLabel");
      this.elBuilderSection = document.getElementById("builderSection");
      this.elFileInput = document.getElementById("hiddenFileInput");
    }

    _bindEvents() {
      // Hero tabs
      document.querySelectorAll("[data-hero]").forEach((btn) => {
        btn.addEventListener("click", () => this.selectHero(btn.dataset.hero));
      });

      // Mode tabs
      document.querySelectorAll("[data-mode]").forEach((btn) => {
        btn.addEventListener("click", () => this.selectMode(btn.dataset.mode));
      });

      // Language tabs
      document.querySelectorAll("[data-lang]").forEach((btn) => {
        btn.addEventListener("click", () => this.setLanguage(btn.dataset.lang));
      });

      // Palette tabs
      document.querySelectorAll("[data-palette]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.activePaletteTab = btn.dataset.palette;
          document.querySelectorAll("[data-palette]").forEach((b) =>
            b.classList.toggle("active", b.dataset.palette === this.activePaletteTab)
          );
          this._renderCommandPalette();
        });
      });

      // Level/Sample dropdown
      this.elItemSelect.addEventListener("change", () => {
        this._loadSelectedItem(this.elItemSelect.value);
      });

      // Editor input & scroll sync
      this.elCode.addEventListener("input", () => {
        this.errorLine = null;
        this._updateGutter();
      });
      this.elCode.addEventListener("scroll", () => {
        this.elGutter.scrollTop = this.elCode.scrollTop;
      });

      // Transport controls
      document.getElementById("btnCheckSyntax").addEventListener("click", () => this.checkSyntax());
      document.getElementById("btnRun").addEventListener("click", () => this.toggleRun());
      document.getElementById("btnStepFwd").addEventListener("click", () => this.stepForward());
      document.getElementById("btnStepBack").addEventListener("click", () => this.stepBackward());
      document.getElementById("btnReset").addEventListener("click", () => this.resetSimulation());

      // Timeline scrubber
      this.elStepSlider.addEventListener("input", () => {
        this.pauseRun();
        const snap = this.vm.seek(Number(this.elStepSlider.value));
        this._applySnapshot(snap);
      });

      // Speed slider
      this.elSpeedSlider.addEventListener("input", () => {
        const val = Number(this.elSpeedSlider.value); // 1..10
        this.speedMs = Math.max(40, 560 - val * 50);
      });

      // View tabs (Play Grid vs Target Grid)
      document.getElementById("tabPlayGrid").addEventListener("click", (e) => {
        e.currentTarget.classList.add("active");
        document.getElementById("tabTargetGrid").classList.remove("active");
        this.renderer.setViewMode("play");
      });
      document.getElementById("tabTargetGrid").addEventListener("click", (e) => {
        e.currentTarget.classList.add("active");
        document.getElementById("tabPlayGrid").classList.remove("active");
        this.renderer.setViewMode("target");
      });

      // Sound toggle
      document.getElementById("btnSound").addEventListener("click", () => {
        this.soundEnabled = !this.soundEnabled;
        this._updateUIText();
      });

      // File Import / Export / HTML / Help
      document.getElementById("btnImportFile").addEventListener("click", () => this.elFileInput.click());
      this.elFileInput.addEventListener("change", (e) => this._handleFileUpload(e));
      document.getElementById("btnExportFile").addEventListener("click", () => this._exportCurrentFile());
      document.getElementById("btnExportHtml").addEventListener("click", () => this._exportHtmlReport());
      document.getElementById("btnHelp").addEventListener("click", () => {
        document.getElementById("helpModal").classList.add("open");
      });
      document.getElementById("btnCloseHelp").addEventListener("click", () => {
        document.getElementById("helpModal").classList.remove("open");
      });

      // Map Builder brushes & Canvas click
      document.querySelectorAll("[data-brush]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.activeBrush = btn.dataset.brush;
          document.querySelectorAll("[data-brush]").forEach((b) =>
            b.classList.toggle("active", b.dataset.brush === this.activeBrush)
          );
        });
      });

      this.canvas.addEventListener("click", (e) => this._handleCanvasClick(e));
    }

    setLanguage(newLang) {
      if (!LANGUAGES[newLang]) return;
      const oldCode = this.elCode.value;
      this.lang = newLang;

      document.querySelectorAll("[data-lang]").forEach((b) =>
        b.classList.toggle("active", b.dataset.lang === newLang)
      );

      if (oldCode && oldCode.trim().length > 0) {
        this.elCode.value = translateCode(oldCode, this.lang);
      }

      this._updateUIText();
      this._renderCommandPalette();
      this._refreshMissionCard();
      this._updateGutter();
    }

    selectHero(heroId) {
      this.pauseRun();
      this.hero = heroId;
      document.querySelectorAll("[data-hero]").forEach((b) =>
        b.classList.toggle("active", b.dataset.hero === heroId)
      );
      this._populateSelector();
      this._renderCommandPalette();
    }

    selectMode(modeId) {
      this.pauseRun();
      this.mode = modeId;
      document.querySelectorAll("[data-mode]").forEach((b) =>
        b.classList.toggle("active", b.dataset.mode === modeId)
      );
      this.elBuilderSection.style.display = modeId === "sandbox" ? "block" : "none";
      this._populateSelector();
    }

    _populateSelector() {
      this.elItemSelect.innerHTML = "";

      if (this.mode === "quest") {
        const quests = (window.EDUKA_QUESTS_2_0 || []).filter((q) => q.interpreter === this.hero);
        quests.forEach((q) => {
          const opt = document.createElement("option");
          opt.value = q.id;
          opt.textContent = `${q.title[this.lang] || q.title.ru} [${q.difficulty}]`;
          this.elItemSelect.appendChild(opt);
        });
      } else if (this.mode === "classic") {
        const samples = ((window.EDUKA_CLASSIC_BUNDLE && window.EDUKA_CLASSIC_BUNDLE.samples) || []).filter(
          (s) => s.interpreter === this.hero
        );
        samples.forEach((s) => {
          const opt = document.createElement("option");
          opt.value = s.id;
          opt.textContent = `📄 ${s.id} (Classic Eduka+ 1.6)`;
          this.elItemSelect.appendChild(opt);
        });
      } else if (this.mode === "exercises") {
        const exList = (window.EDUKA_CLASSIC_BUNDLE && window.EDUKA_CLASSIC_BUNDLE.exercises) || [];
        exList.forEach((ex) => {
          const opt = document.createElement("option");
          opt.value = ex.id;
          opt.textContent = `🏆 Задача ${ex.id}`;
          this.elItemSelect.appendChild(opt);
        });
      } else if (this.mode === "sandbox") {
        const opt = document.createElement("option");
        opt.value = "sandbox-custom";
        opt.textContent = "🛠️ Свободная карта (Клик по полю для редактирования)";
        this.elItemSelect.appendChild(opt);
      }

      if (this.elItemSelect.options.length > 0) {
        this._loadSelectedItem(this.elItemSelect.options[0].value);
      }
    }

    _loadSelectedItem(itemId) {
      this.pauseRun();
      this.breakpoints.clear();
      this.activeLine = null;
      this.errorLine = null;

      if (this.mode === "quest") {
        const q = (window.EDUKA_QUESTS_2_0 || []).find((x) => x.id === itemId);
        if (!q) return;
        this.currentMission = {
          kind: "quest",
          data: q
        };
        this.worldConfig = {
          interpreter: q.interpreter,
          gridSize: q.gridSize,
          heroStart: { ...q.heroStart },
          heroGoal: q.heroGoal ? { ...q.heroGoal } : null,
          letters: (q.letters || []).map((l) => ({ ...l })),
          targetLetters: (q.targetLetters || []).map((l) => ({ ...l })),
          requiredBeacons: (q.requiredBeacons || []).map((b) => ({ ...b })),
          obstacles: (q.obstacles || []).map((o) => ({ ...o })),
          enemies: (q.enemies || []).map((e) => ({ ...e }))
        };
        this.elCode.value = translateCode(q.starterCode, this.lang);
      } else if (this.mode === "classic") {
        const s = (window.EDUKA_CLASSIC_BUNDLE.samples || []).find((x) => x.id === itemId);
        if (!s) return;
        const parsed = parseAlgorithmFile(s.raw, s.id);
        this.currentMission = {
          kind: "classic",
          id: s.id,
          parsed
        };
        this.worldConfig = parsed;
        this.elCode.value = translateCode(parsed.canonicalCode, this.lang);
      } else if (this.mode === "exercises") {
        const ex = (window.EDUKA_CLASSIC_BUNDLE.exercises || []).find((x) => x.id === itemId);
        if (!ex) return;
        const parsed = parseAlgorithmFile(ex.raw, ex.id);
        this.hero = parsed.interpreter;
        document.querySelectorAll("[data-hero]").forEach((b) =>
          b.classList.toggle("active", b.dataset.hero === this.hero)
        );
        this.currentMission = {
          kind: "exercise",
          id: ex.id,
          parsed
        };
        this.worldConfig = parsed;
        this.elCode.value = translateCode(parsed.canonicalCode, this.lang);
        this._renderCommandPalette();
      } else if (this.mode === "sandbox") {
        this.currentMission = { kind: "sandbox" };
        this.worldConfig = {
          interpreter: this.hero,
          gridSize: 10,
          heroStart: { x: 1, y: 1, dx: 1, dy: 0 },
          heroGoal: { x: 10, y: 10 },
          letters: [{ x: 3, y: 2, char: "A" }],
          obstacles: [{ x: 5, y: 5, type: "wall" }],
          enemies: [
            {
              id: "custom-enemy",
              type: this.hero === "ant" ? "patrol" : this.hero === "kng" ? "eraser" : "drone",
              name: "Страж",
              x: 6,
              y: 3,
              dx: 0,
              dy: 1,
              minX: 6,
              maxX: 6,
              minY: 2,
              maxY: 7
            }
          ]
        };
        this.elCode.value = translateCode("Begin\n  \nEnd", this.lang);
      }

      this._refreshMissionCard();
      this.resetSimulation();
    }

    _refreshMissionCard() {
      if (!this.currentMission) return;
      if (this.currentMission.kind === "quest") {
        const q = this.currentMission.data;
        this.elMissionBadge.textContent = `Кампания 2.0 • ${q.difficulty}`;
        this.elMissionTitle.textContent = q.title[this.lang] || q.title.ru;
        this.elMissionDesc.textContent = q.description[this.lang] || q.description.ru;
        this.elMissionHint.textContent = `💡 ${q.hint[this.lang] || q.hint.ru}`;
        this.elMissionHint.style.display = "block";
      } else if (this.currentMission.kind === "classic") {
        this.elMissionBadge.textContent = "Классический пример Eduka+ 1.6";
        this.elMissionTitle.textContent = `Алгоритм ${this.currentMission.id}`;
        this.elMissionDesc.textContent =
          "Оригинальный пример из пакета Standard Eduka+ Samples Suite. Запустите программу или пройдите её пошагово в Time-Travel отладчике.";
        this.elMissionHint.textContent =
          "💡 Вы можете переключать язык (RU / RO / EN) в верхней панели — код алгоритма мгновенно переведётся!";
        this.elMissionHint.style.display = "block";
      } else if (this.currentMission.kind === "exercise") {
        const p = this.currentMission.parsed;
        const info = (p.descriptions && (p.descriptions[this.lang] || p.descriptions.ru || p.descriptions.en)) || {
          title: this.currentMission.id,
          description: "",
          restrictions: ""
        };
        this.elMissionBadge.textContent = `Задача .ETK • Автор: ${p.author} • ${p.durationMinutes} мин.`;
        this.elMissionTitle.textContent = info.title;
        this.elMissionDesc.textContent = info.description;
        this.elMissionHint.textContent = `📌 Ограничения: ${info.restrictions}. Переключите вкладку «Целевое поле», чтобы увидеть требуемый результат.`;
        this.elMissionHint.style.display = "block";
      } else {
        this.elMissionBadge.textContent = "Песочница / Конструктор 2.0";
        this.elMissionTitle.textContent = "Создайте собственное испытание";
        this.elMissionDesc.textContent =
          "Выберите инструмент конструктора ниже и кликайте по клеткам поля, чтобы расставить стены, ямы, шипы, тонкий лёд, буквы или патрульных врагов!";
        this.elMissionHint.style.display = "none";
      }
    }

    _renderCommandPalette() {
      const kw = LANGUAGES[this.lang].keywords;
      this.elPaletteChips.innerHTML = "";

      const addChip = (label, snippet, extraClass = "") => {
        const btn = document.createElement("button");
        btn.className = `chip-btn ${extraClass}`.trim();
        btn.textContent = label;
        btn.addEventListener("click", () => this._insertSnippet(snippet));
        this.elPaletteChips.appendChild(btn);
      };

      if (this.activePaletteTab === "basic") {
        if (this.hero === "ant") {
          addChip(kw.Right, `${kw.Right}\n`);
          addChip(kw.Left, `${kw.Left}\n`);
          addChip(kw.Up, `${kw.Up}\n`);
          addChip(kw.Down, `${kw.Down}\n`);
        } else if (this.hero === "kng") {
          addChip(kw.Step, `${kw.Step}\n`);
          addChip(kw.Jump, `${kw.Jump}\n`);
          addChip(kw.Rotate, `${kw.Rotate}\n`);
        } else if (this.hero === "tux") {
          addChip(kw.Step, `${kw.Step}\n`);
          addChip(kw.Rotate, `${kw.Rotate}\n`);
          addChip(kw.Pick, `${kw.Pick}\n`);
          addChip(kw.Drop, `${kw.Drop}\n`);
          addChip(kw.Swap, `${kw.Swap}\n`);
          addChip(`${kw.Memorize} 'M'`, `${kw.Memorize} \`Base'\n`);
          addChip(`${kw.Restore} 'M'`, `${kw.Restore} \`Base'\n`);
          addChip(`${kw.Forget} 'M'`, `${kw.Forget} \`Base'\n`);
        }
        addChip(`⏳ ${kw.Wait} (2.0)`, `${kw.Wait}\n`, "world2-chip");
        addChip(`${kw.Call} 'Proc'`, `${kw.Call} \`MyProc'\n`);
      } else if (this.activePaletteTab === "compound") {
        const defCond = this.hero === "tux" ? kw["Border Will Follow"] : kw.IsBorder;
        addChip(
          `${kw.Repeat} N ${kw.Times}`,
          `${kw.Repeat} \`4' ${kw.Times}\n  \n${kw["End Repeat"]}\n`
        );
        addChip(
          `${kw.While} ... ${kw.Do}`,
          `${kw.While} ${kw.Not} ${defCond} ${kw.Do}\n  \n${kw["End While"]}\n`
        );
        addChip(
          `${kw.Repeat} ... ${kw.Until}`,
          `${kw.Repeat}\n  \n${kw.Until} ${defCond}\n`
        );
        addChip(
          `${kw.If} ... ${kw.Then}`,
          `${kw.If} ${defCond} ${kw.Then}\n  \n${kw["End If"]}\n`
        );
        addChip(
          `${kw.If} ... ${kw.Else}`,
          `${kw.If} ${defCond} ${kw.Then}\n  \n${kw.Else}\n  \n${kw["End If"]}\n`
        );
        addChip(
          `${kw.Procedure}`,
          `${kw.Procedure} \`MyProc'\n  \n${kw["End Procedure"]}\n\n`
        );
      } else if (this.activePaletteTab === "conditions") {
        addChip(kw.Not, `${kw.Not} `, "cond-chip");
        if (this.hero === "ant") {
          addChip(kw.IsBorder, kw.IsBorder, "cond-chip");
        } else if (this.hero === "kng") {
          addChip(kw.IsBorder, kw.IsBorder, "cond-chip");
          addChip(kw.IsLine, kw.IsLine, "cond-chip");
        } else if (this.hero === "tux") {
          addChip(kw["Border Will Follow"], kw["Border Will Follow"], "cond-chip");
          addChip(kw["Cell Contains Letter"], kw["Cell Contains Letter"], "cond-chip");
          addChip(kw["Pocket Contains Letter"], kw["Pocket Contains Letter"], "cond-chip");
          addChip(`${kw["Can Remember"]} 'M'`, `${kw["Can Remember"]} \`Base'`, "cond-chip");
          addChip(kw["Cell = Pocket"], kw["Cell = Pocket"], "cond-chip");
          addChip(kw["Cell > Pocket"], kw["Cell > Pocket"], "cond-chip");
          addChip(kw["Cell < Pocket"], kw["Cell < Pocket"], "cond-chip");
          addChip(`${kw["Cell ="]} 'A'`, `${kw["Cell ="]} \`A'`, "cond-chip");
          addChip(kw["Cell Is Uppercase"], kw["Cell Is Uppercase"], "cond-chip");
          addChip(kw["Pocket Is Uppercase"], kw["Pocket Is Uppercase"], "cond-chip");
        }
        // World 2.0 universal sensors
        addChip(`🧱 ${kw.IsObstacle}`, kw.IsObstacle, "world2-chip");
        addChip(`⚠️ ${kw.IsHazard}`, kw.IsHazard, "world2-chip");
        addChip(`🕷️ ${kw.IsEnemyAhead}`, kw.IsEnemyAhead, "world2-chip");
        addChip(`📡 ${kw.IsEnemyNear}`, kw.IsEnemyNear, "world2-chip");
      }
    }

    _insertSnippet(text) {
      const ta = this.elCode;
      const start = ta.selectionStart || 0;
      const end = ta.selectionEnd || 0;
      const val = ta.value;
      ta.value = val.slice(0, start) + text + val.slice(end);
      ta.selectionStart = ta.selectionEnd = start + text.length;
      ta.focus();
      this._updateGutter();
    }

    _updateGutter() {
      const lines = this.elCode.value.split("\n");
      this.elGutter.innerHTML = "";
      for (let i = 1; i <= lines.length; i++) {
        const row = document.createElement("div");
        row.className = "gutter-line";
        if (this.breakpoints.has(i)) row.classList.add("has-bp");
        if (this.activeLine === i) row.classList.add("active-line");
        if (this.errorLine === i) row.classList.add("error-line");

        const dot = document.createElement("span");
        dot.className = "bp-dot";
        const num = document.createElement("span");
        num.textContent = String(i);
        row.appendChild(dot);
        row.appendChild(num);

        row.addEventListener("click", () => {
          if (this.breakpoints.has(i)) this.breakpoints.delete(i);
          else this.breakpoints.add(i);
          this._updateGutter();
        });
        this.elGutter.appendChild(row);
      }
    }

    checkSyntax() {
      const res = this.vm.compile(this.elCode.value, this.lang);
      if (res.ok) {
        this.errorLine = null;
        this._updateGutter();
        this._playSound("info");
        this._log("ok", LANGUAGES[this.lang].ui.syntaxOk);
        return true;
      } else {
        this.errorLine = res.error.line;
        this._updateGutter();
        this._playSound("error");
        this._log("err", `[${LANGUAGES[this.lang].ui.lineLabel} ${res.error.line}] ${res.error.message}`);
        return false;
      }
    }

    resetSimulation() {
      this.pauseRun();
      this.activeLine = null;
      this.errorLine = null;
      this.vm.reset(this.worldConfig, this.elCode.value, this.lang);
      this.elStepSlider.max = 0;
      this.elStepSlider.value = 0;
      this._applySnapshot(this.vm.getCurrentSnapshot());
    }

    _ensureTraceBuilt() {
      if (this.vm.snapshots.length <= 1) {
        const res = this.vm.buildTrace(this.elCode.value, this.lang);
        if (!res.ok && this.vm.compileError) {
          this.errorLine = res.error.line;
          this._updateGutter();
          this._playSound("error");
          this._log("err", `[${LANGUAGES[this.lang].ui.lineLabel} ${res.error.line}] ${res.error.message}`);
          return false;
        }
        this.elStepSlider.max = Math.max(0, this.vm.snapshots.length - 1);
      }
      return true;
    }

    toggleRun() {
      if (this.playTimer) {
        this.pauseRun();
        return;
      }
      // Always rebuild trace from current editor text if at step 0 or finished
      if (this.vm.cursor === 0 || !this.vm.canStepForward()) {
        this.vm.reset(this.worldConfig, this.elCode.value, this.lang);
        if (!this._ensureTraceBuilt()) return;
      }

      const ui = LANGUAGES[this.lang].ui;
      document.getElementById("btnRun").textContent = ui.btnPause;

      this.playTimer = setInterval(() => {
        if (!this.vm.canStepForward()) {
          this.pauseRun();
          this._onTraceEndReached();
          return;
        }
        const snap = this.vm.stepForward();
        this._playSound("tick");
        this._applySnapshot(snap);

        if (this.breakpoints.has(snap.line)) {
          this.pauseRun();
          this._log("info", `🔴 Точка останова на строке ${snap.line}`);
        }
      }, this.speedMs);
    }

    pauseRun() {
      if (this.playTimer) {
        clearInterval(this.playTimer);
        this.playTimer = null;
      }
      document.getElementById("btnRun").textContent = LANGUAGES[this.lang].ui.btnRun;
    }

    stepForward() {
      this.pauseRun();
      if (this.vm.snapshots.length <= 1) {
        if (!this._ensureTraceBuilt()) return;
      }
      if (this.vm.canStepForward()) {
        const snap = this.vm.stepForward();
        this._playSound("tick");
        this._applySnapshot(snap);
        if (!this.vm.canStepForward()) {
          this._onTraceEndReached();
        }
      }
    }

    stepBackward() {
      this.pauseRun();
      if (this.vm.canStepBackward()) {
        const snap = this.vm.stepBackward();
        this._applySnapshot(snap);
      }
    }

    _onTraceEndReached() {
      if (this.vm.runtimeError) {
        this.errorLine = this.vm.runtimeError.line;
        this._updateGutter();
        this._playSound("rerror");
        this._log("err", `[${LANGUAGES[this.lang].ui.lineLabel} ${this.vm.runtimeError.line}] ${this.vm.runtimeError.message}`);
      } else if (this.vm.missionSolved === true) {
        this._playSound("success");
        this._log("ok", LANGUAGES[this.lang].ui.statusSuccess);
      } else if (this.vm.missionSolved === false) {
        this._playSound("info");
        this._log("info", "Алгоритм завершён, но целевые условия задания ещё не выполнены.");
      } else {
        this._playSound("info");
        this._log("ok", `Алгоритм успешно завершён за ${this.vm.snapshots.length - 1} шагов.`);
      }
    }

    _applySnapshot(snap) {
      if (!snap) return;
      this.activeLine = snap.stepIndex > 0 ? snap.line : null;
      this.elStepSlider.value = snap.stepIndex;
      const total = Math.max(0, this.vm.snapshots.length - 1);
      this.elStepCounter.textContent = `${LANGUAGES[this.lang].ui.stepCounter}: ${snap.stepIndex} / ${total}`;

      const w = snap.world;
      const dirArrow = w.hero.dx === 1 ? "→" : w.hero.dx === -1 ? "←" : w.hero.dy === 1 ? "↓" : "↑";
      this.elHeroCoords.textContent = `(${w.hero.x}, ${w.hero.y}) ${dirArrow}`;
      this.elPocketVal.textContent = w.pocket !== null ? `'${w.pocket}'` : LANGUAGES[this.lang].ui.pocketEmpty;

      const memEntries = Object.entries(w.memories || {}).map(
        ([k, arr]) => `${k}[${arr.map((p) => `${p.x},${p.y}`).join("→")}]`
      );
      this.elMemoriesVal.textContent =
        memEntries.length > 0 ? memEntries.join(" ") : LANGUAGES[this.lang].ui.memoriesEmpty;

      this._updateGutter();
      this.renderer.render(w);
    }

    _handleCanvasClick(e) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const px = (e.clientX - rect.left) * scaleX;
      const py = (e.clientY - rect.top) * scaleY;

      const curSnap = this.vm.getCurrentSnapshot();
      const pt = this.renderer.pixelToGrid(px, py, curSnap.world);

      if (this.mode !== "sandbox") {
        // In non-sandbox modes, clicking logs cell inspection info
        this._log("info", `Клетка/Узел (${pt.x}, ${pt.y})`);
        return;
      }

      // Modify worldConfig in Sandbox Map Builder
      const cfg = this.worldConfig;
      const removeAt = (arr) => {
        for (let i = arr.length - 1; i >= 0; i--) {
          if (arr[i].x === pt.x && arr[i].y === pt.y) arr.splice(i, 1);
        }
      };

      if (this.activeBrush === "hero") {
        cfg.heroStart.x = pt.x;
        cfg.heroStart.y = pt.y;
      } else if (this.activeBrush === "goal") {
        cfg.heroGoal = { x: pt.x, y: pt.y };
      } else if (this.activeBrush === "clear") {
        removeAt(cfg.letters);
        removeAt(cfg.obstacles);
        removeAt(cfg.enemies);
      } else if (this.activeBrush === "letter") {
        removeAt(cfg.letters);
        const ch = prompt("Введите букву (A-Z):", "A");
        if (ch && ch.trim()) {
          cfg.letters.push({ x: pt.x, y: pt.y, char: ch.trim()[0] });
        }
      } else if (this.activeBrush === "enemy") {
        removeAt(cfg.enemies);
        cfg.enemies.push({
          id: `e-${Date.now()}`,
          type: this.hero === "ant" ? "patrol" : this.hero === "kng" ? "eraser" : "drone",
          name: "Страж",
          x: pt.x,
          y: pt.y,
          dx: 1,
          dy: 0,
          minX: Math.max(1, pt.x - 2),
          maxX: Math.min(cfg.gridSize, pt.x + 2),
          minY: pt.y,
          maxY: pt.y
        });
      } else {
        removeAt(cfg.obstacles);
        cfg.obstacles.push({ x: pt.x, y: pt.y, type: this.activeBrush, keyChar: "K" });
      }

      this.resetSimulation();
    }

    _handleFileUpload(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const buffer = reader.result;
        let text = new TextDecoder("utf-8").decode(buffer);
        if (text.includes("\uFFFD")) {
          text = new TextDecoder("windows-1251").decode(buffer);
        }
        const parsed = parseAlgorithmFile(text, file.name);
        if (parsed.fileType === "test" && parsed.exercises.length > 0) {
          this.worldConfig = parsed.exercises[0];
        } else {
          this.worldConfig = parsed;
        }
        this.hero = this.worldConfig.interpreter || "ant";
        document.querySelectorAll("[data-hero]").forEach((b) =>
          b.classList.toggle("active", b.dataset.hero === this.hero)
        );
        this.elCode.value = translateCode(this.worldConfig.canonicalCode || "Begin\nEnd", this.lang);
        this._renderCommandPalette();
        this.resetSimulation();
        this._log("ok", `Загружен файл: ${file.name}`);
      };
      reader.readAsArrayBuffer(file);
      e.target.value = "";
    }

    _exportCurrentFile() {
      const snap = this.vm.getCurrentSnapshot();
      const content = serializeAlgorithmFile(snap.world, this.elCode.value);
      const ext = this.hero;
      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `algorithm.${ext}`;
      a.click();
    }

    _exportHtmlReport() {
      const snap = this.vm.getCurrentSnapshot();
      const html = generateHtmlReport(snap.world, this.elCode.value, this.lang, this.elMissionTitle.textContent);
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `eduka-report-${this.hero}.html`;
      a.click();
    }

    _updateUIText() {
      const ui = LANGUAGES[this.lang].ui;
      document.getElementById("modeQuestBtn").textContent = ui.modeQuest;
      document.getElementById("modeClassicBtn").textContent = ui.modeClassic;
      document.getElementById("modeExercisesBtn").textContent = ui.modeExercises;
      document.getElementById("modeSandboxBtn").textContent = ui.modeSandbox;

      document.querySelector('[data-hero="ant"]').textContent = ui.interpreters.ant;
      document.querySelector('[data-hero="kng"]').textContent = ui.interpreters.kng;
      document.querySelector('[data-hero="tux"]').textContent = ui.interpreters.tux;

      document.getElementById("btnCheckSyntax").textContent = ui.btnCheckSyntax;
      document.getElementById("btnRun").textContent = this.playTimer ? ui.btnPause : ui.btnRun;
      document.getElementById("btnStepBack").textContent = ui.btnStepBack;
      document.getElementById("btnStepFwd").textContent = ui.btnStepFwd;
      document.getElementById("btnReset").textContent = ui.btnReset;
      document.getElementById("btnSound").textContent = this.soundEnabled ? ui.soundOn : ui.soundOff;
      document.getElementById("tabPlayGrid").textContent = ui.tabPlayGrid;
      document.getElementById("tabTargetGrid").textContent = ui.tabTargetGrid;
    }

    _log(kind, message) {
      const div = document.createElement("div");
      div.className = `log-entry ${kind}`;
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      div.textContent = `[${time}] ${message}`;
      this.elConsole.prepend(div);
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    window.edukaApp = new EdukaWebApp();
  });
})();
