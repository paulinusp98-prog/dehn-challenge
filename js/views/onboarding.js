// Erster Start: drei Intro-Seiten, Challenge anlegen oder beitreten, Name.
import { figure } from "../figures.js";
import { uuid } from "../store.js";
import { challenge, get, refresh, set } from "../state.js";
import { icon } from "../ui/icons.js";
import { bindPaste, bindShare, pasteForm, shareCard } from "../ui/invite.js";
import { fillRings, rings } from "../ui/rings.js";
import { minutesOf } from "../data/routines.js";

const week = (tone, days) => `
  <div class="card"><i class="dot ${tone}"></i><div>
    <strong>${tone === "a" ? "Du" : "Deine Freundin"}</strong>
    <div class="mini">${Array.from({ length: 7 }, (_, i) => `<i class="${days.includes(i) ? tone : ""}"></i>`).join("")}</div>
  </div></div>`;

const slides = () => [
  {
    title: "Zu zweit.<br>Dreimal pro Woche.",
    art: `${rings({ a: 3, b: 2, animate: true })}<div class="pair">${figure("schulterkreisen")}</div>`,
  },
  {
    title: `Eine geführte Routine, ${minutesOf("voll")} Minuten, vom Physio-Prinzip her ausgewogen.`,
    art: `<div class="stage">${figure("hueftbeuger")}</div>`,
  },
  {
    title: "Seht euren Fortschritt gegenseitig.",
    art: `<div class="art-week">${week("a", [0, 2, 4])}${week("b", [1, 4])}</div>`,
  },
];

function intro(root, next) {
  const pages = slides();
  root.innerHTML = `
    <div class="onboard">
      <div class="slides">${pages.map((s) => `
        <section class="slide"><div class="art">${s.art}</div><h1>${s.title}</h1></section>`).join("")}
      </div>
      <div class="dots" aria-hidden="true">${pages.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>
      <button class="btn primary big" id="next">Weiter</button>
      <button class="link-btn" id="skip">Überspringen</button>
    </div>`;
  fillRings(root);
  const strip = root.querySelector(".slides");
  const button = root.querySelector("#next");
  const page = () => Math.round(strip.scrollLeft / strip.clientWidth);
  const mark = (i) => {
    root.querySelectorAll(".dots i").forEach((d, j) => d.classList.toggle("on", i === j));
    button.textContent = i === pages.length - 1 ? "Los geht’s" : "Weiter";
  };
  strip.addEventListener("scroll", () => mark(page()), { passive: true });
  const finish = () => { set("onboarded", "1"); next(); };
  button.onclick = () => {
    const i = page();
    if (i >= pages.length - 1) return finish();
    strip.scrollTo({ left: (i + 1) * strip.clientWidth, behavior: "smooth" });
    mark(i + 1);
  };
  root.querySelector("#skip").onclick = finish;
}

function start(root, next) {
  root.innerHTML = `
    <div class="onboard enter">
      <div class="welcome">
        <img class="logo" src="icons/icon-192.png" alt="">
        <h1>Eure Challenge</h1>
        <p class="muted">Eine legt sie an und schickt den Link, die andere tritt damit bei.</p>
        <button class="btn primary big" id="create">${icon("plus")}Neue Challenge anlegen</button>
        <div class="divider">oder mit Einladung</div>
        ${pasteForm()}
      </div>
    </div>`;
  bindPaste(root, () => { refresh(); next(); });
  root.querySelector("#create").onclick = () => { set("challenge", uuid()); set("created", "1"); next(); };
}

function naming(root, next) {
  const created = !!get("created");
  root.innerHTML = `
    <div class="onboard enter">
      <div class="welcome">
        <h1>Wie heißt du?</h1>
        <form class="field" id="name">
          <input id="n" type="text" maxlength="40" required autocomplete="given-name" placeholder="Dein Vorname" aria-label="Dein Name">
          <button class="btn primary big">Weiter</button>
        </form>
        ${created ? shareCard() : ""}
      </div>
    </div>`;
  bindShare(root);
  root.querySelector("#name").onsubmit = (e) => {
    e.preventDefault();
    const name = root.querySelector("#n").value.trim();
    if (!name) return;
    set("name", name);
    next();
    refresh();
  };
}

export function onboarding(root, next) {
  if (!get("onboarded")) intro(root, next);
  else if (!challenge()) start(root, next);
  else naming(root, next);
}
