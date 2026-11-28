import {
  BASE_SPEED,
  GOAL_DISTANCE,
  GROUND_Y,
  MAX_GAP,
  MAX_SPEED,
  OBSTACLES,
  PICKUPS,
  START_LIVES,
  STAGES,
  STORAGE_KEY,
  VIEW_H,
  VIEW_W,
} from "./config.js";
import { SoundEngine } from "./audio.js";
import { Input, centerButton, insideRect } from "./input.js";
import { mulberry32 } from "./random.js";
import { Turkey } from "./turkey.js";
import { Farmer } from "./farmer.js";
import { World } from "./world.js";
import {
  Particles,
  drawBackground,
  drawCaught,
  drawEscaped,
  drawHUD,
  drawPaused,
  drawTitle,
} from "./render.js";

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed") || 7);
const scene = params.get("scene") || "";
const still = params.get("still") === "1";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

class Game {
  constructor() {
    this.rng = mulberry32(seed);
    this.input = new Input(canvas);
    this.sound = new SoundEngine();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(this.rng);
    this.particles = new Particles();
    this.state = "title";
    this.distance = 0;
    this.score = 0;
    this.corn = 0;
    this.runTime = 0;
    this.speed = BASE_SPEED;
    this.stage = 0;
    this.banner = "";
    this.bannerTime = 0;
    this.lastHitAt = -10;
    this.spottedPlayed = false;
    this.time = 0;
    this.best = this.loadBest();
    this.startBtn = centerButton(VIEW_W / 2, 480, 260, 56);
    this.restartBtn = centerButton(VIEW_W / 2, 430, 260, 56);
    this.resumeBtn = centerButton(VIEW_W / 2, 340, 260, 56);
    this.muteBtn = { x: VIEW_W - 118, y: VIEW_H - 50, w: 54, h: 36 };
    this.pauseBtn = { x: VIEW_W - 58, y: VIEW_H - 50, w: 46, h: 36 };
    this.input.onFirstGesture = () => {
      this.sound.unlock();
    };
    if (scene === "play") this.setupPlayShot();
    else if (scene === "caught") this.setupCaughtShot();
    else if (scene === "escaped") this.setupEscapedShot();
  }

  loadBest() {
    try {
      return Number(window.localStorage.getItem(STORAGE_KEY) || 0) || 0;
    } catch (e) {
      return 0;
    }
  }

  saveBest() {
    try {
      if (this.score > this.best) {
        this.best = this.score;
        window.localStorage.setItem(STORAGE_KEY, String(this.best));
      }
    } catch (e) {
      if (this.score > this.best) this.best = this.score;
    }
  }

  setupPlayShot() {
    this.state = "playing";
    this.distance = 520;
    this.score = 1250;
    this.corn = 12;
    this.runTime = 18.4;
    this.stage = 1;
    this.world.reset(520);
    this.world.obstacles = [
      { type: "fence", x: 640, w: 64, h: 78, passed: false, swing: 0 },
      { type: "oven", x: 900, w: 118, h: 96, passed: false, swing: 0 },
      { type: "knife", x: 1120, w: 54, h: 150, passed: false, swing: 0.6 },
    ];
    this.world.pickups = [
      { kind: "corn", x: 760, y: GROUND_Y - 170, taken: false, bob: 0 },
      { kind: "corn", x: 806, y: GROUND_Y - 170, taken: false, bob: 0 },
      { kind: "feather", x: 1010, y: GROUND_Y - 190, taken: false, bob: 0 },
    ];
    this.world.nextSpawn = 520 + 60;
    this.turkey.y = GROUND_Y - 130;
    this.turkey.vy = -420;
    this.turkey.onGround = false;
    this.farmer.gap = 92;
    this._lives = START_LIVES;
    this.banner = "STAGE 2 — THE BARN";
    this.bannerTime = 2.2;
  }

  setupCaughtShot() {
    this.state = "caught";
    this.score = 1840;
    this.distance = 863;
    this.corn = 21;
    this.runTime = 31.2;
    this.world.reset(863);
    this.world.obstacles = [{ type: "oven", x: 700, w: 118, h: 96, passed: false, swing: 0 }];
    this.farmer.gap = 8;
    this.turkey.dead = true;
    this._lives = 0;
  }

  setupEscapedShot() {
    this.state = "escaped";
    this.score = 4280;
    this.distance = GOAL_DISTANCE;
    this.corn = 34;
    this.runTime = 68.4;
    this.world.reset(GOAL_DISTANCE);
    this.particles.confetti(640, 300, 60);
    this.turkey.y = GROUND_Y;
  }

  startRun() {
    this.rng = mulberry32(seed + Math.floor(Math.random() * 100000));
    this.turkey.reset();
    this.farmer.reset();
    this._lives = START_LIVES;
    this.world.reset(0);
    this.distance = 0;
    this.score = 0;
    this.corn = 0;
    this.runTime = 0;
    this.speed = BASE_SPEED;
    this.stage = 0;
    this.banner = "STAGE 1 — FARMYARD";
    this.bannerTime = 2.2;
    this.lastHitAt = -10;
    this.spottedPlayed = false;
    this.state = "playing";
    this.sound.unlock();
    this.sound.startMusic();
    this.sound.gobble();
  }

  endRun(escaped) {
    this.saveBest();
    this.sound.stopMusic();
    if (escaped) {
      this.state = "escaped";
      this.sound.fanfare();
      this.particles.confetti(640, 260, 80);
    } else {
      this.state = "caught";
      this.turkey.dead = true;
      this.sound.caughtSting();
      this.particles.feathers(this.turkey.x, this.turkey.y - 40, 24);
    }
  }

  togglePause() {
    if (this.state === "playing") {
      this.state = "paused";
      this.sound.stopMusic();
    } else if (this.state === "paused") {
      this.state = "playing";
      this.sound.startMusic();
    }
  }

  toggleMute() {
    const muted = this.sound.toggleMute();
    return muted;
  }

  speedFor() {
    return Math.min(MAX_SPEED, BASE_SPEED + this.stage * 25 + this.distance * 0.05);
  }

  overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  update(dt) {
    this.time += dt;
    if (this.bannerTime > 0) this.bannerTime -= dt;
    this.particles.update(dt);
    if (this.state !== "playing") return;
    this.runTime += dt;
    this.speed = this.speedFor();
    this.distance += (this.speed * dt) / 10;
    this.score += this.speed * dt * 0.05;
    const newStage = this.world.stageIndex(this.distance);
    if (newStage !== this.stage) {
      this.stage = newStage;
      this.banner = "STAGE " + (newStage + 1) + " — " + STAGES[newStage].name;
      this.bannerTime = 2.2;
      this.sound.gobble();
    }
    if (this.input.jumpQueued()) {
      if (this.turkey.jump()) this.sound.jump();
      this.input.consumeClicks();
    }
    this.turkey.update(dt, this.speed, this.input.duckHeld());
    this.world.update(dt, this.speed, this.distance);
    const clean = this.time - this.lastHitAt > 1.5;
    this.farmer.update(dt, this.speed, clean);
    if (this.farmer.gap < 80 && !this.spottedPlayed) {
      this.spottedPlayed = true;
      this.sound.spotted();
    }
    if (this.farmer.gap > 120) this.spottedPlayed = false;
    const box = this.turkey.bodyBox();
    for (const ob of this.world.obstacles) {
      if (!ob.passed && ob.x + ob.w < this.turkey.x) {
        ob.passed = true;
        this.score += OBSTACLES[ob.type].score;
      }
      if (this.turkey.invincible <= 0 && this.overlaps(box, this.world.obstacleBox(ob))) {
        this.registerHit();
      }
    }
    for (const p of this.world.pickups) {
      if (p.taken) continue;
      const r = PICKUPS[p.kind].r;
      if (Math.abs(p.x - (box.x + box.w / 2)) < r + box.w / 2 && Math.abs(p.y - (box.y + box.h / 2)) < r + box.h / 2) {
        p.taken = true;
        this.score += PICKUPS[p.kind].value;
        this.corn++;
        this.particles.sparkle(p.x, p.y, 8);
        if (p.kind === "feather") this.sound.feather();
        else this.sound.coin();
      }
    }
    if (this.farmer.gap <= 0) {
      this.endRun(false);
      return;
    }
    if (this.distance >= GOAL_DISTANCE) {
      this.distance = GOAL_DISTANCE;
      this.endRun(true);
    }
  }

  registerHit() {
    this.turkey.hit();
    this.farmer.hit();
    this.lastHitAt = this.time;
    this.particles.feathers(this.turkey.x, this.turkey.y - 40, 18);
    this.sound.thud();
    this.sound.gobble();
    this.lives = this.lives - 1;
    if (this.lives <= 0) {
      this.endRun(false);
    }
  }

  get lives() {
    return this._lives === undefined ? START_LIVES : this._lives;
  }

  set lives(v) {
    this._lives = v;
  }

  handleKeys() {
    if (this.input.wasPressed("KeyM")) this.toggleMute();
    if (this.state === "title") {
      if (this.input.wasPressed("Space") || this.input.wasPressed("Enter")) this.startRun();
    } else if (this.state === "playing") {
      if (this.input.wasPressed("KeyP") || this.input.wasPressed("Escape")) this.togglePause();
    } else if (this.state === "paused") {
      if (this.input.wasPressed("KeyP") || this.input.wasPressed("Escape")) this.togglePause();
    } else if (this.state === "caught" || this.state === "escaped") {
      if (this.input.wasPressed("KeyR") || this.input.wasPressed("Space") || this.input.wasPressed("Enter")) this.startRun();
    }
  }

  handleClicks() {
    const clicks = this.input.consumeClicks();
    if (clicks.length === 0) return;
    for (const c of clicks) {
      if (insideRect(c.x, c.y, this.muteBtn)) {
        this.toggleMute();
        continue;
      }
      if (this.state === "playing" && insideRect(c.x, c.y, this.pauseBtn)) {
        this.togglePause();
        continue;
      }
      if (this.state === "title" && insideRect(c.x, c.y, this.startBtn)) {
        this.startRun();
        continue;
      }
      if (this.state === "paused" && insideRect(c.x, c.y, this.resumeBtn)) {
        this.togglePause();
        continue;
      }
      if ((this.state === "caught" || this.state === "escaped") && insideRect(c.x, c.y, this.restartBtn)) {
        this.startRun();
        continue;
      }
      if (this.state === "playing") {
        if (this.turkey.jump()) this.sound.jump();
      }
    }
  }

  hovered(rect) {
    return this.input.pointer.inside && insideRect(this.input.pointer.x, this.input.pointer.y, rect);
  }

  timeText() {
    const s = Math.floor(this.runTime);
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m + ":" + String(sec).padStart(2, "0");
  }

  render() {
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    drawBackground(ctx, this.stage, this.world.scroll, this.time);
    this.world.draw(ctx, this.time);
    if (this.state !== "title") this.turkey.draw(ctx, this.time);
    if (this.state === "playing" || this.state === "paused") {
      const fx = 300 - this.farmer.gap - 52;
      if (fx > -80) this.farmer.draw(ctx);
    }
    if (this.state === "caught") {
      const fx = 300 - this.farmer.gap - 52;
      if (fx > -80) this.farmer.draw(ctx);
    }
    this.particles.draw(ctx);
    if (this.state === "playing" || this.state === "paused") {
      drawHUD(ctx, {
        lives: this.lives,
        score: Math.floor(this.score),
        distance: this.distance,
        goal: GOAL_DISTANCE,
        gap: this.farmer.gap,
        maxGap: MAX_GAP,
        stageName: STAGES[this.stage].name,
        muted: this.sound.muted,
        danger: this.farmer.gap < 80,
        time: this.time,
        banner: this.bannerTime > 0 ? this.banner : "",
      });
      ctx.fillStyle = "rgba(28, 20, 16, 0.55)";
      ctx.beginPath();
      ctx.roundRect(this.muteBtn.x, this.muteBtn.y, this.muteBtn.w, this.muteBtn.h, 8);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.sound.muted ? "MUTED" : "SOUND", this.muteBtn.x + this.muteBtn.w / 2, this.muteBtn.y + this.muteBtn.h / 2 + 1);
      ctx.fillStyle = "rgba(28, 20, 16, 0.55)";
      ctx.beginPath();
      ctx.roundRect(this.pauseBtn.x, this.pauseBtn.y, this.pauseBtn.w, this.pauseBtn.h, 8);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText("II", this.pauseBtn.x + this.pauseBtn.w / 2, this.pauseBtn.y + this.pauseBtn.h / 2 + 1);
      ctx.textBaseline = "alphabetic";
    }
    if (this.state === "title") {
      drawTitle(ctx, { best: this.best, startBtn: this.startBtn }, this.hovered(this.startBtn));
    } else if (this.state === "paused") {
      drawPaused(ctx, { score: Math.floor(this.score), distance: this.distance, resumeBtn: this.resumeBtn }, this.hovered(this.resumeBtn));
    } else if (this.state === "caught") {
      drawCaught(ctx, { score: Math.floor(this.score), distance: this.distance, goal: GOAL_DISTANCE, corn: this.corn, best: this.best, restartBtn: this.restartBtn }, this.hovered(this.restartBtn));
    } else if (this.state === "escaped") {
      drawEscaped(ctx, { score: Math.floor(this.score), timeText: this.timeText(), corn: this.corn, best: this.best, restartBtn: this.restartBtn }, this.hovered(this.restartBtn));
    }
  }

  frame(now) {
    const dt = Math.min(0.033, (now - this.lastNow) / 1000 || 0.016);
    this.lastNow = now;
    this.handleKeys();
    this.handleClicks();
    this.update(dt);
    this.render();
    this.input.endFrame();
    if (!still) requestAnimationFrame((t) => this.frame(t));
  }

  run() {
    this.lastNow = performance.now();
    if (still) {
      this.handleKeys();
      this.handleClicks();
      if (this.state === "playing") this.update(0.016);
      this.render();
      this.input.endFrame();
      return;
    }
    requestAnimationFrame((t) => this.frame(t));
  }
}

const game = new Game();
game.run();
