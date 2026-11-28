import { GRAVITY, GROUND_Y, JUMP_SPEED, TURKEY_X } from "./config.js";

export class Turkey {
  constructor() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.invincible = 0;
    this.flash = 0;
    this.runCycle = 0;
    this.wingFlap = 0;
    this.dead = false;
  }

  reset() {
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.invincible = 0;
    this.flash = 0;
    this.runCycle = 0;
    this.dead = false;
  }

  jump() {
    if (this.dead) return false;
    if (this.onGround) {
      this.vy = -JUMP_SPEED;
      this.onGround = false;
      this.ducking = false;
      this.wingFlap = 1;
      return true;
    }
    return false;
  }

  update(dt, speed, duckHeld) {
    if (this.dead) return;
    this.ducking = this.onGround && duckHeld;
    this.vy += GRAVITY * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }
    this.runCycle += dt * (speed / 28);
    if (this.wingFlap > 0) this.wingFlap = Math.max(0, this.wingFlap - dt * 2.4);
    if (this.invincible > 0) this.invincible -= dt;
    if (this.flash > 0) this.flash -= dt;
  }

  hit() {
    this.invincible = 1.4;
    this.flash = 0.5;
    this.vy = -320;
    this.onGround = false;
  }

  bodyBox() {
    if (this.ducking) return { x: this.x - 34, y: this.y - 42, w: 76, h: 42 };
    return { x: this.x - 30, y: this.y - 74, w: 62, h: 74 };
  }

  draw(ctx, time) {
    const bob = this.onGround ? Math.sin(this.runCycle * 2) * 2 : 0;
    const cx = this.x;
    const cy = this.y + bob;
    if (this.invincible > 0 && Math.floor(time * 14) % 2 === 0) return;
    ctx.save();
    ctx.translate(cx, cy);
    if (this.flash > 0) ctx.globalAlpha = 0.55;
    const legSwing = this.onGround ? Math.sin(this.runCycle * 2) * 14 : 8;
    ctx.strokeStyle = "#e8a13a";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8, -26);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -26);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    const tailSpread = this.ducking ? 0.5 : 1;
    ctx.fillStyle = "#7a4a21";
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate((i * 0.34) * tailSpread);
      ctx.beginPath();
      ctx.ellipse(-34, -52, 9, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#a86a35";
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate((i * 0.34) * tailSpread);
      ctx.beginPath();
      ctx.ellipse(-34, -56, 5, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#8a5a2b";
    ctx.beginPath();
    ctx.ellipse(0, -42, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6e4423";
    ctx.beginPath();
    ctx.ellipse(-6, -34, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    const flap = this.wingFlap > 0 ? -0.9 * this.wingFlap : Math.sin(this.runCycle * 2) * 0.12;
    ctx.save();
    ctx.translate(-2, -48);
    ctx.rotate(flap);
    ctx.fillStyle = "#5d3a1c";
    ctx.beginPath();
    ctx.ellipse(-6, 0, 20, 11, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const headY = this.ducking ? -52 : -82;
    const headX = this.ducking ? 26 : 22;
    ctx.fillStyle = "#8a5a2b";
    ctx.beginPath();
    ctx.ellipse(headX, headY + 16, 8, 16, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c98f5f";
    ctx.beginPath();
    ctx.arc(headX + 4, headY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8a13a";
    ctx.beginPath();
    ctx.moveTo(headX + 12, headY - 2);
    ctx.lineTo(headX + 26, headY + 3);
    ctx.lineTo(headX + 12, headY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d43d2a";
    ctx.beginPath();
    ctx.ellipse(headX + 12, headY + 10, 4, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(headX + 8, headY - 5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1c1410";
    ctx.beginPath();
    ctx.arc(headX + 9, headY - 5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d43d2a";
    ctx.beginPath();
    ctx.ellipse(headX + 2, headY - 13, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function turkeyIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#7a4a21";
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.34);
    ctx.beginPath();
    ctx.ellipse(-14, -22, 4, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#8a5a2b";
  ctx.beginPath();
  ctx.ellipse(0, -14, 15, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c98f5f";
  ctx.beginPath();
  ctx.arc(10, -28, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8a13a";
  ctx.beginPath();
  ctx.moveTo(15, -29);
  ctx.lineTo(23, -27);
  ctx.lineTo(15, -25);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
