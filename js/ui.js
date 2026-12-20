export const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const SAFETY_TEXT =
  "Dehnen soll ziehen, nicht wehtun. Geh nur so weit, dass du ruhig weiteratmen kannst, und wippe nicht. " +
  "Bei Schmerzen, frischen Verletzungen, nach Operationen oder in der Schwangerschaft vorher ärztlich oder " +
  "physiotherapeutisch abklären. Diese App ersetzt keine Beratung.";

// Eigener Bestätigungsdialog. Liefert den Wert des gedrückten Knopfs, bei Abbruch null.
export function ask(title, text, buttons) {
  return new Promise((resolve) => {
    const d = document.createElement("dialog");
    d.innerHTML = `<h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ""}
      <div class="stack">${buttons.map((b, i) =>
        `<button class="btn ${b.kind || ""}" data-i="${i}">${esc(b.label)}</button>`).join("")}</div>`;
    const close = (v) => { d.close(); d.remove(); resolve(v); };
    d.addEventListener("click", (e) => {
      const i = e.target.closest("button")?.dataset.i;
      if (i !== undefined) close(buttons[i].value);
    });
    d.addEventListener("cancel", (e) => { e.preventDefault(); close(null); });
    document.body.append(d);
    d.showModal();
  });
}

export function toast(text) {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  t.textContent = text;
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}

export function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.className = "confetti";
  box.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 60; i++) {
    const p = document.createElement("i");
    p.style.cssText = `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.8}s;` +
      `background:hsl(${Math.random() * 360} 80% 55%)`;
    box.append(p);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 4000);
}
