import { GROUND_Y, MAX_GAP } from "./config.js";
import { clamp } from "./random.js";

export class Farmer {
  constructor() {
    this.gap = 240;
    this.runCycle = 0;
    this.searching = false;
    this.reaching = false;
    this.shout = 0;
  }

  reset() {
    this.gap = 240;
    this.runCycle = 0;
    this.searching = false;
    this.reaching = false;
    this.shout = 0;
  }

  update(dt, speed, cleanRunning) {
    if (cleanRunning) {
      this.gap = clamp(this.gap + 14 * dt, 0, MAX_GAP);
    }
    this.runCycle += dt * (speed / 26);
    this.searching = this.gap > 200;
    this.reaching = this.gap < 80;
    if (this.shout > 0) this.shout -= dt;
  }

  stumble() {
    this.gap = clamp(this.gap - 85, 0, MAX_GAP);
    this.shout = 0.9;
  }

  hit() {
    this.gap = clamp(this.gap - 65, 0, MAX_GAP);
    this.shout = 0.9;
  }

  draw(ctx) {
    const x = 300 - this.gap - 52;
    const y = GROUND_Y;
    const legSwing = Math.sin(this.runCycle * 2) * 15;
    const armSwing = this.reaching ? -0.9 : Math.sin(this.runCycle * 2) * 0.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "#3a2a1a";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    ctx.fillStyle = "#4a6fa5";
    ctx.fillRect(-16, -78, 32, 46);
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(-16, -78, 32, 8);
    ctx.fillStyle = "#e8dcc0";
    ctx.fillRect(-16, -78, 6, 46);
    ctx.fillRect(10, -78, 6, 46);
    ctx.strokeStyle = "#8a5a2b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(14, -72);
    ctx.lineTo(14 + Math.cos(armSwing) * 18, -72 + Math.sin(armSwing) * 14 - 6);
    ctx.stroke();
    ctx.strokeStyle = "#c9a86a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(30, -96);
    ctx.lineTo(30, -40);
    ctx.moveTo(30, -96);
    ctx.lineTo(22, -106);
    ctx.moveTo(30, -96);
    ctx.lineTo(30, -108);
    ctx.moveTo(30, -96);
    ctx.lineTo(38, -106);
    ctx.stroke();
    ctx.fillStyle = "#e8b98a";
    ctx.beginPath();
    ctx.arc(0, -92, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4ead5";
    ctx.beginPath();
    ctx.arc(0, -84, 9, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = "#c9a86a";
    ctx.beginPath();
    ctx.ellipse(0, -102, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-9, -116, 18, 15);
    ctx.fillStyle = "#1c1410";
    ctx.beginPath();
    ctx.arc(5, -94, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7a4a21";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8, -88);
    ctx.quadraticCurveTo(0, -82, 10, -88);
    ctx.stroke();
    if (this.searching) {
      ctx.fillStyle = "#1c1410";
      ctx.font = "bold 30px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("?", 34, -128);
    }
    if (this.reaching) {
      ctx.fillStyle = "#d43d2a";
      ctx.font = "bold 34px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", 40, -130);
    }
    if (this.shout > 0) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1c1410";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(58, -140, 52, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1c1410";
      ctx.font = "bold 17px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("COME BACK!", 58, -134);
    }
    ctx.restore();
  }
}
