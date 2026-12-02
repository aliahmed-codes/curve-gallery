import Motion from "./Motion";

const STAGGER = 0.055;

export default class TitleReel {
  constructor(element, projects) {
    this.element = element;
    this.count = projects.length;
    this.shown = -1;

    this.lines = projects.map((project) => {
      const line = document.createElement("span");
      line.className = "reel__line";
      line.setAttribute("aria-hidden", "true");

      const chars = [...project.title].map((char) => {
        const span = document.createElement("span");
        span.className = "reel__char";
        span.textContent = char === " " ? " " : char;
        line.append(span);
        return span;
      });

      this.element.append(line);
      return { line, chars, visible: true };
    });
  }

  static signed(value, count) {
    return value - count * Math.round(value / count);
  }

  update(progress) {
    this.lines.forEach((entry, i) => {
      const offset = TitleReel.signed(i - progress, this.count);
      const show = Math.abs(offset) < 1.6;

      if (show !== entry.visible) {
        entry.line.style.display = show ? "" : "none";
        entry.visible = show;
      }

      if (!show) return;

      const last = entry.chars.length - 1;

      entry.chars.forEach((char, c) => {
        const lead = 1 + (last - c) * STAGGER;
        const y = Motion.clamp(offset * lead, -1.5, 1.5) * 105;
        char.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0)`;
      });
    });
  }

  label(text) {
    if (text !== this.shown) {
      this.shown = text;
      this.element.setAttribute("aria-label", text);
    }
  }
}
