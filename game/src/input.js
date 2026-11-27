// Keyboard and mouse input controller with buffered jump and decoy aim.

export class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.mouseX = 640;
    this.mouseY = 360;
    this.rightMouseDown = false;
    this.jumpQueued = false;
    this.hidePressed = false;
    this.decoyQueued = false;
    this.restartQueued = false;

    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));
    canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    window.addEventListener('mouseup', (e) => this.onMouseUp(e));
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  onKeyDown(e) {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (!this.keys.has(code)) {
      if (code === 'Space') this.jumpQueued = true;
      if (code === 'KeyE' || code === 'KeyC') this.hidePressed = true;
      if (code === 'KeyR') this.restartQueued = true;
    }
    this.keys.add(code);
  }

  onKeyUp(e) {
    this.keys.delete(e.code);
  }

  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    this.mouseY = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
  }

  onMouseDown(e) {
    this.onMouseMove(e);
    if (e.button === 0) this.decoyQueued = true;
    if (e.button === 2) this.rightMouseDown = true;
  }

  onMouseUp(e) {
    if (e.button === 2) this.rightMouseDown = false;
  }

  getMovementVector() {
    let dx = 0;
    let dy = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;
    const len = Math.hypot(dx, dy);
    if (len > 0) {
      dx /= len;
      dy /= len;
    }
    return { dx, dy };
  }

  isDashing() {
    return this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.rightMouseDown;
  }

  consumeActions() {
    const actions = {
      jump: this.jumpQueued,
      hide: this.hidePressed,
      decoy: this.decoyQueued,
      restart: this.restartQueued,
    };
    this.jumpQueued = false;
    this.hidePressed = false;
    this.decoyQueued = false;
    this.restartQueued = false;
    return actions;
  }
}
