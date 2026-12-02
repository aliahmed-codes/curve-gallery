export default class Input {
  constructor(element) {
    this.element = element;
    this.handlers = { drag: [], wheel: [], click: [], release: [], key: [] };
    this.pointer = { x: 0, y: 0, nx: 0, ny: 0 };
    this.down = false;
    this.moved = 0;
    this.last = { x: 0, y: 0 };

    element.addEventListener("pointerdown", (event) => this.onDown(event));
    window.addEventListener("pointermove", (event) => this.onMove(event));
    window.addEventListener("pointerup", (event) => this.onUp(event));
    window.addEventListener("pointercancel", (event) => this.onUp(event));
    window.addEventListener("wheel", (event) => this.onWheel(event), { passive: true });
    window.addEventListener("keydown", (event) => this.emit("key", event.key));
  }

  on(name, handler) {
    this.handlers[name].push(handler);
  }

  emit(name, ...args) {
    this.handlers[name].forEach((handler) => handler(...args));
  }

  onWheel(event) {
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    this.emit("wheel", event.deltaX * unit, event.deltaY * unit);
  }

  onDown(event) {
    this.down = true;
    this.moved = 0;
    this.last = { x: event.clientX, y: event.clientY };
    document.body.classList.add("is-dragging");
  }

  onMove(event) {
    const p = this.pointer;
    p.x = event.clientX;
    p.y = event.clientY;
    p.nx = (event.clientX / window.innerWidth) * 2 - 1;
    p.ny = (event.clientY / window.innerHeight) * 2 - 1;

    if (!this.down) return;

    const dx = event.clientX - this.last.x;
    const dy = event.clientY - this.last.y;
    this.moved += Math.abs(dx) + Math.abs(dy);
    this.last = { x: event.clientX, y: event.clientY };
    this.emit("drag", dx, dy);
  }

  onUp(event) {
    if (!this.down) return;

    this.down = false;
    document.body.classList.remove("is-dragging");

    if (this.moved < 6) this.emit("click", event.clientX, event.clientY);
    else this.emit("release");
  }
}
