// Eduka+ Web 2.0 — Animated 2D Canvas Renderer for Ant, Kangaroo & Penguin
// Renders cells/nodes, letters, drawn lines, World 2.0 obstacles (walls, pits, bridges, plates, doors,
// spikes, thin ice, water, gates), patrolling enemies with route arrows, Penguin memory beacons, and heroes.

(function () {
  class EdukaCanvasRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.viewMode = "play"; // 'play' | 'target'
      this.animTick = 0;
      this._startAnimLoop();
    }

    _startAnimLoop() {
      const tick = () => {
        this.animTick = (this.animTick + 1) % 3600;
        if (this.lastState) {
          this.render(this.lastState);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }

    setViewMode(mode) {
      this.viewMode = mode;
      if (this.lastState) this.render(this.lastState);
    }

    // Convert mouse click (offsetX, offsetY) into 1-based grid coordinates { x, y }
    pixelToGrid(px, py, state) {
      const N = state.gridSize || 10;
      const pad = 28;
      const size = this.canvas.width - pad * 2;
      const cell = size / N;

      if (state.interpreter === "kng") {
        // Kangaroo operates on grid intersections 1..N
        const step = size / Math.max(1, N - 1);
        const gx = Math.round((px - pad) / step) + 1;
        const gy = Math.round((py - pad) / step) + 1;
        return {
          x: Math.max(1, Math.min(N, gx)),
          y: Math.max(1, Math.min(N, gy))
        };
      } else {
        const gx = Math.floor((px - pad) / cell) + 1;
        const gy = Math.floor((py - pad) / cell) + 1;
        return {
          x: Math.max(1, Math.min(N, gx)),
          y: Math.max(1, Math.min(N, gy))
        };
      }
    }

    render(state) {
      this.lastState = state;
      const ctx = this.ctx;
      const W = this.canvas.width;
      const H = this.canvas.height;
      const N = state.gridSize || 10;
      const pad = 28;
      const boardSize = W - pad * 2;
      const isKng = state.interpreter === "kng";
      const isTarget = this.viewMode === "target";

      ctx.clearRect(0, 0, W, H);

      // Background
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      if (state.interpreter === "tux") {
        bgGrad.addColorStop(0, "#0b192c");
        bgGrad.addColorStop(1, "#07111e");
      } else if (state.interpreter === "ant") {
        bgGrad.addColorStop(0, "#141824");
        bgGrad.addColorStop(1, "#0d1017");
      } else {
        bgGrad.addColorStop(0, "#0d1b1e");
        bgGrad.addColorStop(1, "#081214");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      if (isKng) {
        this._renderKangarooBoard(ctx, state, N, pad, boardSize, isTarget);
      } else {
        this._renderCellBoard(ctx, state, N, pad, boardSize, isTarget);
      }
    }

    // =========================================================================
    // CELL-BASED BOARD (ANT & PENGUIN)
    // =========================================================================
    _renderCellBoard(ctx, state, N, pad, boardSize, isTarget) {
      const cell = boardSize / N;
      const pulse = 0.5 + 0.5 * Math.sin(this.animTick * 0.08);

      // 1. Draw subtle ghost target letters in play mode
      if (!isTarget && state.targetLetters) {
        for (const tl of state.targetLetters) {
          const cx = pad + (tl.x - 1) * cell;
          const cy = pad + (tl.y - 1) * cell;
          ctx.fillStyle = "rgba(34, 197, 94, 0.12)";
          ctx.fillRect(cx + 3, cy + 3, cell - 6, cell - 6);
          ctx.strokeStyle = "rgba(34, 197, 94, 0.45)";
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(cx + 3, cy + 3, cell - 6, cell - 6);
          ctx.setLineDash([]);
          ctx.fillStyle = "rgba(134, 239, 172, 0.45)";
          ctx.font = `bold ${Math.round(cell * 0.42)}px "JetBrains Mono", monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tl.char, cx + cell / 2, cy + cell / 2);
        }
      }

      // 2. Draw Grid Cells & Coordinates
      ctx.font = "11px Inter, sans-serif";
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 1; i <= N; i++) {
        const p = pad + (i - 0.5) * cell;
        ctx.fillText(String(i), p, pad * 0.5);
        ctx.fillText(String(i), pad * 0.48, p);
      }

      for (let r = 1; r <= N; r++) {
        for (let c = 1; c <= N; c++) {
          const x = pad + (c - 1) * cell;
          const y = pad + (r - 1) * cell;
          ctx.strokeStyle = state.interpreter === "tux" ? "rgba(56, 189, 248, 0.18)" : "rgba(148, 163, 184, 0.16)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, cell, cell);
        }
      }

      // Outer border
      ctx.strokeStyle = state.interpreter === "tux" ? "#38bdf8" : "#f59e0b";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(pad, pad, boardSize, boardSize);

      // 3. Draw Hero Goal flag
      const goal = state.heroGoal;
      if (goal && goal.x >= 1 && goal.y >= 1) {
        const gx = pad + (goal.x - 1) * cell;
        const gy = pad + (goal.y - 1) * cell;
        ctx.fillStyle = `rgba(34, 197, 94, ${0.14 + 0.1 * pulse})`;
        ctx.fillRect(gx + 2, gy + 2, cell - 4, cell - 4);
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 2;
        ctx.strokeRect(gx + 3, gy + 3, cell - 6, cell - 6);
        ctx.font = `${Math.round(cell * 0.42)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🏁", gx + cell / 2, gy + cell / 2);
      }

      // 4. Draw Obstacles (wall, pit, bridge, plate, door, thin_ice, water, gate)
      for (const obs of state.obstacles || []) {
        const ox = pad + (obs.x - 1) * cell;
        const oy = pad + (obs.y - 1) * cell;
        this._drawCellObstacle(ctx, obs, ox, oy, cell, pulse);
      }

      // 5. Draw Penguin Memory Stack Beacons
      if (!isTarget && state.interpreter === "tux" && state.memories) {
        for (const [memName, stack] of Object.entries(state.memories)) {
          stack.forEach((pt, idx) => {
            const mx = pad + (pt.x - 1) * cell;
            const my = pad + (pt.y - 1) * cell;
            ctx.strokeStyle = "#a855f7";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(mx + cell / 2, my + cell / 2, cell * 0.38, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = "#e9d5ff";
            ctx.font = "bold 10px monospace";
            ctx.textAlign = "left";
            ctx.textBaseline = "top";
            ctx.fillText(`${memName}#${idx + 1}`, mx + 4, my + 3);
          });
        }
      }

      // 6. Draw Letters
      const lettersToDraw = isTarget ? state.targetLetters || [] : state.letters || [];
      for (const l of lettersToDraw) {
        const lx = pad + (l.x - 1) * cell;
        const ly = pad + (l.y - 1) * cell;
        const padBox = cell * 0.12;
        ctx.fillStyle = state.interpreter === "ant" ? "#78350f" : "#0c4a6e";
        ctx.strokeStyle = state.interpreter === "ant" ? "#f59e0b" : "#38bdf8";
        ctx.lineWidth = 2;
        this._roundRect(ctx, lx + padBox, ly + padBox, cell - padBox * 2, cell - padBox * 2, 7, true, true);

        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${Math.round(cell * 0.48)}px "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(l.char, lx + cell / 2, ly + cell / 2 + 1);
      }

      // 7. Draw Enemies & their patrol routes
      if (!isTarget && state.enemies) {
        for (const enemy of state.enemies) {
          if (enemy.neutralized) continue;
          // Patrol bounding line
          if (enemy.minX !== undefined && enemy.maxX !== undefined) {
            const sx = pad + (enemy.minX - 0.5) * cell;
            const sy = pad + (enemy.minY - 0.5) * cell;
            const ex = pad + (enemy.maxX - 0.5) * cell;
            const ey = pad + (enemy.maxY - 0.5) * cell;
            ctx.strokeStyle = "rgba(239, 68, 68, 0.35)";
            ctx.lineWidth = 3;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          const ex = pad + (enemy.x - 0.5) * cell;
          const ey = pad + (enemy.y - 0.5) * cell;
          this._drawEnemySprite(ctx, enemy, ex, ey, cell, pulse);
        }
      }

      // 8. Draw Hero (Ant or Penguin)
      const heroPos = isTarget && state.heroGoal ? state.heroGoal : state.hero;
      if (heroPos) {
        const hx = pad + (heroPos.x - 0.5) * cell;
        const hy = pad + (heroPos.y - 0.5) * cell;
        this._drawHeroSprite(ctx, state.interpreter, hx, hy, heroPos.dx ?? 1, heroPos.dy ?? 0, cell);
      }
    }

    // =========================================================================
    // NODE/EDGE BOARD (KANGAROO)
    // =========================================================================
    _renderKangarooBoard(ctx, state, N, pad, boardSize, isTarget) {
      const step = boardSize / Math.max(1, N - 1);
      const pulse = 0.5 + 0.5 * Math.sin(this.animTick * 0.08);

      // 1. Coordinates & Grid Lines
      ctx.font = "11px Inter, sans-serif";
      ctx.fillStyle = "#64748b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 1; i <= N; i++) {
        const p = pad + (i - 1) * step;
        ctx.fillText(String(i), p, pad * 0.45);
        ctx.fillText(String(i), pad * 0.45, p);

        ctx.strokeStyle = "rgba(16, 185, 129, 0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p, pad);
        ctx.lineTo(p, pad + boardSize);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pad, p);
        ctx.lineTo(pad + boardSize, p);
        ctx.stroke();
      }

      // Outer border
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, pad, boardSize, boardSize);

      // 2. Target Ghost Lines in Play Mode
      if (!isTarget && state.targetLines && state.targetLines.length > 0) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        for (const seg of state.targetLines) {
          ctx.beginPath();
          ctx.moveTo(pad + (seg.x1 - 1) * step, pad + (seg.y1 - 1) * step);
          ctx.lineTo(pad + (seg.x2 - 1) * step, pad + (seg.y2 - 1) * step);
          ctx.stroke();
        }
      }

      // 3. Active Drawn Lines
      const linesToDraw = isTarget ? state.targetLines || [] : state.lines || [];
      ctx.strokeStyle = "#34d399";
      ctx.shadowColor = "#10b981";
      ctx.shadowBlur = 8;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      for (const seg of linesToDraw) {
        ctx.beginPath();
        ctx.moveTo(pad + (seg.x1 - 1) * step, pad + (seg.y1 - 1) * step);
        ctx.lineTo(pad + (seg.x2 - 1) * step, pad + (seg.y2 - 1) * step);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;

      // 4. Beacons
      for (const b of state.beacons || []) {
        const bx = pad + (b.x - 1) * step;
        const by = pad + (b.y - 1) * step;
        ctx.fillStyle = b.activated ? "#22c55e" : "#f59e0b";
        ctx.beginPath();
        ctx.arc(bx, by, 8 + 2 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 5. Node Obstacles (spikes / walls)
      for (const obs of state.obstacles || []) {
        const ox = pad + (obs.x - 1) * step;
        const oy = pad + (obs.y - 1) * step;
        if (obs.type === "spike") {
          ctx.fillStyle = "rgba(239, 68, 68, 0.25)";
          ctx.beginPath();
          ctx.arc(ox, oy, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "18px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("⚙️", ox, oy);
        } else if (obs.type === "wall") {
          ctx.fillStyle = "#475569";
          ctx.fillRect(ox - 12, oy - 12, 24, 24);
          ctx.strokeStyle = "#94a3b8";
          ctx.strokeRect(ox - 12, oy - 12, 24, 24);
        }
      }

      // 6. Enemies on Kangaroo Nodes
      if (!isTarget && state.enemies) {
        for (const enemy of state.enemies) {
          const ex = pad + (enemy.x - 1) * step;
          const ey = pad + (enemy.y - 1) * step;
          if (enemy.neutralized) {
            ctx.fillStyle = "rgba(34, 197, 94, 0.3)";
            ctx.beginPath();
            ctx.arc(ex, ey, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "16px sans-serif";
            ctx.fillText("🔒", ex, ey);
          } else {
            this._drawEnemySprite(ctx, enemy, ex, ey, step * 0.85, pulse);
          }
        }
      }

      // 7. Kangaroo Hero
      const heroPos = isTarget && state.heroGoal ? state.heroGoal : state.hero;
      if (heroPos) {
        const hx = pad + (heroPos.x - 1) * step;
        const hy = pad + (heroPos.y - 1) * step;
        this._drawHeroSprite(ctx, "kng", hx, hy, heroPos.dx ?? 1, heroPos.dy ?? 0, step * 0.85);
      }
    }

    _drawCellObstacle(ctx, obs, x, y, cell, pulse) {
      if (obs.type === "wall") {
        ctx.fillStyle = "#334155";
        ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 3, y + 3, cell - 6, cell - 6);
        ctx.font = `${Math.round(cell * 0.44)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🧱", x + cell / 2, y + cell / 2);
      } else if (obs.type === "pit" || obs.type === "water") {
        ctx.fillStyle = "rgba(2, 132, 199, 0.35)";
        ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
        ctx.strokeStyle = "#0284c7";
        ctx.strokeRect(x + 3, y + 3, cell - 6, cell - 6);
        ctx.font = `${Math.round(cell * 0.44)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🌊", x + cell / 2, y + cell / 2);
      } else if (obs.type === "bridge") {
        ctx.fillStyle = "#713f12";
        ctx.fillRect(x + 3, y + 3, cell - 6, cell - 6);
        ctx.strokeStyle = "#ca8a04";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
        ctx.font = `${Math.round(cell * 0.42)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🪵", x + cell / 2, y + cell / 2);
      } else if (obs.type === "thin_ice") {
        ctx.fillStyle = "rgba(125, 211, 252, 0.22)";
        ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
        ctx.strokeStyle = "#7dd3fc";
        ctx.setLineDash([4, 2]);
        ctx.strokeRect(x + 3, y + 3, cell - 6, cell - 6);
        ctx.setLineDash([]);
        ctx.font = `${Math.round(cell * 0.42)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🧊", x + cell / 2, y + cell / 2);
      } else if (obs.type === "plate") {
        ctx.fillStyle = `rgba(234, 179, 8, ${0.18 + 0.12 * pulse})`;
        ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
        ctx.strokeStyle = "#eab308";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, cell - 8, cell - 8);
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.fillText(`KEY:${obs.keyChar || "*"}`, x + cell / 2, y + cell - 4);
      } else if (obs.type === "door" || obs.type === "gate") {
        ctx.fillStyle = obs.open ? "rgba(34, 197, 94, 0.2)" : "rgba(220, 38, 38, 0.35)";
        ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4);
        ctx.strokeStyle = obs.open ? "#22c55e" : "#ef4444";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 3, y + 3, cell - 6, cell - 6);
        ctx.font = `${Math.round(cell * 0.44)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(obs.open ? "🔓" : "🚪", x + cell / 2, y + cell / 2);
      } else if (obs.type === "spike") {
        ctx.fillStyle = "rgba(239, 68, 68, 0.25)";
        ctx.fillRect(x + 3, y + 3, cell - 6, cell - 6);
        ctx.font = `${Math.round(cell * 0.44)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⚙️", x + cell / 2, y + cell / 2);
      }
    }

    _drawEnemySprite(ctx, enemy, cx, cy, size, pulse) {
      const r = Math.max(12, size * 0.36);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.28 + 0.15 * pulse})`;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#991b1b";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Direction indicator arrow
      if (enemy.dx || enemy.dy) {
        const ax = cx + enemy.dx * (r + 5);
        const ay = cy + enemy.dy * (r + 5);
        ctx.fillStyle = "#fca5a5";
        ctx.beginPath();
        ctx.arc(ax, ay, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const icon = enemy.type === "patrol" ? "🕷️" : enemy.type === "eraser" ? "👾" : "🤖";
      ctx.font = `${Math.round(r * 1.15)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(icon, cx, cy + 1);
    }

    _drawHeroSprite(ctx, interpreter, cx, cy, dx, dy, size) {
      const r = Math.max(13, Math.min(24, size * 0.38));
      const colorMap = {
        ant: { fill: "#d97706", stroke: "#fef08a", icon: "🐜" },
        kng: { fill: "#059669", stroke: "#a7f3d0", icon: "🦘" },
        tux: { fill: "#0284c7", stroke: "#bae6fd", icon: "🐧" }
      };
      const theme = colorMap[interpreter] || colorMap.ant;

      // Direction pointer triangle
      const angle = Math.atan2(dy || 0, dx ?? 1);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillStyle = theme.stroke;
      ctx.beginPath();
      ctx.moveTo(r + 8, 0);
      ctx.lineTo(r - 2, -6);
      ctx.lineTo(r - 2, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Hero circle badge
      ctx.fillStyle = theme.fill;
      ctx.strokeStyle = theme.stroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = `${Math.round(r * 1.15)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(theme.icon, cx, cy + 1);
    }

    _roundRect(ctx, x, y, w, h, radius, fill, stroke) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
      if (fill) ctx.fill();
      if (stroke) ctx.stroke();
    }
  }

  window.EdukaCanvasRenderer = EdukaCanvasRenderer;
})();
