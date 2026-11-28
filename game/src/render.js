import { GROUND_Y, STAGES, VIEW_H, VIEW_W } from "./config.js";
import { turkeyIcon } from "./turkey.js";

export class Particles {
  constructor() {
    this.list = [];
  }

  feathers(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.list.push({
        x, y,
        vx: (Math.random() - 0.5) * 260,
        vy: -Math.random() * 220 - 40,
        life: 1.1, max: 1.1,
        size: 5 + Math.random() * 6,
        color: Math.random() < 0.5 ? "#8a5a2b" : "#a86a35",
        shape: "feather",
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 8,
      });
    }
  }

  confetti(x, y, n) {
    const colors = ["#e2703a", "#f2c230", "#d43d2a", "#7a9a3a", "#4a6fa5"];
    for (let i = 0; i < n; i++) {
      this.list.push({
        x, y,
        vx: (Math.random() - 0.5) * 420,
        vy: -Math.random() * 380 - 80,
        life: 1.6, max: 1.6,
        size: 5 + Math.random() * 5,
        color: colors[i % colors.length],
        shape: "rect",
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 12,
      });
    }
  }

  sparkle(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.list.push({
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 60,
        vy: -Math.random() * 60,
        life: 0.6, max: 0.6,
        size: 3 + Math.random() * 4,
        color: "#ffe066",
        shape: "star",
        rot: 0,
        vr: 0,
      });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      p.rot += p.vr * dt;
    }
    this.list = this.list.filter((p) => p.life > 0);
  }

  draw(ctx) {
    for (const p of this.list) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "feather") {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size / 2, p.size, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

function drawCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, y - 8 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 48 * s, y, 20 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx, scroll, colorFar, colorNear) {
  ctx.fillStyle = colorFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const y = GROUND_Y - 90 - Math.sin((x + scroll * 0.3) * 0.006) * 34;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = colorNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const y = GROUND_Y - 34 - Math.sin((x + scroll * 0.6) * 0.009 + 2) * 22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawFarmProps(ctx, scroll, stage) {
  if (stage === 0) {
    const bx = 900 - ((scroll * 0.5) % 1400);
    ctx.fillStyle = "#a83c2a";
    ctx.fillRect(bx, GROUND_Y - 150, 190, 150);
    ctx.fillStyle = "#7d2c1e";
    ctx.beginPath();
    ctx.moveTo(bx - 12, GROUND_Y - 150);
    ctx.lineTo(bx + 95, GROUND_Y - 215);
    ctx.lineTo(bx + 202, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f4ead5";
    ctx.fillRect(bx + 78, GROUND_Y - 90, 34, 90);
    ctx.fillStyle = "#e2703a";
    for (let i = 0; i < 3; i++) {
      const px = 240 - ((scroll * 0.8 + i * 420) % 1300);
      ctx.beginPath();
      ctx.ellipse(px, GROUND_Y - 12, 26, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    const bx = 760 - ((scroll * 0.5) % 1500);
    ctx.fillStyle = "#6e4423";
    ctx.fillRect(bx, GROUND_Y - 190, 230, 190);
    ctx.fillStyle = "#54371f";
    ctx.beginPath();
    ctx.moveTo(bx - 14, GROUND_Y - 190);
    ctx.lineTo(bx + 115, GROUND_Y - 260);
    ctx.lineTo(bx + 244, GROUND_Y - 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffd94d";
    ctx.fillRect(bx + 92, GROUND_Y - 120, 46, 60);
    ctx.strokeStyle = "#54371f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx + 115, GROUND_Y - 120);
    ctx.lineTo(bx + 115, GROUND_Y - 60);
    ctx.moveTo(bx + 92, GROUND_Y - 90);
    ctx.lineTo(bx + 138, GROUND_Y - 90);
    ctx.stroke();
    ctx.fillStyle = "#d9a441";
    for (let i = 0; i < 2; i++) {
      const hx = 420 - ((scroll * 0.8 + i * 640) % 1400);
      ctx.beginPath();
      ctx.ellipse(hx, GROUND_Y - 22, 44, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "#241d33";
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    ctx.fillStyle = "#f4ead5";
    ctx.fillRect(120, 60, 150, 190);
    ctx.strokeStyle = "#3a2f4d";
    ctx.lineWidth = 6;
    ctx.strokeRect(120, 60, 150, 190);
    ctx.beginPath();
    ctx.moveTo(195, 60);
    ctx.lineTo(195, 250);
    ctx.moveTo(120, 155);
    ctx.lineTo(270, 155);
    ctx.stroke();
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath();
    ctx.arc(225, 110, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3a3a42";
    for (let i = 0; i < 3; i++) {
      const px = 480 + i * 190 - ((scroll * 0.2) % 60);
      ctx.beginPath();
      ctx.arc(px, 90, 34, 0, Math.PI);
      ctx.fill();
      ctx.fillRect(px - 34, 88, 68, 8);
    }
    ctx.fillStyle = "#8a5a2b";
    ctx.fillRect(0, GROUND_Y - 60, VIEW_W, 60);
    ctx.fillStyle = "#a9763f";
    ctx.fillRect(0, GROUND_Y - 60, VIEW_W, 8);
  }
}

export function drawBackground(ctx, stageIdx, scroll, time) {
  const s = STAGES[stageIdx];
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, s.skyTop);
  grad.addColorStop(0.55, s.skyMid);
  grad.addColorStop(1, s.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  if (stageIdx === 2) {
    ctx.fillStyle = "#f4ead5";
    for (let i = 0; i < 24; i++) {
      const sx = (i * 211) % VIEW_W;
      const sy = (i * 97) % 220 + 20;
      ctx.globalAlpha = 0.5 + ((i * 7) % 10) / 20;
      ctx.fillRect(sx, sy, 3, 3);
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = s.sun;
  ctx.beginPath();
  ctx.arc(1080, stageIdx === 2 ? 110 : 120, stageIdx === 2 ? 34 : 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 217, 77, 0.25)";
  ctx.beginPath();
  ctx.arc(1080, stageIdx === 2 ? 110 : 120, stageIdx === 2 ? 52 : 68, 0, Math.PI * 2);
  ctx.fill();
  const cloudColor = stageIdx === 2 ? "rgba(244, 234, 213, 0.16)" : "rgba(255, 255, 255, 0.85)";
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 - scroll * 0.12) % 1500 + 1500) % 1500 - 110;
    drawCloud(ctx, cx, 70 + (i % 3) * 46, 0.9 + (i % 2) * 0.35, cloudColor);
  }
  drawHills(ctx, scroll, s.hillFar, s.hillNear);
  drawFarmProps(ctx, scroll, stageIdx);
  ctx.fillStyle = s.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = s.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.strokeStyle = s.groundDark;
  ctx.lineWidth = 3;
  for (let i = 0; i < 10; i++) {
    const gx = ((i * 173 - scroll) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 34);
    ctx.lineTo(gx + 42, GROUND_Y + 34);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx + 20, GROUND_Y + 78);
    ctx.lineTo(gx + 70, GROUND_Y + 78);
    ctx.stroke();
  }
}

export function drawButton(ctx, rect, label, hovered, accent) {
  ctx.save();
  ctx.fillStyle = hovered ? "#ff8a3d" : accent || "#e2703a";
  ctx.strokeStyle = "#1c1410";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? "#d43d2a" : "rgba(28, 20, 16, 0.35)";
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -4, -8, -12, 0, -6);
  ctx.bezierCurveTo(8, -12, 12, -4, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, hud) {
  ctx.save();
  ctx.fillStyle = "rgba(28, 20, 16, 0.55)";
  ctx.beginPath();
  ctx.roundRect(14, 12, 300, 86, 12);
  ctx.fill();
  for (let i = 0; i < 3; i++) drawHeart(ctx, 40 + i * 32, 40, i < hud.lives);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("SCORE " + hud.score, 24, 82);
  const barX = 330;
  const barW = VIEW_W - 330 - 250;
  ctx.fillStyle = "rgba(28, 20, 16, 0.55)";
  ctx.beginPath();
  ctx.roundRect(barX, 12, barW, 40, 10);
  ctx.fill();
  const prog = Math.min(1, hud.distance / hud.goal);
  ctx.fillStyle = "#f2c230";
  ctx.beginPath();
  ctx.roundRect(barX + 6, 18, (barW - 12) * prog, 28, 7);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(Math.floor(hud.distance) + "m / " + hud.goal + "m", barX + barW - 12, 38);
  ctx.textAlign = "left";
  turkeyIcon(ctx, barX + 14 + (barW - 28) * prog, 33, 0.62);
  ctx.fillStyle = "#d43d2a";
  ctx.beginPath();
  ctx.moveTo(barX + barW - 4, 52);
  ctx.lineTo(barX + barW - 16, 60);
  ctx.lineTo(barX + barW - 4, 68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(28, 20, 16, 0.55)";
  ctx.beginPath();
  ctx.roundRect(barX, 60, barW, 38, 10);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("FARMER", barX + 10, 84);
  const gapFrac = hud.gap / hud.maxGap;
  ctx.fillStyle = gapFrac > 0.5 ? "#7a9a3a" : gapFrac > 0.25 ? "#f2c230" : "#d43d2a";
  ctx.beginPath();
  ctx.roundRect(barX + 86, 66, (barW - 96) * gapFrac, 24, 6);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(hud.stageName, VIEW_W - 118, 36);
  ctx.font = "15px sans-serif";
  ctx.fillText(hud.muted ? "MUTED (M)" : "SOUND ON (M)", VIEW_W - 118, 58);
  if (hud.danger) {
    const pulse = 0.25 + Math.sin(hud.time * 10) * 0.12;
    ctx.strokeStyle = `rgba(212, 61, 42, ${pulse})`;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, VIEW_W - 14, VIEW_H - 14);
    ctx.fillStyle = "#d43d2a";
    ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("HE IS RIGHT BEHIND YOU!", VIEW_W / 2, 140);
  }
  if (hud.banner) {
    ctx.fillStyle = "rgba(28, 20, 16, 0.7)";
    ctx.beginPath();
    ctx.roundRect(VIEW_W / 2 - 260, 170, 520, 54, 12);
    ctx.fill();
    ctx.fillStyle = "#ffd94d";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(hud.banner, VIEW_W / 2, 206);
  }
  ctx.restore();
}

function panel(ctx, title, titleColor) {
  ctx.fillStyle = "rgba(28, 20, 16, 0.62)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = "rgba(244, 234, 213, 0.96)";
  ctx.strokeStyle = "#1c1410";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 360, 110, 720, 460, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = titleColor;
  ctx.font = "bold 64px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, VIEW_W / 2, 200);
}

export function drawTitle(ctx, data, hoverStart) {
  panel(ctx, "TURKEY RUN!", "#d43d2a");
  ctx.fillStyle = "#1c1410";
  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Escape Thanksgiving dinner", VIEW_W / 2, 244);
  turkeyIcon(ctx, VIEW_W / 2, 330, 2.6);
  ctx.font = "19px sans-serif";
  ctx.fillStyle = "#3a2a1a";
  ctx.fillText("SPACE or CLICK to jump  •  DOWN to duck under knives", VIEW_W / 2, 400);
  ctx.fillText("Grab corn for points  •  Reach the forest at 1500m to escape", VIEW_W / 2, 428);
  ctx.fillText("Don't let the farmer catch you — mind the oven and the knife!", VIEW_W / 2, 456);
  drawButton(ctx, data.startBtn, "START RUN", hoverStart, "#7a9a3a");
  ctx.fillStyle = "#3a2a1a";
  ctx.font = "16px sans-serif";
  if (data.best > 0) ctx.fillText("Best score: " + data.best, VIEW_W / 2, 548);
  ctx.font = "15px sans-serif";
  ctx.fillText("An original game — no turkeys were harmed", VIEW_W / 2, 566);
}

export function drawPaused(ctx, data, hoverResume) {
  panel(ctx, "PAUSED", "#3a2a1a");
  ctx.fillStyle = "#1c1410";
  ctx.font = "22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Take a breath. The farmer waits for no turkey.", VIEW_W / 2, 250);
  ctx.fillText("Score " + data.score + "  •  " + Math.floor(data.distance) + "m", VIEW_W / 2, 290);
  drawButton(ctx, data.resumeBtn, "RESUME", hoverResume, "#7a9a3a");
  ctx.fillStyle = "#3a2a1a";
  ctx.font = "16px sans-serif";
  ctx.fillText("Press P or click Resume to keep running", VIEW_W / 2, 470);
}

export function drawCaught(ctx, data, hoverRestart) {
  panel(ctx, "CAUGHT!", "#d43d2a");
  ctx.fillStyle = "#1c1410";
  ctx.font = "22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("The farmer got you. Dinner is served... almost.", VIEW_W / 2, 250);
  ctx.fillText("Score: " + data.score, VIEW_W / 2, 300);
  ctx.fillText("Distance: " + Math.floor(data.distance) + "m of " + data.goal + "m", VIEW_W / 2, 332);
  ctx.fillText("Corn collected: " + data.corn, VIEW_W / 2, 364);
  if (data.best > 0) ctx.fillText("Best score: " + data.best, VIEW_W / 2, 396);
  drawButton(ctx, data.restartBtn, "RUN AGAIN", hoverRestart, "#e2703a");
  ctx.fillStyle = "#3a2a1a";
  ctx.font = "16px sans-serif";
  ctx.fillText("Press R or click Run Again", VIEW_W / 2, 520);
}

export function drawEscaped(ctx, data, hoverRestart) {
  panel(ctx, "ESCAPED!", "#7a9a3a");
  ctx.fillStyle = "#1c1410";
  ctx.font = "22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("You made it to the forest. No dinner today!", VIEW_W / 2, 250);
  ctx.fillText("Score: " + data.score, VIEW_W / 2, 300);
  ctx.fillText("Time: " + data.timeText, VIEW_W / 2, 332);
  ctx.fillText("Corn collected: " + data.corn, VIEW_W / 2, 364);
  if (data.best > 0) ctx.fillText("Best score: " + data.best, VIEW_W / 2, 396);
  drawButton(ctx, data.restartBtn, "RUN AGAIN", hoverRestart, "#7a9a3a");
  ctx.fillStyle = "#3a2a1a";
  ctx.font = "16px sans-serif";
  ctx.fillText("Press R or click Run Again", VIEW_W / 2, 520);
}
