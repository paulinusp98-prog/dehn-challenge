// Zwei konzentrische Wochenringe: außen du, innen die andere Person.
const C = 120;

function ring(r, days, goal, tone, cls, animate) {
  const len = 2 * Math.PI * r;
  const arc = (part, stroke, extra) => {
    if (part <= 0) return "";
    const offset = len * (1 - Math.min(1, part));
    return `<circle class="arc ${cls} ${extra}" cx="${C}" cy="${C}" r="${r}" stroke="url(#${stroke})"
      stroke-dasharray="${len}" stroke-dashoffset="${animate ? len - 0.01 : offset}" data-offset="${offset}"
      transform="rotate(-90 ${C} ${C})"/>`;
  };
  return `<circle class="track" cx="${C}" cy="${C}" r="${r}"/>` +
    arc(days / goal, `g${tone}`, "") +
    arc(days / goal - 1, `g${tone}2`, "lap"); // 4. Tag und mehr: zweite Runde, heller
}

export function rings({ a, b, goal = 3, animate = true }) {
  const inner = b === null
    ? `<circle class="track empty" cx="${C}" cy="${C}" r="83"/>`
    : ring(83, b, goal, "B", "b", animate);
  return `<svg class="rings" viewBox="0 0 240 240" aria-hidden="true">${ring(106, a, goal, "A", "a", animate)}${inner}</svg>`;
}

// Nach dem Einsetzen ins Dokument auffüllen.
export function fillRings(root) {
  const arcs = root.querySelectorAll(".rings .arc[data-offset]");
  const fill = () => arcs.forEach((c) => { c.style.strokeDashoffset = c.dataset.offset; });
  root.getBoundingClientRect();
  requestAnimationFrame(() => requestAnimationFrame(fill));
  setTimeout(fill, 120);
}
