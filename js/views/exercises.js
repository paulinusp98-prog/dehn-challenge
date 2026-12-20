// Übungskatalog mit Filter und Detail-Sheet.
import { exercises, REGIONS } from "../data/exercises.js";
import { figure } from "../figures.js";
import { esc, SAFETY_TEXT } from "../ui/dom.js";
import { icon } from "../ui/icons.js";
import { openSheet } from "../ui/sheet.js";

let filter = "alle";
const duration = (e) => `${e.seconds} s${e.sided ? " je Seite" : ""}`;

function openDetail(e) {
  openSheet(`
    <div class="detail">
      <h2>${esc(e.name)}</h2>
      <div class="meta"><span>${esc(e.target)}</span><span>${duration(e)}</span><span>${esc(e.position)}</span></div>
      <div class="stage">${figure(e.id)}</div>
      <div class="block"><span class="eyebrow">So geht’s</span><ul class="points">${e.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
      <div class="block"><span class="eyebrow">Häufige Fehler</span><ul class="points plain">${e.mistakes.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
      <div class="block"><span class="eyebrow">Leichtere Variante</span><p>${esc(e.easier)}</p></div>
      <div class="block"><a class="btn wide" href="${e.videoUrl}" target="_blank" rel="noopener">${icon("video")}Video ansehen</a></div>
    </div>`, { label: e.name });
}

export function catalog(root) {
  const list = exercises.filter((e) => filter === "alle" || e.region === filter);
  root.innerHTML = `
    <header class="view-head"><span class="eyebrow">${exercises.length} Übungen</span><h1>Übungen</h1></header>
    <div class="chips" role="group" aria-label="Körperregion">
      ${[{ id: "alle", label: "Alle" }, ...REGIONS].map((r) =>
        `<button class="chip" data-region="${r.id}" aria-pressed="${filter === r.id}">${r.label}</button>`).join("")}
    </div>
    <div class="grid">
      ${list.map((e) => `
        <button class="ex-card press" data-ex="${e.id}">
          <div class="stage">${figure(e.id)}</div>
          <strong>${esc(e.name)}</strong>
          <small>${esc(e.target)} · ${e.seconds} s${e.sided ? " ×2" : ""}</small>
        </button>`).join("")}
    </div>
    <p class="footnote" style="margin-top:18px">${esc(SAFETY_TEXT)}</p>`;
  const chips = root.querySelector(".chips");
  root.querySelectorAll("[data-region]").forEach((c) => {
    c.onclick = () => {
      filter = c.dataset.region;
      const left = chips.scrollLeft;
      catalog(root);
      root.querySelector(".chips").scrollLeft = left;
    };
  });
  root.querySelectorAll("[data-ex]").forEach((b) => {
    b.onclick = () => openDetail(exercises.find((e) => e.id === b.dataset.ex));
  });
}
