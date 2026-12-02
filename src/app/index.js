import Stage from "./Stage";
import Input from "./Input";
import Carousel from "./Carousel";
import Gallery from "./Gallery";
import { PROJECTS } from "./config";

class App {
  constructor() {
    this.root = document.documentElement;
    this.stage = new Stage(document.getElementById("stage"));
    this.input = new Input(this.stage.canvas);
    this.carousel = new Carousel(this.stage.scene);
    this.gallery = new Gallery(this.stage.scene, this.stage);
    this.ui = {
      current: document.querySelector(".top__current"),
      kind: document.querySelector(".caption__kind"),
      title: document.querySelector(".caption__title"),
      year: document.querySelector(".caption__year"),
      detailTitle: document.querySelector(".detail__title"),
      detailMeta: document.querySelector(".detail__meta"),
      back: document.querySelector("[data-back]"),
    };
    this.shown = -1;
    this.last = performance.now();

    this.bind();
    this.stage.resize();
    this.label(0);
    requestAnimationFrame((now) => this.tick(now));
  }

  bind() {
    window.addEventListener("resize", () => this.stage.resize());
    this.ui.back.addEventListener("click", () => this.close());

    this.input.on("drag", (dx, dy) => {
      if (this.gallery.isOpen) this.gallery.drag(dy);
      else this.carousel.drag(dx);
    });

    this.input.on("wheel", (dx, dy) => {
      if (this.gallery.isOpen) this.gallery.wheel(dx, dy);
      else this.carousel.wheel(dx, dy);
    });

    this.input.on("click", (x, y) => this.click(x, y));

    this.input.on("key", (key) => {
      if (this.gallery.isOpen) {
        if (key === "Escape" || key === "Backspace") this.close();
        return;
      }

      if (key === "ArrowRight") this.carousel.step(1);
      if (key === "ArrowLeft") this.carousel.step(-1);
      if (key === "Enter") this.open(this.carousel.active);
    });
  }

  click(x, y) {
    if (this.gallery.isOpen) return;

    const index = this.carousel.hit(x, y, this.stage.camera);

    if (index < 0) return;
    if (index === this.carousel.active) this.open(index);
    else this.carousel.goTo(index);
  }

  open(index) {
    this.label(index);
    this.carousel.show(false);
    this.gallery.open(index);
    this.root.classList.add("is-gallery");
    document.body.classList.remove("is-hovering");
  }

  close() {
    this.gallery.close();
    this.carousel.show(true);
    this.root.classList.remove("is-gallery");
  }

  label(index) {
    if (index === this.shown) return;

    const project = PROJECTS[index];
    this.shown = index;
    this.ui.current.textContent = String(index + 1).padStart(2, "0");
    this.ui.kind.textContent = project.kind;
    this.ui.title.textContent = project.title;
    this.ui.year.textContent = project.year;
    this.ui.detailTitle.textContent = project.title;
    this.ui.detailMeta.textContent = `${project.kind}, ${project.year}`;
  }

  tick(now) {
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;

    const open = this.gallery.isOpen;
    const pointer = this.input.pointer;

    if (!open) {
      const over = this.carousel.hit(pointer.x, pointer.y, this.stage.camera);
      this.carousel.hover(over);
      document.body.classList.toggle("is-hovering", over >= 0 && !this.input.down);
      this.label(this.carousel.active);
    }

    this.carousel.update(dt, this.input.down && !open);
    this.gallery.update(dt);
    this.stage.update(dt, pointer, open ? this.gallery.velocity * 0.2 : this.carousel.velocity);
    this.stage.render();

    requestAnimationFrame((time) => this.tick(time));
  }
}

Promise.all([document.fonts.load("800 20px Inter"), document.fonts.load("500 20px Inter")]).finally(() => new App());
