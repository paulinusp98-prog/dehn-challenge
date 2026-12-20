import { reducedMotion } from "./dom.js";

// Zählt alle [data-count]-Zahlen von 0 auf ihren Wert hoch.
export function countUp(root) {
  if (reducedMotion() || document.hidden) return;
  const items = [...root.querySelectorAll("[data-count]")].filter((el) => Number(el.dataset.count) > 0);
  const start = performance.now();
  items.forEach((el) => { el.textContent = "0"; });
  const frame = (now) => {
    const t = Math.min(1, (now - start) / 800);
    const eased = 1 - (1 - t) ** 3;
    items.forEach((el) => { el.textContent = Math.round(el.dataset.count * eased); });
    if (t < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  // Falls keine Frames kommen (Tab im Hintergrund), steht am Ende trotzdem der richtige Wert.
  setTimeout(() => items.forEach((el) => { el.textContent = el.dataset.count; }), 1000);
}
