export default class TitleRoll {
  constructor(element) {
    this.element = element;
    this.text = "";
  }

  set(text, direction = 1) {
    if (text === this.text) return;

    this.text = text;
    this.element.dataset.dir = String(direction);

    this.element.querySelectorAll(".is-leaving").forEach((old) => old.remove());

    const previous = this.element.querySelector(".roll__line");
    const line = document.createElement("span");
    line.className = "roll__line is-entering";
    line.setAttribute("aria-hidden", "true");

    [...text].forEach((char, i) => {
      const span = document.createElement("span");
      span.className = "roll__char";
      span.style.setProperty("--i", String(i));
      span.textContent = char === " " ? " " : char;
      line.append(span);
    });

    this.element.append(line);
    this.element.setAttribute("aria-label", text);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        line.classList.remove("is-entering");

        if (previous) {
          previous.classList.add("is-leaving");
          setTimeout(() => previous.remove(), 900);
        }
      });
    });
  }
}
