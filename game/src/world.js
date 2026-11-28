import { GROUND_Y, OBSTACLES, PICKUPS, VIEW_W } from "./config.js";
import { chance, pick, range } from "./random.js";

export class World {
  constructor(rng) {
    this.rng = rng;
    this.obstacles = [];
    this.pickups = [];
    this.nextSpawn = 500;
    this.scroll = 0;
  }

  reset(distance) {
    this.obstacles = [];
    this.pickups = [];
    this.nextSpawn = distance + 55;
    this.scroll = distance * 10;
  }

  stageIndex(distance) {
    if (distance >= 1000) return 2;
    if (distance >= 500) return 1;
    return 0;
  }

  spawnFor(distance) {
    const stage = this.stageIndex(distance);
    const table = stage === 0 ? ["fence", "fence", "hay", "hay", "oven"] : stage === 1 ? ["fence", "hay", "oven", "oven", "knife"] : ["oven", "oven", "knife", "knife", "fence", "hay"];
    const type = pick(this.rng, table);
    const def = OBSTACLES[type];
    const x = VIEW_W + 120;
    const ob = { type, x, w: def.w, h: def.h, passed: false, swing: range(this.rng, 0, Math.PI * 2) };
    this.obstacles.push(ob);
    if (type !== "knife" && chance(this.rng, 0.55)) {
      const kind = chance(this.rng, 0.12) ? "feather" : "corn";
      const py = kind === "feather" ? GROUND_Y - 190 : chance(this.rng, 0.5) ? GROUND_Y - 60 : GROUND_Y - 170;
      this.pickups.push({ kind, x: x + def.w / 2 + range(this.rng, 60, 160), y: py, taken: false, bob: range(this.rng, 0, Math.PI * 2) });
    } else if (chance(this.rng, 0.4)) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        this.pickups.push({ kind: "corn", x: x + 200 + i * 46, y: GROUND_Y - 60 - Math.sin((i / (n - 1)) * Math.PI) * 70, taken: false, bob: 0 });
      }
    }
    const gap = range(this.rng, 62, 115) - stage * 6;
    this.nextSpawn = distance + Math.max(48, gap);
  }

  update(dt, speed, distance) {
    const move = speed * dt;
    this.scroll += move;
    for (const ob of this.obstacles) {
      ob.x -= move;
      ob.swing += dt * 2.2;
    }
    for (const p of this.pickups) {
      p.x -= move;
      p.bob += dt * 4;
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);
    if (distance >= this.nextSpawn) this.spawnFor(distance);
  }

  obstacleBox(ob) {
    if (ob.type === "knife") {
      const tip = Math.sin(ob.swing) * 26;
      return { x: ob.x + 14 + tip * 0.4, y: GROUND_Y - 210, w: 26, h: 150 };
    }
    return { x: ob.x, y: GROUND_Y - ob.h, w: ob.w, h: ob.h };
  }

  drawObstacle(ctx, ob, time) {
    const top = GROUND_Y - ob.h;
    if (ob.type === "fence") {
      ctx.fillStyle = "#8a5a2b";
      ctx.fillRect(ob.x, top, 8, ob.h);
      ctx.fillRect(ob.x + ob.w - 8, top, 8, ob.h);
      ctx.fillStyle = "#a9763f";
      ctx.fillRect(ob.x - 6, top + 12, ob.w + 12, 10);
      ctx.fillRect(ob.x - 6, top + 40, ob.w + 12, 10);
      ctx.fillStyle = "#c9a86a";
      ctx.fillRect(ob.x - 6, top + 12, ob.w + 12, 3);
    } else if (ob.type === "hay") {
      ctx.fillStyle = "#d9a441";
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#a87c1e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.w / 2, GROUND_Y - ob.h / 2, ob.w / 2 - 10, ob.h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ob.x + 12, GROUND_Y - ob.h + 8);
      ctx.lineTo(ob.x + ob.w - 12, GROUND_Y - 8);
      ctx.moveTo(ob.x + ob.w - 12, GROUND_Y - ob.h + 8);
      ctx.lineTo(ob.x + 12, GROUND_Y - 8);
      ctx.stroke();
    } else if (ob.type === "oven") {
      const flicker = 0.7 + Math.sin(time * 11 + ob.x) * 0.3;
      ctx.fillStyle = "#3a3a42";
      ctx.fillRect(ob.x, top, ob.w, ob.h);
      ctx.fillStyle = "#55555e";
      ctx.fillRect(ob.x + 6, top + 6, ob.w - 12, 26);
      ctx.fillStyle = "#1c1c22";
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(ob.x + 22 + i * 24, top + 19, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#22222a";
      ctx.fillRect(ob.x + 10, top + 40, ob.w - 20, ob.h - 50);
      ctx.fillStyle = `rgba(255, ${Math.floor(120 + 80 * flicker)}, 30, ${0.55 + 0.4 * flicker})`;
      ctx.beginPath();
      ctx.moveTo(ob.x + 22, top + 82);
      ctx.quadraticCurveTo(ob.x + 34, top + 48, ob.x + 46, top + 82);
      ctx.quadraticCurveTo(ob.x + 58, top + 52, ob.x + 70, top + 82);
      ctx.quadraticCurveTo(ob.x + 86, top + 54, ob.x + 96, top + 82);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#c9c9d1";
      ctx.lineWidth = 4;
      ctx.strokeRect(ob.x + 10, top + 40, ob.w - 20, ob.h - 50);
      ctx.fillStyle = "#c9c9d1";
      ctx.fillRect(ob.x + ob.w / 2 - 20, top + 60, 40, 6);
      ctx.fillStyle = "#d43d2a";
      ctx.font = "bold 15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("HOT!", ob.x + ob.w / 2, top - 8);
    } else if (ob.type === "knife") {
      const sway = Math.sin(ob.swing) * 26;
      const pivotX = ob.x + ob.w / 2;
      ctx.strokeStyle = "#6e4423";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pivotX, 0);
      ctx.lineTo(pivotX + sway, GROUND_Y - 210);
      ctx.stroke();
      ctx.save();
      ctx.translate(pivotX + sway, GROUND_Y - 210);
      ctx.rotate(Math.sin(ob.swing) * 0.35);
      ctx.fillStyle = "#8a5a2b";
      ctx.fillRect(-7, 0, 14, 34);
      ctx.fillStyle = "#dfe3e8";
      ctx.beginPath();
      ctx.moveTo(-9, 34);
      ctx.lineTo(9, 34);
      ctx.lineTo(0, 150);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(-5, 40);
      ctx.lineTo(2, 40);
      ctx.lineTo(-2, 132);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#d43d2a";
      ctx.font = "bold 15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("DUCK!", pivotX + sway, GROUND_Y - 228);
    }
  }

  drawPickup(ctx, p) {
    const bobY = Math.sin(p.bob) * 4;
    if (p.kind === "corn") {
      ctx.save();
      ctx.translate(p.x, p.y + bobY);
      ctx.rotate(0.5);
      ctx.fillStyle = "#f2c230";
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#7a9a3a";
      ctx.beginPath();
      ctx.ellipse(0, 14, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#c9961a";
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 5, -14);
        ctx.lineTo(i * 5, 12);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(p.x, p.y + bobY);
      const glow = 0.5 + Math.sin(p.bob * 2) * 0.3;
      ctx.fillStyle = `rgba(255, 215, 80, ${glow})`;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e8a13a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(-16, -14, -6, -24);
      ctx.quadraticCurveTo(0, -8, 8, -22);
      ctx.quadraticCurveTo(16, -10, 0, 4);
      ctx.stroke();
      ctx.restore();
    }
  }

  draw(ctx, time) {
    for (const p of this.pickups) this.drawPickup(ctx, p);
    for (const ob of this.obstacles) this.drawObstacle(ctx, ob, time);
  }
}
