"use client";

import React, { useEffect, useRef } from "react";
import { WorldState } from "@/core/types";

interface PhaserBoardProps {
  worldState: WorldState;
  viewMode: "play" | "target";
  onCellClick?: (x: number, y: number) => void;
}

export default function PhaserBoard({ worldState, viewMode, onCellClick }: PhaserBoardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<any>(null);
  const sceneRef = useRef<any>(null);
  const latestStateRef = useRef<{ worldState: WorldState; viewMode: "play" | "target" }>({
    worldState,
    viewMode
  });
  const clickCallbackRef = useRef(onCellClick);
  clickCallbackRef.current = onCellClick;
  latestStateRef.current = { worldState, viewMode };

  useEffect(() => {
    let isMounted = true;

    async function initPhaser() {
      if (!containerRef.current || gameRef.current) return;
      const PhaserModule = await import("phaser");
      const Phaser = PhaserModule.default || PhaserModule;
      if (!isMounted || !containerRef.current) return;

      class EdukaPhaserScene extends Phaser.Scene {
        boardGraphics!: any;
        linesGraphics!: any;
        pulseGraphics!: any;
        heroContainer!: any;
        heroPrevGrid: { x: number; y: number } | null = null;
        overlayGroup!: any;
        pulseTweenVal = 0;

        constructor() {
          super({ key: "EdukaPhaserScene" });
        }

        preload() {
          this.load.image("ant-hero", "/assets/sprites/ant-hero.png");
          this.load.image("ant-goal", "/assets/sprites/ant-goal.png");
          this.load.image("ant-wall", "/assets/sprites/ant-wall.png");
          this.load.image("ant-water", "/assets/sprites/ant-water.png");
          this.load.image("ant-bridge", "/assets/sprites/ant-bridge.png");
          this.load.image("ant-plate", "/assets/sprites/ant-plate.png");
          this.load.image("ant-door-closed", "/assets/sprites/ant-door-closed.png");
          this.load.image("ant-spider", "/assets/sprites/ant-spider.png");
          this.load.image("ant-scorpion", "/assets/sprites/ant-scorpion.png");
          this.load.image("ant-crate", "/assets/sprites/ant-crate.png");
          this.load.image("kng-hero", "/assets/sprites/kng-hero.png");
          this.load.image("kng-spike", "/assets/sprites/kng-spike.png");
          this.load.image("kng-core", "/assets/sprites/kng-core.png");
          this.load.image("kng-eraser", "/assets/sprites/kng-eraser.png");
          this.load.image("tux-hero", "/assets/sprites/tux-hero.png");
          this.load.image("tux-ice", "/assets/sprites/tux-ice.png");
          this.load.image("tux-wall", "/assets/sprites/tux-wall.png");
          this.load.image("tux-gate", "/assets/sprites/tux-gate.png");
          this.load.image("tux-drone", "/assets/sprites/tux-drone.png");
          this.load.image("tux-crate", "/assets/sprites/tux-crate.png");
        }

        create() {
          this.boardGraphics = this.add.graphics().setDepth(0);
          this.linesGraphics = this.add.graphics().setDepth(1);
          this.pulseGraphics = this.add.graphics().setDepth(2);
          this.overlayGroup = this.add.group();

          // Hero container with smooth tween support
          this.heroContainer = this.add.container(0, 0);
          this.heroContainer.setDepth(50);

          this.tweens.addCounter({
            from: 0,
            to: 100,
            duration: 1400,
            yoyo: true,
            repeat: -1,
            onUpdate: (tw: any) => {
              this.pulseTweenVal = tw.getValue() / 100;
              this.drawPulseEffects(latestStateRef.current.worldState, latestStateRef.current.viewMode);
            }
          });

          this.input.on("pointerdown", (pointer: any) => {
            const st = latestStateRef.current.worldState;
            const pt = this.pixelToGrid(pointer.x, pointer.y, st);
            if (clickCallbackRef.current) {
              clickCallbackRef.current(pt.x, pt.y);
            }
          });

          sceneRef.current = this;
          this.drawBoard(latestStateRef.current.worldState, latestStateRef.current.viewMode, true);
        }

        pixelToGrid(px: number, py: number, state: WorldState) {
          const N = state.gridSize || 10;
          const pad = 32;
          const boardSize = 520 - pad * 2;
          if (state.interpreter === "kng") {
            const step = boardSize / Math.max(1, N - 1);
            return {
              x: Math.max(1, Math.min(N, Math.round((px - pad) / step) + 1)),
              y: Math.max(1, Math.min(N, Math.round((py - pad) / step) + 1))
            };
          } else {
            const cell = boardSize / N;
            return {
              x: Math.max(1, Math.min(N, Math.floor((px - pad) / cell) + 1)),
              y: Math.max(1, Math.min(N, Math.floor((py - pad) / cell) + 1))
            };
          }
        }

        gridToPixel(gx: number, gy: number, state: WorldState) {
          const N = state.gridSize || 10;
          const pad = 32;
          const boardSize = 520 - pad * 2;
          if (state.interpreter === "kng") {
            const step = boardSize / Math.max(1, N - 1);
            return {
              x: pad + (gx - 1) * step,
              y: pad + (gy - 1) * step,
              unit: step * 0.85
            };
          } else {
            const cell = boardSize / N;
            return {
              x: pad + (gx - 0.5) * cell,
              y: pad + (gy - 0.5) * cell,
              unit: cell
            };
          }
        }

        spawnBurstParticles(px: number, py: number, colorHex: number) {
          for (let i = 0; i < 10; i++) {
            const angle = (Math.PI * 2 * i) / 10;
            const dist = 16 + Math.random() * 16;
            const dot = this.add.circle(px, py, 3.5, colorHex, 0.95);
            dot.setDepth(60);
            this.tweens.add({
              targets: dot,
              x: px + Math.cos(angle) * dist,
              y: py + Math.sin(angle) * dist,
              alpha: 0,
              scale: 0.2,
              duration: 380,
              ease: "Cubic.easeOut",
              onComplete: () => dot.destroy()
            });
          }
        }

        drawPulseEffects(state: WorldState, mode: "play" | "target") {
          if (!this.pulseGraphics) return;
          const pg = this.pulseGraphics;
          pg.clear();

          const W = 520;
          const N = state.gridSize || 10;
          const pad = 32;
          const boardSize = W - pad * 2;
          const isKng = state.interpreter === "kng";
          const isTarget = mode === "target";

          if (isKng) {
            const step = boardSize / Math.max(1, N - 1);
            for (const b of state.beacons || []) {
              const bx = pad + (b.x - 1) * step;
              const by = pad + (b.y - 1) * step;
              const glowColor = b.activated ? 0x22c55e : 0xf59e0b;
              pg.fillStyle(glowColor, 0.22 + 0.14 * this.pulseTweenVal);
              pg.fillCircle(bx, by, 14 + 3 * this.pulseTweenVal);
              pg.fillStyle(glowColor, 0.95);
              pg.fillCircle(bx, by, 7.5 + 1.5 * this.pulseTweenVal);
              pg.lineStyle(2, 0xffffff, 0.95);
              pg.strokeCircle(bx, by, 7.5 + 1.5 * this.pulseTweenVal);
            }
          } else {
            const cell = boardSize / N;
            if (state.heroGoal && state.heroGoal.x >= 1 && state.heroGoal.y >= 1) {
              const gx = pad + (state.heroGoal.x - 1) * cell;
              const gy = pad + (state.heroGoal.y - 1) * cell;
              pg.fillStyle(0x22c55e, 0.14 + 0.1 * this.pulseTweenVal);
              pg.fillRoundedRect(gx + 2, gy + 2, cell - 4, cell - 4, 8);
              pg.lineStyle(2, 0x22c55e, 0.75);
              pg.strokeRoundedRect(gx + 2, gy + 2, cell - 4, cell - 4, 8);
            }
            if (state.interpreter === "ant") {
              for (const obs of state.obstacles || []) {
                if (obs.type === "plate" && this.textures.exists("ant-plate")) {
                  const ox = pad + (obs.x - 1) * cell;
                  const oy = pad + (obs.y - 1) * cell;
                  pg.fillStyle(0xeab308, 0.12 + 0.1 * this.pulseTweenVal);
                  pg.fillRoundedRect(ox + 2, oy + 2, cell - 4, cell - 4, 7);
                }
              }
            }
          }

          if (!isTarget && state.enemies) {
            for (const enemy of state.enemies) {
              if (enemy.neutralized) continue;
              const ePos = this.gridToPixel(enemy.x, enemy.y, state);
              const r = Math.max(12, ePos.unit * 0.35);
              if (state.interpreter === "ant" && enemy.type === "patrol" && this.textures.exists("ant-spider")) {
                pg.fillStyle(0xef4444, 0.16 + 0.08 * this.pulseTweenVal);
                pg.fillCircle(ePos.x, ePos.y, r * 1.15);
              } else if (state.interpreter === "ant" && enemy.type === "scorpion" && this.textures.exists("ant-scorpion")) {
                pg.fillStyle(0xf97316, 0.18 + 0.1 * this.pulseTweenVal);
                pg.fillCircle(ePos.x, ePos.y, r * 1.2);
              } else if (state.interpreter === "kng" && enemy.type === "eraser" && this.textures.exists("kng-eraser")) {
                pg.fillStyle(0xd946ef, 0.18 + 0.1 * this.pulseTweenVal);
                pg.fillCircle(ePos.x, ePos.y, r * 1.18);
              } else if (state.interpreter === "tux" && enemy.type === "drone" && this.textures.exists("tux-drone")) {
                pg.fillStyle(0xef4444, 0.16 + 0.1 * this.pulseTweenVal);
                pg.fillCircle(ePos.x, ePos.y, r * 1.18);
              }
            }
          }
        }

        drawBoard(state: WorldState, mode: "play" | "target", animateHero = false) {
          if (!this.boardGraphics) return;
          const g = this.boardGraphics;
          const lg = this.linesGraphics;
          g.clear();
          lg.clear();
          this.overlayGroup.clear(true, true);
          this.drawPulseEffects(state, mode);

          const W = 520;
          const H = 520;
          const N = state.gridSize || 10;
          const pad = 32;
          const boardSize = W - pad * 2;
          const isKng = state.interpreter === "kng";
          const isTarget = mode === "target";

          // Background plate
          const bgColor =
            state.interpreter === "tux" ? 0x081526 : state.interpreter === "ant" ? 0x121622 : 0x09191c;
          g.fillStyle(bgColor, 1);
          g.fillRoundedRect(0, 0, W, H, 12);

          if (isKng) {
            const step = boardSize / Math.max(1, N - 1);
            g.lineStyle(1, 0x10b981, 0.18);
            for (let i = 1; i <= N; i++) {
              const p = pad + (i - 1) * step;
              g.lineBetween(p, pad, p, pad + boardSize);
              g.lineBetween(pad, p, pad + boardSize, p);

              const tTop = this.add
                .text(p, pad * 0.45, String(i), { fontSize: "11px", color: "#64748b" })
                .setOrigin(0.5);
              const tLeft = this.add
                .text(pad * 0.45, p, String(i), { fontSize: "11px", color: "#64748b" })
                .setOrigin(0.5);
              this.overlayGroup.add(tTop);
              this.overlayGroup.add(tLeft);
            }

            g.lineStyle(2.5, 0x10b981, 0.9);
            g.strokeRect(pad, pad, boardSize, boardSize);

            // Ghost target lines
            if (!isTarget && state.targetLines && state.targetLines.length > 0) {
              lg.lineStyle(7, 0x38bdf8, 0.25);
              for (const seg of state.targetLines) {
                lg.lineBetween(
                  pad + (seg.x1 - 1) * step,
                  pad + (seg.y1 - 1) * step,
                  pad + (seg.x2 - 1) * step,
                  pad + (seg.y2 - 1) * step
                );
              }
            }

            // Drawn Kangaroo lines
            const activeLines = isTarget ? state.targetLines || [] : state.lines || [];
            lg.lineStyle(4.5, 0x34d399, 1);
            for (const seg of activeLines) {
              lg.lineBetween(
                pad + (seg.x1 - 1) * step,
                pad + (seg.y1 - 1) * step,
                pad + (seg.x2 - 1) * step,
                pad + (seg.y2 - 1) * step
              );
            }

            // Node obstacles (beacons are rendered on pulseGraphics)
            for (const obs of state.obstacles || []) {
              const ox = pad + (obs.x - 1) * step;
              const oy = pad + (obs.y - 1) * step;
              const obsSize = Math.max(32, step * 0.72);
              if (obs.type === "spike" && this.textures.exists("kng-spike")) {
                const spImg = this.add.image(ox, oy, "kng-spike").setDisplaySize(obsSize, obsSize);
                this.overlayGroup.add(spImg);
              } else if (obs.type !== "spike" && this.textures.exists("kng-core")) {
                const coreImg = this.add.image(ox, oy, "kng-core").setDisplaySize(obsSize * 1.05, obsSize * 1.05);
                this.overlayGroup.add(coreImg);
              } else {
                const icon = obs.type === "spike" ? "⚙️" : "🧱";
                const txt = this.add.text(ox, oy, icon, { fontSize: "19px" }).setOrigin(0.5);
                this.overlayGroup.add(txt);
              }
            }
          } else {
            const cell = boardSize / N;
            g.lineStyle(1, state.interpreter === "tux" ? 0x38bdf8 : 0x94a3b8, 0.16);
            for (let i = 1; i <= N; i++) {
              const p = pad + (i - 0.5) * cell;
              const tTop = this.add
                .text(p, pad * 0.45, String(i), { fontSize: "11px", color: "#64748b" })
                .setOrigin(0.5);
              const tLeft = this.add
                .text(pad * 0.45, p, String(i), { fontSize: "11px", color: "#64748b" })
                .setOrigin(0.5);
              this.overlayGroup.add(tTop);
              this.overlayGroup.add(tLeft);
            }

            for (let r = 0; r < N; r++) {
              for (let c = 0; c < N; c++) {
                g.strokeRect(pad + c * cell, pad + r * cell, cell, cell);
              }
            }

            g.lineStyle(2.5, state.interpreter === "tux" ? 0x38bdf8 : 0xf59e0b, 0.9);
            g.strokeRect(pad, pad, boardSize, boardSize);

            // Ghost Target Letters
            if (!isTarget && state.targetLetters) {
              for (const tl of state.targetLetters) {
                const cx = pad + (tl.x - 1) * cell;
                const cy = pad + (tl.y - 1) * cell;
                g.fillStyle(0x22c55e, 0.12);
                g.fillRoundedRect(cx + 4, cy + 4, cell - 8, cell - 8, 6);
                g.lineStyle(1.5, 0x22c55e, 0.45);
                g.strokeRoundedRect(cx + 4, cy + 4, cell - 8, cell - 8, 6);
                const gt = this.add
                  .text(cx + cell / 2, cy + cell / 2, tl.char, {
                    fontSize: `${Math.round(cell * 0.42)}px`,
                    fontFamily: "monospace",
                    fontStyle: "bold",
                    color: "rgba(134, 239, 172, 0.45)"
                  })
                  .setOrigin(0.5);
                this.overlayGroup.add(gt);
              }
            }

            // Hero Goal Flag / Anthill Base (pulsing frame rendered on pulseGraphics)
            if (state.heroGoal && state.heroGoal.x >= 1 && state.heroGoal.y >= 1) {
              const gx = pad + (state.heroGoal.x - 1) * cell;
              const gy = pad + (state.heroGoal.y - 1) * cell;
              if (state.interpreter === "ant" && this.textures.exists("ant-goal")) {
                const goalImg = this.add
                  .image(gx + cell / 2, gy + cell / 2, "ant-goal")
                  .setDisplaySize(cell * 0.94, cell * 0.94);
                this.overlayGroup.add(goalImg);
              } else {
                const flag = this.add
                  .text(gx + cell / 2, gy + cell / 2, "🏁", {
                    fontSize: `${Math.round(cell * 0.42)}px`
                  })
                  .setOrigin(0.5);
                this.overlayGroup.add(flag);
              }
            }

            // Cell Obstacles
            const isAnt = state.interpreter === "ant";
            const isTux = state.interpreter === "tux";
            for (const obs of state.obstacles || []) {
              const ox = pad + (obs.x - 1) * cell;
              const oy = pad + (obs.y - 1) * cell;
              const cx = ox + cell / 2;
              const cy = oy + cell / 2;

              if (isTux) {
                if (obs.type === "thin_ice" && this.textures.exists("tux-ice")) {
                  const img = this.add.image(cx, cy, "tux-ice").setDisplaySize(cell * 0.94, cell * 0.94);
                  this.overlayGroup.add(img);
                  continue;
                }
                if (obs.type === "wall" && this.textures.exists("tux-wall")) {
                  const img = this.add.image(cx, cy, "tux-wall").setDisplaySize(cell * 0.95, cell * 0.95);
                  this.overlayGroup.add(img);
                  continue;
                }
                if ((obs.type === "pit" || obs.type === "water") && this.textures.exists("ant-water")) {
                  const img = this.add.image(cx, cy, "ant-water").setDisplaySize(cell * 0.95, cell * 0.95);
                  this.overlayGroup.add(img);
                  continue;
                }
                if ((obs.type === "door" || obs.type === "gate") && this.textures.exists("tux-gate")) {
                  if (obs.open) {
                    g.fillStyle(0x14532d, 0.35);
                    g.fillRoundedRect(ox + 3, oy + 3, cell - 6, cell - 6, 7);
                    g.lineStyle(2, 0x22c55e, 0.9);
                    g.strokeRoundedRect(ox + 3, oy + 3, cell - 6, cell - 6, 7);
                    const gImg = this.add
                      .image(cx, cy, "tux-gate")
                      .setDisplaySize(cell * 0.9, cell * 0.9)
                      .setAlpha(0.22);
                    this.overlayGroup.add(gImg);
                  } else {
                    const gImg = this.add.image(cx, cy, "tux-gate").setDisplaySize(cell * 0.95, cell * 0.95);
                    this.overlayGroup.add(gImg);
                  }
                  continue;
                }
              }

              if (isAnt) {
                if (obs.type === "wall" && this.textures.exists("ant-wall")) {
                  const img = this.add.image(cx, cy, "ant-wall").setDisplaySize(cell * 0.95, cell * 0.95);
                  this.overlayGroup.add(img);
                  continue;
                }
                if ((obs.type === "pit" || obs.type === "water") && this.textures.exists("ant-water")) {
                  const img = this.add.image(cx, cy, "ant-water").setDisplaySize(cell * 0.95, cell * 0.95);
                  this.overlayGroup.add(img);
                  continue;
                }
                if (obs.type === "bridge" && this.textures.exists("ant-bridge")) {
                  if (this.textures.exists("ant-water")) {
                    const wImg = this.add
                      .image(cx, cy, "ant-water")
                      .setDisplaySize(cell * 0.95, cell * 0.95)
                      .setAlpha(0.75);
                    this.overlayGroup.add(wImg);
                  }
                  const bImg = this.add.image(cx, cy, "ant-bridge").setDisplaySize(cell * 0.98, cell * 0.98);
                  this.overlayGroup.add(bImg);
                  continue;
                }
                if (obs.type === "plate" && this.textures.exists("ant-plate")) {
                  const pImg = this.add.image(cx, cy, "ant-plate").setDisplaySize(cell * 0.9, cell * 0.9);
                  this.overlayGroup.add(pImg);
                  continue;
                }
                if ((obs.type === "door" || obs.type === "gate") && this.textures.exists("ant-door-closed")) {
                  if (obs.open) {
                    g.fillStyle(0x14532d, 0.35);
                    g.fillRoundedRect(ox + 3, oy + 3, cell - 6, cell - 6, 7);
                    g.lineStyle(2, 0x22c55e, 0.9);
                    g.strokeRoundedRect(ox + 3, oy + 3, cell - 6, cell - 6, 7);
                    const dImg = this.add
                      .image(cx, cy, "ant-door-closed")
                      .setDisplaySize(cell * 0.9, cell * 0.9)
                      .setAlpha(0.22);
                    this.overlayGroup.add(dImg);
                  } else {
                    const dImg = this.add
                      .image(cx, cy, "ant-door-closed")
                      .setDisplaySize(cell * 0.95, cell * 0.95);
                    this.overlayGroup.add(dImg);
                  }
                  continue;
                }
              }

              let fill = 0x334155;
              let stroke = 0x64748b;
              let emoji = "🧱";
              if (obs.type === "pit" || obs.type === "water") {
                fill = 0x0369a1;
                stroke = 0x38bdf8;
                emoji = "🌊";
              } else if (obs.type === "bridge") {
                fill = 0x713f12;
                stroke = 0xfacc15;
                emoji = "🪵";
              } else if (obs.type === "thin_ice") {
                fill = 0x164e63;
                stroke = 0x7dd3fc;
                emoji = "🧊";
              } else if (obs.type === "plate") {
                fill = 0x713f12;
                stroke = 0xeab308;
                emoji = "🟨";
              } else if (obs.type === "door" || obs.type === "gate") {
                fill = obs.open ? 0x14532d : 0x7f1d1d;
                stroke = obs.open ? 0x22c55e : 0xef4444;
                emoji = obs.open ? "🔓" : "🚪";
              } else if (obs.type === "spike") {
                fill = 0x7f1d1d;
                stroke = 0xef4444;
                emoji = "⚙️";
              }
              g.fillStyle(fill, 0.45);
              g.fillRoundedRect(ox + 3, oy + 3, cell - 6, cell - 6, 6);
              g.lineStyle(2, stroke, 0.85);
              g.strokeRoundedRect(ox + 3, oy + 3, cell - 6, cell - 6, 6);
              const em = this.add
                .text(cx, cy, emoji, {
                  fontSize: `${Math.round(cell * 0.42)}px`
                })
                .setOrigin(0.5);
              this.overlayGroup.add(em);
            }

            // Penguin Memory Beacons
            if (!isTarget && state.interpreter === "tux" && state.memories) {
              for (const [memName, stack] of Object.entries(state.memories)) {
                stack.forEach((pt, idx) => {
                  const mx = pad + (pt.x - 1) * cell;
                  const my = pad + (pt.y - 1) * cell;
                  g.lineStyle(2, 0xa855f7, 0.9);
                  g.strokeCircle(mx + cell / 2, my + cell / 2, cell * 0.38);
                  const mt = this.add.text(mx + 4, my + 3, `${memName}#${idx + 1}`, {
                    fontSize: "10px",
                    fontFamily: "monospace",
                    color: "#e9d5ff",
                    fontStyle: "bold"
                  });
                  this.overlayGroup.add(mt);
                });
              }
            }

            // Letters
            const lettersToDraw = isTarget ? state.targetLetters || [] : state.letters || [];
            for (const l of lettersToDraw) {
              const lx = pad + (l.x - 1) * cell;
              const ly = pad + (l.y - 1) * cell;
              const cx = lx + cell / 2;
              const cy = ly + cell / 2;
              if (state.interpreter === "ant" && this.textures.exists("ant-crate")) {
                const crateImg = this.add.image(cx, cy, "ant-crate").setDisplaySize(cell * 0.9, cell * 0.9);
                this.overlayGroup.add(crateImg);
                const lt = this.add
                  .text(cx, cy, l.char, {
                    fontSize: `${Math.round(cell * 0.45)}px`,
                    fontFamily: "monospace",
                    fontStyle: "bold",
                    color: "#fffbeb",
                    stroke: "#291408",
                    strokeThickness: 4
                  })
                  .setOrigin(0.5);
                this.overlayGroup.add(lt);
              } else if (state.interpreter === "tux" && this.textures.exists("tux-crate")) {
                const crateImg = this.add.image(cx, cy, "tux-crate").setDisplaySize(cell * 0.9, cell * 0.9);
                this.overlayGroup.add(crateImg);
                const lt = this.add
                  .text(cx, cy, l.char, {
                    fontSize: `${Math.round(cell * 0.45)}px`,
                    fontFamily: "monospace",
                    fontStyle: "bold",
                    color: "#f0f9ff",
                    stroke: "#082f49",
                    strokeThickness: 4
                  })
                  .setOrigin(0.5);
                this.overlayGroup.add(lt);
              } else {
                const pBox = cell * 0.12;
                g.fillStyle(state.interpreter === "ant" ? 0x78350f : 0x0c4a6e, 0.95);
                g.fillRoundedRect(lx + pBox, ly + pBox, cell - pBox * 2, cell - pBox * 2, 7);
                g.lineStyle(2, state.interpreter === "ant" ? 0xf59e0b : 0x38bdf8, 1);
                g.strokeRoundedRect(lx + pBox, ly + pBox, cell - pBox * 2, cell - pBox * 2, 7);
                const lt = this.add
                  .text(cx, cy, l.char, {
                    fontSize: `${Math.round(cell * 0.46)}px`,
                    fontFamily: "monospace",
                    fontStyle: "bold",
                    color: "#ffffff"
                  })
                  .setOrigin(0.5);
                this.overlayGroup.add(lt);
              }
            }
          }

          // Enemies
          if (!isTarget && state.enemies) {
            for (const enemy of state.enemies) {
              const ePos = this.gridToPixel(enemy.x, enemy.y, state);
              if (enemy.neutralized) {
                g.fillStyle(0x22c55e, 0.3);
                g.fillCircle(ePos.x, ePos.y, 16);
                const lockTxt = this.add.text(ePos.x, ePos.y, "🔒", { fontSize: "16px" }).setOrigin(0.5);
                this.overlayGroup.add(lockTxt);
                continue;
              }
              if (enemy.minX !== undefined && enemy.maxX !== undefined) {
                const p1 = this.gridToPixel(enemy.minX, enemy.minY ?? enemy.y, state);
                const p2 = this.gridToPixel(enemy.maxX, enemy.maxY ?? enemy.y, state);
                g.lineStyle(2.5, 0xef4444, 0.35);
                g.lineBetween(p1.x, p1.y, p2.x, p2.y);
              }
              const r = Math.max(12, ePos.unit * 0.35);
              if (state.interpreter === "ant" && enemy.type === "patrol" && this.textures.exists("ant-spider")) {
                const spImg = this.add
                  .image(ePos.x, ePos.y, "ant-spider")
                  .setDisplaySize(Math.max(36, ePos.unit * 0.92), Math.max(36, ePos.unit * 0.92));
                const eAngle = Math.atan2(enemy.dy || 0, enemy.dx ?? 1);
                spImg.setRotation(eAngle);
                this.overlayGroup.add(spImg);
              } else if (state.interpreter === "ant" && enemy.type === "scorpion" && this.textures.exists("ant-scorpion")) {
                const scImg = this.add
                  .image(ePos.x, ePos.y, "ant-scorpion")
                  .setDisplaySize(Math.max(38, ePos.unit * 0.96), Math.max(38, ePos.unit * 0.96));
                const eAngle = Math.atan2(enemy.dy || 0, enemy.dx ?? 1);
                scImg.setRotation(eAngle);
                this.overlayGroup.add(scImg);
              } else if (state.interpreter === "kng" && enemy.type === "eraser" && this.textures.exists("kng-eraser")) {
                const erImg = this.add
                  .image(ePos.x, ePos.y, "kng-eraser")
                  .setDisplaySize(Math.max(36, ePos.unit * 0.88), Math.max(36, ePos.unit * 0.88));
                const eAngle = Math.atan2(enemy.dy || 0, enemy.dx ?? 1);
                erImg.setRotation(eAngle);
                this.overlayGroup.add(erImg);
              } else if (state.interpreter === "tux" && enemy.type === "drone" && this.textures.exists("tux-drone")) {
                const drImg = this.add
                  .image(ePos.x, ePos.y, "tux-drone")
                  .setDisplaySize(Math.max(36, ePos.unit * 0.9), Math.max(36, ePos.unit * 0.9));
                const eAngle = Math.atan2(enemy.dy || 0, enemy.dx ?? 1);
                drImg.setRotation(eAngle);
                this.overlayGroup.add(drImg);
              } else {
                g.fillStyle(0x991b1b, 0.95);
                g.fillCircle(ePos.x, ePos.y, r);
                g.lineStyle(2, 0xef4444, 1);
                g.strokeCircle(ePos.x, ePos.y, r);
                const icon = enemy.type === "patrol" ? "🕷️" : enemy.type === "eraser" ? "👾" : "🤖";
                const et = this.add
                  .text(ePos.x, ePos.y, icon, { fontSize: `${Math.round(r * 1.15)}px` })
                  .setOrigin(0.5);
                this.overlayGroup.add(et);
              }
            }
          }

          this.overlayGroup.setDepth(10);

          // Hero rendering & smooth Phaser tweening
          const heroSource = isTarget && state.heroGoal ? state.heroGoal : state.hero;
          if (heroSource) {
            const hPos = this.gridToPixel(heroSource.x, heroSource.y, state);
            const r = Math.max(13, Math.min(23, hPos.unit * 0.38));

            this.heroContainer.removeAll(true);
            const hg = this.add.graphics();
            const colorMap: Record<string, { fill: number; stroke: number; icon: string }> = {
              ant: { fill: 0xd97706, stroke: 0xfef08a, icon: "🐜" },
              kng: { fill: 0x059669, stroke: 0xa7f3d0, icon: "🦘" },
              tux: { fill: 0x0284c7, stroke: 0xbae6fd, icon: "🐧" }
            };
            const theme = colorMap[state.interpreter] || colorMap.ant;

            // Direction indicator triangle & Hero Sprite
            const angle = Math.atan2(state.hero.dy || 0, state.hero.dx ?? 1);

            if (state.interpreter === "ant" && this.textures.exists("ant-hero")) {
              // Subtle warm ground halo under the Ant sprite
              hg.fillStyle(0xf59e0b, 0.16 + 0.08 * this.pulseTweenVal);
              hg.fillCircle(0, 0, r * 1.15);

              const antImg = this.add.image(0, 0, "ant-hero");
              const targetDisplaySize = Math.max(38, hPos.unit * 0.96);
              antImg.setDisplaySize(targetDisplaySize, targetDisplaySize);
              antImg.setRotation(angle);
              this.heroContainer.add([hg, antImg]);
            } else if (state.interpreter === "kng" && this.textures.exists("kng-hero")) {
              // Subtle emerald aura under the Kangaroo sprite
              hg.fillStyle(0x10b981, 0.18 + 0.08 * this.pulseTweenVal);
              hg.fillCircle(0, 0, r * 1.15);

              const kngImg = this.add.image(0, 0, "kng-hero");
              const targetDisplaySize = Math.max(40, hPos.unit * 0.92);
              kngImg.setDisplaySize(targetDisplaySize, targetDisplaySize);
              kngImg.setRotation(angle);
              this.heroContainer.add([hg, kngImg]);
            } else if (state.interpreter === "tux" && this.textures.exists("tux-hero")) {
              // Subtle arctic sky-blue aura under the Penguin sprite
              hg.fillStyle(0x38bdf8, 0.18 + 0.08 * this.pulseTweenVal);
              hg.fillCircle(0, 0, r * 1.15);

              const tuxImg = this.add.image(0, 0, "tux-hero");
              const targetDisplaySize = Math.max(38, hPos.unit * 0.92);
              tuxImg.setDisplaySize(targetDisplaySize, targetDisplaySize);
              tuxImg.setRotation(angle);
              this.heroContainer.add([hg, tuxImg]);
            } else {
              const tipX = Math.cos(angle) * (r + 8);
              const tipY = Math.sin(angle) * (r + 8);
              const leftX = Math.cos(angle - 0.5) * (r - 1);
              const leftY = Math.sin(angle - 0.5) * (r - 1);
              const rightX = Math.cos(angle + 0.5) * (r - 1);
              const rightY = Math.sin(angle + 0.5) * (r - 1);

              hg.fillStyle(theme.stroke, 1);
              hg.fillTriangle(tipX, tipY, leftX, leftY, rightX, rightY);

              hg.fillStyle(theme.fill, 1);
              hg.fillCircle(0, 0, r);
              hg.lineStyle(2.5, theme.stroke, 1);
              hg.strokeCircle(0, 0, r);

              const hText = this.add
                .text(0, 0, theme.icon, { fontSize: `${Math.round(r * 1.15)}px` })
                .setOrigin(0.5);

              this.heroContainer.add([hg, hText]);
            }

            if (
              animateHero &&
              this.heroPrevGrid &&
              (this.heroPrevGrid.x !== heroSource.x || this.heroPrevGrid.y !== heroSource.y)
            ) {
              this.tweens.killTweensOf(this.heroContainer);
              this.tweens.add({
                targets: this.heroContainer,
                x: hPos.x,
                y: hPos.y,
                duration: 140,
                ease: "Sine.easeInOut"
              });
              if (state.lastEvent && state.lastEvent.startsWith("Restore")) {
                this.spawnBurstParticles(hPos.x, hPos.y, 0xa855f7);
              } else if (state.lastEvent === "Pick" || state.lastEvent === "Drop") {
                this.spawnBurstParticles(hPos.x, hPos.y, 0x38bdf8);
              }
            } else if (!this.tweens.isTweening(this.heroContainer)) {
              this.heroContainer.setPosition(hPos.x, hPos.y);
            }

            this.heroPrevGrid = { x: heroSource.x, y: heroSource.y };
          }
        }
      }

      gameRef.current = new Phaser.Game({
        type: Phaser.AUTO,
        width: 520,
        height: 520,
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH
        },
        parent: containerRef.current,
        backgroundColor: "#090d16",
        scene: [EdukaPhaserScene],
        audio: { noAudio: true }
      });
    }

    initPhaser();

    return () => {
      isMounted = false;
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
        sceneRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.drawBoard(worldState, viewMode, true);
    }
  }, [worldState, viewMode]);

  return (
    <div
      ref={containerRef}
      className="rounded-xl overflow-hidden border-2 border-slate-700/80 shadow-2xl bg-[#090d16] w-full max-w-[440px] aspect-square"
    />
  );
}
