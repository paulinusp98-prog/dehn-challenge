import { minutesOf } from "../data/routines.js";
import { addSession, challenge, me, partner, prefs, round, sessions, syncState } from "../state.js";
import { confetti } from "../ui/confetti.js";
import { countUp } from "../ui/count-up.js";
import { esc } from "../ui/dom.js";
import { flame, icon } from "../ui/icons.js";
import { bindShare, shareCard } from "../ui/invite.js";
import { fillRings, rings } from "../ui/rings.js";
import { openSheet } from "../ui/sheet.js";
import { toast } from "../ui/toast.js";
import * as W from "../week.js";
import { openPreview } from "./player.js";

const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

export function today(root, { animate }) {
  const now = new Date();
  const day = W.toISO(now);
  const all = sessions();
  const name = me();
  const other = partner();
  const mine = W.daysInWeek(all, name, day);
  const theirs = other ? W.daysInWeek(all, other, day) : null;
  const opts = prefs();
  const sync = syncState();

  const duo = (tone, label, days) => `
    <div class="duo-item">
      <div class="who"><i class="dot ${tone}"></i><span>${esc(label)}</span></div>
      <div class="val num">${days.size}<small>von ${W.GOAL}${days.size >= W.GOAL ? " ✓" : ""}</small></div>
    </div>`;

  const streak = (tone, person) => {
    const n = W.streak(all, person, day);
    return `
      <div class="card streak">
        ${flame(tone.toUpperCase(), n > 0)}
        <div class="val num"><span data-count="${n}">${n}</span></div>
        <p>${n === 1 ? "Woche" : "Wochen"} in Folge</p>
        <p class="${tone}-text">${esc(person === name ? "Du" : person)}</p>
      </div>`;
  };

  const date = new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long" }).format(now);

  root.innerHTML = `
    <header class="view-head today-head">
      <span class="eyebrow">${date} · KW ${W.weekNumber(day)}</span>
      <h1>${W.greeting(now.getHours())}, ${esc(name)}</h1>
    </header>
    ${sync.kind === "ok" ? "" : `<p class="notice">${icon("cloudoff")}<span>${sync.kind === "local"
      ? "Noch nicht verbunden: Die Einträge bleiben nur auf diesem Gerät."
      : "Offline. Deine Einträge werden später hochgeladen."}</span></p>`}

    <section class="hero-card glass" aria-label="Diese Woche">
      <div class="rings-wrap">
        ${rings({ a: mine.size, b: theirs ? theirs.size : null, goal: W.GOAL, animate })}
        <div class="rings-center">
          <div class="big"><span data-count="${mine.size}">${mine.size}</span><em>/${W.GOAL}</em></div>
          <span class="eyebrow">Deine Tage</span>
        </div>
      </div>
      <div class="duo">
        ${duo("a", name, mine)}
        ${theirs ? duo("b", other, theirs) : `<button class="duo-item" data-invite>
          <div class="who"><i class="dot b"></i><span>Zu zweit</span></div>
          <div class="val" style="font-size:15px;font-weight:650;padding:4px 0 3px">Buddy einladen</div></button>`}
      </div>
      <p class="status-line">${esc(W.statusText({ sessions: all, me: name, partner: other, today: day }))}</p>
    </section>

    <ol class="card weekbar">
      ${W.weekDays(day).map((d, i) => `
        <li class="${d === day ? "today" : ""} ${d > day ? "future" : ""}"
          aria-label="${DAYS[i]}: du ${mine.has(d) ? "gedehnt" : "offen"}${theirs ? `, ${esc(other)} ${theirs.has(d) ? "gedehnt" : "offen"}` : ""}">
          <span class="d">${DAYS[i]}</span><span class="n num">${Number(d.slice(8))}</span>
          <span class="pips"><i class="${mine.has(d) ? "a" : ""}"></i><i class="${theirs?.has(d) ? "b" : ""}"></i></span>
        </li>`).join("")}
    </ol>

    <div class="cta">
      <button class="btn primary big shine" data-start="voll">${icon("play")}Routine starten · ${minutesOf("voll", opts, round())} Min</button>
      <div class="cta-sub">
        <button class="btn wide" data-start="kurz">Kurz-Routine · ${minutesOf("kurz", opts, round())} Min</button>
        <button class="link-btn" data-manual>${icon("plus")}Ohne App gedehnt? Nachtragen</button>
      </div>
    </div>
    ${day < W.CHALLENGE_START ? `<p class="muted small" style="text-align:center;margin-top:10px">Offizieller Start ist der 1. Januar. Üben zählt jetzt schon.</p>` : ""}

    <section class="section">
      <span class="eyebrow">Serien</span>
      <div class="streaks">${streak("a", name)}${other ? streak("b", other) : `
        <div class="card streak">${flame("B", false)}<div class="val num">–</div><p>Bald zu zweit</p></div>`}</div>
    </section>`;

  root.querySelectorAll("[data-start]").forEach((b) => { b.onclick = () => openPreview(b.dataset.start); });
  root.querySelector("[data-manual]").onclick = openManual;
  const invite = root.querySelector("[data-invite]");
  if (invite) invite.onclick = () => bindShare(openSheet(`<h2>Zu zweit macht’s mehr Spaß</h2>
    <p class="muted" style="margin-bottom:16px">Dein Buddy erscheint hier nach dem ersten Eintrag.</p>${shareCard()}`,
  { label: "Einladen" }).el);

  if (animate) countUp(root);
  fillRings(root);

  // Einmal pro Woche feiern.
  const week = W.weekStart(day);
  if (mine.size >= W.GOAL && localStorage.getItem("dc.confetti") !== week) {
    localStorage.setItem("dc.confetti", week);
    confetti();
    toast("Wochenziel geschafft!");
  }
}

function openManual() {
  const day = W.toISO();
  const done = W.daysInWeek(sessions(), me(), day);
  const last = W.daysInWeek(sessions(), me(), W.addDays(day, -7));
  const days = Array.from({ length: 8 }, (_, i) => W.addDays(day, -i));
  const label = (d, i) => (i === 0 ? "Heute" : i === 1 ? "Gestern" : W.formatDate(d, { weekday: "short", day: "numeric", month: "numeric" }));
  let picked = day;
  const sheet = openSheet(`
    <h2>Nachtragen</h2>
    <p class="muted">An welchem Tag hast du gedehnt?</p>
    <div class="chips" style="flex-wrap:wrap;margin:18px 0 22px;padding:0">
      ${days.map((d, i) => `<button class="chip" data-d="${d}" aria-pressed="${i === 0}">${label(d, i)}${done.has(d) || last.has(d) ? " ✓" : ""}</button>`).join("")}
    </div>
    <button class="btn primary wide" data-save>Eintragen</button>`, { label: "Nachtragen" });
  const chips = sheet.el.querySelectorAll("[data-d]");
  chips.forEach((c) => {
    c.onclick = () => {
      picked = c.dataset.d;
      chips.forEach((x) => x.setAttribute("aria-pressed", x === c));
    };
  });
  sheet.el.querySelector("[data-save]").onclick = () => {
    if (!challenge()) return;
    sheet.close();
    addSession(picked, "manual");
    toast("Eingetragen.");
  };
}
