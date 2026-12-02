import Motion from "./Motion";

export default class Progress {
  constructor(root, count, onSelect) {
    this.root = root;
    this.count = count;
    this.line = root.querySelector(".progress__line");
    this.thumbs = [...root.querySelectorAll(".progress__thumb")];
    this.ticks = root.querySelector(".progress__ticks");

    this.marks = Array.from({ length: count }, (_, i) => {
      const tick = document.createElement("button");
      tick.type = "button";
      tick.className = "progress__tick";
      tick.setAttribute("aria-label", `Go to project ${i + 1}`);
      tick.innerHTML = `<span class="progress__mark"></span><span class="progress__label">${String(i + 1).padStart(2, "0")}</span>`;
      tick.addEventListener("click", () => onSelect(i));
      this.ticks.append(tick);
      return {
        mark: tick.querySelector(".progress__mark"),
        label: tick.querySelector(".progress__label"),
      };
    });
  }

  update(position) {
    const width = this.line.clientWidth;
    const segment = width / this.count;
    const center = (position + 0.5) * segment;

    this.thumbs.forEach((thumb, i) => {
      thumb.style.width = `${segment * 0.8}px`;
      thumb.style.transform = `translateX(${center - segment * 0.4 - i * width}px)`;
    });

    this.marks.forEach(({ mark, label }, i) => {
      let distance = Math.abs(i - position);
      distance = Math.min(distance, this.count - distance);

      const strength = 1 - Motion.smooth(0, 1.4, distance);
      mark.style.height = `${6 + strength * 18}px`;
      mark.style.opacity = String(0.28 + strength * 0.72);
      label.style.opacity = String(strength);
    });
  }
}
