// Verlauf: Kalender, Statistik, Abzeichen, Wochen, eigene Einträge.
import { evaluate } from "../data/badges.js";
import { isOwn, me, partner, removeSession, sessions } from "../state.js";
import { countUp } from "../ui/count-up.js";
import { esc } from "../ui/dom.js";
import { icon, medal } from "../ui/icons.js";
import { ask, openSheet } from "../ui/sheet.js";
import { swipeable } from "../ui/swipe.js";
import { toast } from "../ui/toast.js";
import * as W from "../week.js";

const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
let month = null;      // zuletzt angesehener Monat
let badgeTone = "a";   // Abzeichen von dir oder der anderen
let allWeeks = false;

const monthName = (key) => W.formatDate(`${key}-01`, { month: "long", year: "numeric" });
const longDate = (d) => W.formatDate(d, { weekday: "long", day: "numeric", month: "long" });

const entry = (s) => `
  <li class="swipe" data-id="${esc(s.id)}">
    ${isOwn(s) ? `<div class="swipe-under">${icon("trash")}</div>` : ""}
    <div class="swipe-front">
      <i class="dot ${s.person === me() ? "a" : "b"}"></i>
      <span class="entry-text">${s.showDate ? longDate(s.done_on) : esc(s.person)}
        <small>${s.source === "manual" ? "selbst eingetragen" : `Routine${s.duration_s ? ` · ${Math.max(1, Math.round(s.duration_s / 60))} Min` : ""}`}</small></span>
      ${isOwn(s) ? `<button class="icon-btn" data-delete aria-label="Eintrag löschen">${icon("trash")}</button>` : ""}
    </div>
  </li>`;

function bindEntries(scope, after) {
  scope.querySelectorAll(".swipe").forEach((row) => {
    const s = sessions().find((x) => x.id === row.dataset.id);
    if (!s || !isOwn(s)) return;
    swipeable(row, async () => {
      const ok = await ask("Eintrag löschen?", longDate(s.done_on), [
        { label: "Löschen", value: true, kind: "danger" }, { label: "Abbrechen", value: false, kind: "ghost" },
      ]);
      if (!ok) return;
      after?.();
      removeSession(s.id);
      toast("Gelöscht.", "trash");
    });
  });
}

function openDay(date) {
  const list = sessions().filter((s) => s.done_on === date && (s.person === me() || s.person === partner()));
  const sheet = openSheet(`
    <h2>${longDate(date)}</h2>
    ${list.length
      ? `<ul style="margin-top:16px">${list.map(entry).join("")}</ul>`
      : `<p class="muted">An diesem Tag gibt es keine Einheit.</p>`}`, { label: longDate(date) });
  bindEntries(sheet.el, () => sheet.close());
}

export function history(root, { animate }) {
  const day = W.toISO();
  const all = sessions();
  const name = me();
  const other = partner();
  const mineDays = new Set(all.filter((s) => s.person === name).map((s) => s.done_on));
  const otherDays = new Set(all.filter((s) => s.person === other).map((s) => s.done_on));
  const months = W.months(all, day);
  if (!months.includes(month)) month = months.at(-1);
  if (!other) badgeTone = "a";

  const calendar = months.map((key, i) => `
    <div class="card month" data-month="${key}">
      <div class="month-head">
        <button class="icon-btn" data-step="-1" aria-label="Voriger Monat" ${i === 0 ? "disabled" : ""}>${icon("left")}</button>
        <h3>${monthName(key)}</h3>
        <button class="icon-btn" data-step="1" aria-label="Nächster Monat" ${i === months.length - 1 ? "disabled" : ""}>${icon("right")}</button>
      </div>
      <div class="cal">
        ${DAYS.map((d) => `<span class="dow">${d}</span>`).join("")}
        ${W.monthGrid(key).map((d) => {
          if (!d) return "<span></span>";
          const a = mineDays.has(d), b = otherDays.has(d);
          const cls = [a && b ? "both" : a ? "a" : b ? "b" : "", d === day ? "today" : "", d > day ? "future" : ""].join(" ");
          const who = a && b ? "beide" : a ? "du" : b ? other : "keine Einheit";
          return `<button class="day ${cls}" data-day="${d}" ${d > day ? "disabled" : ""} aria-label="${longDate(d)}: ${esc(who)}">${Number(d.slice(8))}</button>`;
        }).join("")}
      </div>
    </div>`).join("");

  const mine = W.stats(all, name);
  const theirs = other ? W.stats(all, other) : null;
  const tile = (label, key) => `
    <div class="card tile"><span class="eyebrow">${label}</span>
      <div class="tile-vals">
        <span class="val a num" data-count="${mine[key]}">${mine[key]}</span>
        ${theirs ? `<span class="val b num" data-count="${theirs[key]}">${theirs[key]}</span>` : ""}
      </div></div>`;

  const person = badgeTone === "a" ? name : other;
  const badges = evaluate(all, person, badgeTone === "a" ? other : name);
  const order = [...badges].sort((a, b) => Number(b.done) - Number(a.done));

  const weeks = W.history(all, day);
  const shown = allWeeks ? weeks : weeks.slice(0, 6);
  const result = (tone, who, w) => {
    const n = W.daysInWeek(all, who, w).size;
    const ok = n >= W.GOAL;
    const current = w === W.weekStart(day);
    return `<span class="result ${tone} ${ok ? "ok" : ""}" aria-label="${esc(who)}: ${n} Tage, ${ok ? "geschafft" : current ? "läuft" : "nicht geschafft"}">
      ${ok ? icon("check") : current ? "" : icon("close")}${n}</span>`;
  };

  const own = all.filter(isOwn).sort((a, b) => b.done_on.localeCompare(a.done_on) || String(b.created_at).localeCompare(String(a.created_at))).slice(0, 5);

  root.innerHTML = `
    <header class="view-head"><span class="eyebrow">Euer Weg</span><h1>Verlauf</h1></header>
    <div class="months">${calendar}</div>
    <div class="legend">
      <span><i class="dot a"></i>Du</span>
      ${other ? `<span><i class="dot b"></i>${esc(other)}</span><span><i class="dot both"></i>Beide</span>` : ""}
    </div>

    <section class="section">
      <div class="section-head"><span class="eyebrow">Statistik</span>
        <span class="small"><span class="a-text">Du</span>${other ? ` · <span class="b-text">${esc(other)}</span>` : ""}</span></div>
      <div class="tiles">
        ${tile("Einheiten", "total")}${tile("Minuten", "minutes")}
        ${tile("Längste Serie", "longest")}${tile("Ziel-Wochen", "goalWeeks")}
      </div>
      <p class="footnote">Serie in Wochen. Nachgetragene Einheiten zählen ohne Minuten.</p>
    </section>

    <section class="section" id="badges">
      <div class="section-head"><span class="eyebrow">Abzeichen</span>
        <span class="small muted num">${badges.filter((b) => b.done).length} von ${badges.length}</span></div>
      ${other ? `<div class="segmented" style="margin-bottom:12px">
        <button data-tone="a" aria-pressed="${badgeTone === "a"}">Du</button>
        <button data-tone="b" aria-pressed="${badgeTone === "b"}">${esc(other)}</button></div>` : ""}
      <div class="badges">${order.map((b) => `
        <button class="badge ${b.done ? "" : "locked"}" data-badge="${b.id}">
          ${medal(b)}<strong>${b.name}</strong>
          <small>${b.done ? "Erreicht" : `${b.have} / ${b.need}`}</small></button>`).join("")}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><span class="eyebrow">Wochen</span></div>
      ${weeks.length ? `<ul class="card weeks">${shown.map((w) => `
        <li><span class="range">${W.formatDate(w)} – ${W.formatDate(W.addDays(w, 6))}<small>KW ${W.weekNumber(w)}${w === W.weekStart(day) ? " · läuft" : ""}</small></span>
          <span class="results">${result("a", name, w)}${other ? result("b", other, w) : ""}</span></li>`).join("")}
      </ul>
      ${weeks.length > 6 ? `<button class="link-btn" data-more style="display:flex;margin:6px auto 0">${allWeeks ? "Weniger anzeigen" : `Alle ${weeks.length} Wochen`}</button>` : ""}`
      : `<p class="card empty">Die Challenge startet am 1. Januar 2027.</p>`}
    </section>

    <section class="section">
      <div class="section-head"><span class="eyebrow">Deine letzten Einträge</span></div>
      ${own.length ? `<ul>${own.map((s) => entry({ ...s, showDate: true })).join("")}</ul>
        <p class="footnote">Zum Löschen nach links wischen oder auf den Papierkorb tippen.</p>`
      : `<p class="card empty">Noch keine Einträge. Deine erste Routine wartet.</p>`}
    </section>`;

  const strip = root.querySelector(".months");
  const show = (key, smooth) => {
    const el = strip.querySelector(`[data-month="${key}"]`);
    if (el) strip.scrollTo({ left: el.offsetLeft - strip.offsetLeft, behavior: smooth ? "smooth" : "instant" });
  };
  show(month, false);
  strip.addEventListener("scroll", () => {
    const i = Math.round(strip.scrollLeft / (strip.clientWidth + 12));
    month = months[i] ?? month;
  }, { passive: true });
  strip.querySelectorAll("[data-step]").forEach((b) => {
    b.onclick = () => {
      const i = months.indexOf(b.closest("[data-month]").dataset.month) + Number(b.dataset.step);
      month = months[i];
      show(month, true);
    };
  });
  strip.querySelectorAll("[data-day]").forEach((b) => { b.onclick = () => openDay(b.dataset.day); });

  const rerender = () => history(root, { animate: false });
  root.querySelectorAll("[data-tone]").forEach((b) => { b.onclick = () => { badgeTone = b.dataset.tone; rerender(); }; });
  const more = root.querySelector("[data-more]");
  if (more) more.onclick = () => { allWeeks = !allWeeks; rerender(); };
  root.querySelectorAll("[data-badge]").forEach((el) => {
    el.onclick = () => {
      const b = badges.find((x) => x.id === el.dataset.badge);
      openSheet(`<div class="badge-detail">${medal(b)}<h2 style="padding:0">${b.name}</h2>
        <p class="muted">${b.text}</p><p class="small muted" style="margin-top:14px">${b.done ? "Erreicht. Stark!" : `Fortschritt: ${b.have} von ${b.need}`}</p></div>`,
      { label: b.name });
    };
  });
  bindEntries(root);
  if (animate) countUp(root);
}
