export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.pointer = { x: 0, y: 0, inside: false };
    this.onFirstGesture = null;
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      this.pressed.add(e.code);
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
      this.gesture();
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });
    window.addEventListener("blur", () => {
      this.keys.clear();
    });
    canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
      this.clicks.push({ x, y });
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.inside = true;
      this.gesture();
    });
    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      this.pointer.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
      this.pointer.inside = true;
    });
    canvas.addEventListener("pointerleave", () => {
      this.pointer.inside = false;
    });
  }

  gesture() {
    if (this.onFirstGesture) {
      const fn = this.onFirstGesture;
      this.onFirstGesture = null;
      fn();
    }
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  held(code) {
    return this.keys.has(code);
  }

  jumpQueued() {
    return this.wasPressed("Space") || this.wasPressed("ArrowUp") || this.wasPressed("KeyW") || this.clicks.length > 0;
  }

  duckHeld() {
    return this.held("ArrowDown") || this.held("KeyS");
  }

  consumeClicks() {
    const out = this.clicks;
    this.clicks = [];
    return out;
  }

  endFrame() {
    this.pressed.clear();
  }
}

export function insideRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function centerButton(cx, y, w, h) {
  return { x: cx - w / 2, y, w, h };
}
