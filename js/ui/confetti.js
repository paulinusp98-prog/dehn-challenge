import { reducedMotion } from "./dom.js";

const COLORS = ["#ff6f66", "#ffb45c", "#6fd6ff", "#9d84ff", "#5ef2b8", "#ffffff"];

export function confetti(count = 150) {
  if (reducedMotion()) return;
  const canvas = document.createElement("canvas");
  canvas.className = "confetti";
  canvas.setAttribute("aria-hidden", "true");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = innerWidth, h = innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  document.body.append(canvas);
  const g = canvas.getContext("2d");
  g.scale(dpr, dpr);
  const bits = Array.from({ length: count }, (_, i) => {
    const left = i % 2 === 0;
    return {
      x: left ? -10 : w + 10, y: h * 0.62,
      vx: (left ? 1 : -1) * (2 + Math.random() * 7), vy: -(8 + Math.random() * 10),
      size: 5 + Math.random() * 6, spin: Math.random() * 6, turn: 0.1 + Math.random() * 0.2,
      color: COLORS[i % COLORS.length],
    };
  });
  const start = performance.now();
  let last = start;
  const frame = (now) => {
    const step = Math.min(3, (now - last) / 16.7);
    last = now;
    const age = now - start;
    g.clearRect(0, 0, w, h);
    g.globalAlpha = Math.max(0, Math.min(1, (3200 - age) / 700));
    for (const b of bits) {
      b.vy += 0.28 * step;
      b.vx *= 0.985 ** step;
      b.vy *= 0.99 ** step;
      b.x += b.vx * step;
      b.y += b.vy * step;
      b.spin += b.turn * step;
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.spin);
      g.fillStyle = b.color;
      g.fillRect(-b.size / 2, -b.size / 4, b.size, (b.size / 2) * (1 + Math.abs(Math.sin(b.spin))));
      g.restore();
    }
    if (age < 3200) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
  setTimeout(() => canvas.remove(), 4500);
}
