import { exercises } from "./exercises.js";
import { figure } from "./figures.js";
import { startRoutine } from "./routine.js";
import { store, uuid } from "./store.js";
import { ask, confetti, esc, SAFETY_TEXT, toast } from "./ui.js";
import * as W from "./week.js";

const root = document.querySelector("#app");
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const fast = new URLSearchParams(location.search).has("fast");

const get = (k) => localStorage.getItem(`dc.${k}`);
const set = (k, v) => localStorage.setItem(`dc.${k}`, v);
const challenge = () => get("challenge");
const me = () => get("name");
const clientId = () => get("client") || (set("client", uuid()), get("client"));

let cleanup = null;

const route = () => location.hash.replace(/^#/, "") || "/";
const inviteLink = () => `${location.origin}${location.pathname}#c=${challenge()}`;
const standalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;

// Holt die Challenge-ID aus "…#c=<uuid>" und entfernt sie aus der Adresse.
async function takeInvite() {
  if (!location.hash.startsWith("#c=")) return;
  const id = location.hash.slice(3).match(UUID)?.[0]?.toLowerCase();
  history.replaceState(null, "", location.pathname + location.search + "#/");
  if (id) await join(id);
}

async function join(id) {
  if (challenge() && challenge() !== id) {
    const ok = await ask("Challenge wechseln?", "Dieser Link gehört zu einer anderen Challenge.", [
      { label: "Wechseln", value: true, kind: "primary" },
      { label: "Abbrechen", value: false },
    ]);
    if (!ok) return false;
  }
  set("challenge", id);
  return true;
}

async function refresh() {
  if (!challenge() || store.local) return;
  await store.sync(challenge());
  if (route() === "/") board();
}

function addSession(doneOn, source, duration) {
  store.add({
    challenge_id: challenge(), person: me(), done_on: doneOn,
    source, duration_s: duration ?? null, client_id: clientId(),
  });
  store.sync(challenge()).then(() => { if (route() === "/") board(); });
}

/* ---------- Onboarding und Einstellungen ---------- */

const pasteForm = () => `
  <form id="paste" class="card">
    <label for="link">Einladungslink einfügen</label>
    <input id="link" type="text" placeholder="https://…#c=…" autocomplete="off" autocapitalize="off">
    <button class="btn">Beitreten</button>
  </form>`;

function bindPaste() {
  root.querySelector("#paste").onsubmit = async (e) => {
    e.preventDefault();
    const id = root.querySelector("#link").value.match(UUID)?.[0]?.toLowerCase();
    if (!id) return toast("Das ist kein gültiger Einladungslink.");
    if (await join(id)) { toast("Verbunden."); go("#/"); refresh(); }
  };
}

const shareCard = () => `
  <div class="card">
    <h2>Einladungslink</h2>
    <p class="muted">Schick ihn deiner Freundin. Wer den Link hat, kann mitmachen.</p>
    <p class="linkbox">${esc(inviteLink())}</p>
    <div class="row">
      <button class="btn" id="copy">Kopieren</button>
      ${navigator.share ? `<button class="btn" id="share">Teilen</button>` : ""}
    </div>
  </div>`;

function bindShare() {
  root.querySelector("#copy").onclick = async () => {
    try { await navigator.clipboard.writeText(inviteLink()); toast("Link kopiert."); }
    catch { toast("Bitte den Link gedrückt halten und kopieren."); }
  };
  const share = root.querySelector("#share");
  if (share) share.onclick = () =>
    navigator.share({ title: "Dehn-Challenge", text: "Mach mit bei unserer Dehn-Challenge!", url: inviteLink() })
      .catch(() => {});
}

const installHint = () => standalone() ? "" : `
  <div class="card hint">
    <h2>Als App auf den Home-Bildschirm</h2>
    <p>In Safari unten auf <strong>Teilen</strong> tippen, dann <strong>„Zum Home-Bildschirm“</strong>.</p>
    <p class="muted">Die App vom Home-Bildschirm hat einen eigenen Speicher: Kopier vorher den Einladungslink und füg ihn dort ein.</p>
  </div>`;

const localBanner = () => store.local
  ? `<p class="banner">Noch nicht verbunden: Die Einträge bleiben nur auf diesem Gerät.</p>` : "";

function welcome() {
  root.innerHTML = `
    <div class="hero">${figure("schmetterling")}</div>
    <h1>Dehn-Challenge</h1>
    <p>Zu zweit mindestens 3× pro Woche dehnen.</p>
    <p class="card">Du hast schon eine Einladung? Öffne den Einladungslink oder füg ihn hier ein.</p>
    ${pasteForm()}
    <button class="btn primary big" id="create">Neue Challenge anlegen</button>
    ${localBanner()}`;
  bindPaste();
  root.querySelector("#create").onclick = () => { set("challenge", uuid()); set("created", "1"); render(); };
}

function nameView() {
  root.innerHTML = `
    <h1>Wie heißt du?</h1>
    <form id="name" class="card">
      <label for="n">Dein Name</label>
      <input id="n" type="text" maxlength="40" required autocomplete="given-name">
      <button class="btn primary">Weiter</button>
    </form>
    ${get("created") ? shareCard() : ""}
    ${installHint()}`;
  if (get("created")) bindShare();
  root.querySelector("#name").onsubmit = (e) => {
    e.preventDefault();
    const name = root.querySelector("#n").value.trim();
    if (!name) return;
    set("name", name);
    go("#/");
    refresh();
  };
}

function setup() {
  root.innerHTML = `
    <header class="top"><a class="link" href="#/">‹ Zurück</a></header>
    <h1>Einstellungen</h1>
    ${localBanner()}
    <form id="name" class="card">
      <label for="n">Dein Name</label>
      <input id="n" type="text" maxlength="40" required value="${esc(me())}">
      <button class="btn">Speichern</button>
    </form>
    ${shareCard()}
    ${pasteForm()}
    ${installHint()}`;
  bindShare();
  bindPaste();
  root.querySelector("#name").onsubmit = async (e) => {
    e.preventDefault();
    const name = root.querySelector("#n").value.trim();
    if (!name || name === me()) return;
    const ok = await ask("Namen ändern?", "Bisherige Einträge bleiben unter dem alten Namen stehen.", [
      { label: "Ändern", value: true, kind: "primary" }, { label: "Abbrechen", value: false },
    ]);
    if (ok) { set("name", name); toast("Gespeichert."); }
  };
}

/* ---------- Übersicht ---------- */

const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

function board() {
  if (document.querySelector("dialog")) return;
  const picked = root.querySelector("#date")?.value;
  const formOpen = root.querySelector("#manual")?.open;
  const today = W.toISO();
  const sessions = store.list(challenge());
  const people = W.persons(sessions, me());
  const week = W.weekDays(today);
  const mine = sessions.filter((s) => s.person === me() && s.client_id === clientId())
    .sort((a, b) => b.done_on.localeCompare(a.done_on) || String(b.created_at).localeCompare(a.created_at))
    .slice(0, 10);
  const pending = store.pending(challenge());

  const personCard = (p) => {
    const days = W.daysInWeek(sessions, p, today);
    const streak = W.streak(sessions, p, today);
    const good = days.size >= W.GOAL;
    return `
      <div class="card person">
        <div class="person-head">
          <h2>${esc(p)}${p === me() ? ` <span class="muted">(du)</span>` : ""}</h2>
          <span class="count ${good ? "good" : ""}">${days.size}/${W.GOAL}${good ? " ✓" : ""}</span>
        </div>
        <ol class="week">${week.map((d, i) => `
          <li class="${days.has(d) ? "done" : ""} ${d === today ? "today" : ""}"
              aria-label="${DAYS[i]} ${days.has(d) ? "gedehnt" : "offen"}"><span></span>${DAYS[i]}</li>`).join("")}
        </ol>
        <p class="muted">${streak === 1 ? "1 Woche" : `${streak} Wochen`} in Folge geschafft</p>
      </div>`;
  };

  const historyRows = W.history(sessions, today).map((w) => `
    <li><span>${W.formatDate(w)} – ${W.formatDate(W.addDays(w, 6))}</span>
      <span class="who">${people.map((p) => {
        const n = W.daysInWeek(sessions, p, w).size;
        return `<span class="chip ${n >= W.GOAL ? "good" : ""}">${esc(p)} ${n}${n >= W.GOAL ? " ✓" : ""}</span>`;
      }).join("")}</span></li>`).join("");

  root.innerHTML = `
    <header class="top">
      <h1>Diese Woche</h1>
      <nav><a class="link" href="#/katalog">Übungen</a> <a class="link" href="#/setup">Einstellungen</a></nav>
    </header>
    ${localBanner()}
    ${store.error() ? `<p class="banner">Gerade keine Verbindung zur Datenbank${pending ? `, ${pending} Änderung(en) warten auf den Upload` : ""}.
      <span class="small muted">${esc(store.error())}</span></p>` : ""}
    ${people.map(personCard).join("")}
    ${people.length < 2 && !store.local ? `<p class="muted small">Deine Freundin erscheint hier nach ihrem ersten Eintrag.</p>` : ""}
    <a class="btn primary big" href="#/routine">Dehnen starten</a>
    <details id="manual" class="card" ${formOpen ? "open" : ""}>
      <summary>Ohne App gedehnt – eintragen</summary>
      <form id="entry">
        <label for="date">Tag</label>
        <input id="date" type="date" required value="${picked || today}" min="${W.addDays(today, -7)}" max="${today}">
        <button class="btn">Eintragen</button>
      </form>
    </details>
    <h2>Deine letzten Einträge</h2>
    ${mine.length ? `<p class="muted small">Zum Löschen gedrückt halten oder nach links wischen.</p>
      <ul class="entries">${mine.map((s) => `
        <li tabindex="0" data-id="${esc(s.id)}">
          <span>${W.formatDate(s.done_on, { weekday: "short", day: "numeric", month: "long" })}</span>
          <span class="muted">${s.source === "manual" ? "selbst eingetragen" : "Routine"}</span>
        </li>`).join("")}</ul>` : `<p class="muted">Noch keine Einträge.</p>`}
    <h2>Verlauf</h2>
    ${historyRows ? `<ul class="history">${historyRows}</ul>` : `<p class="muted">Die Challenge startet am 1. 1. 2027.</p>`}`;

  root.querySelector("#entry").onsubmit = (e) => {
    e.preventDefault();
    const date = root.querySelector("#date").value;
    const now = W.toISO();
    if (date < W.addDays(now, -7) || date > now) return toast("Bitte einen Tag aus der letzten Woche wählen.");
    root.querySelector("#manual").open = false;
    addSession(date, "manual");
    board();
    toast("Eingetragen.");
  };
  root.querySelectorAll(".entries li").forEach(bindDelete);

  const thisWeek = W.weekStart(today);
  if (W.achieved(sessions, me(), today) && get("confetti") !== thisWeek) {
    set("confetti", thisWeek);
    confetti();
    toast("Wochenziel geschafft!");
  }
}

// Langdruck, Wischen nach links, Rechtsklick oder Enter → Löschen bestätigen.
function bindDelete(li) {
  let timer = null;
  let start = null;
  let asking = false;
  const cancel = () => { clearTimeout(timer); timer = null; li.style.transform = ""; start = null; };
  const confirmDelete = async () => {
    cancel();
    if (asking) return;
    asking = true;
    const ok = await ask("Eintrag löschen?", li.firstElementChild.textContent, [
      { label: "Löschen", value: true, kind: "danger" }, { label: "Abbrechen", value: false },
    ]);
    asking = false;
    if (!ok) return;
    store.remove(challenge(), li.dataset.id);
    board();
    store.sync(challenge()).then(() => { if (route() === "/") board(); });
  };
  li.onpointerdown = (e) => {
    start = { x: e.clientX, y: e.clientY };
    timer = setTimeout(confirmDelete, 600);
  };
  li.onpointermove = (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 10 || Math.abs(e.clientY - start.y) > 10) clearTimeout(timer);
    li.style.transform = dx < -10 ? `translateX(${Math.max(dx, -90)}px)` : "";
    if (dx < -70) confirmDelete();
  };
  li.onpointerup = li.onpointercancel = li.onpointerleave = cancel;
  li.oncontextmenu = (e) => { e.preventDefault(); confirmDelete(); };
  li.onkeydown = (e) => { if (e.key === "Enter") confirmDelete(); };
}

/* ---------- Katalog ---------- */

function catalog() {
  root.innerHTML = `
    <header class="top"><a class="link" href="#/">‹ Zurück</a></header>
    <h1>Alle Übungen</h1>
    <p class="card note">${esc(SAFETY_TEXT)}</p>
    ${exercises.map((e, i) => `
      <article class="card exercise">
        <h2>${i + 1}. ${esc(e.name)}</h2>
        <p class="muted">${esc(e.target)} · ${esc(e.position)} · ${e.seconds} s${e.sided ? " je Seite" : ""}</p>
        <div class="stage">${figure(e.id)}</div>
        <ul>${e.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <p><strong>Häufige Fehler:</strong> ${e.mistakes.map(esc).join(" ")}</p>
        <p><strong>Leichter:</strong> ${esc(e.easier)}</p>
        <p><a href="${e.videoUrl}" target="_blank" rel="noopener">Video ansehen ↗</a></p>
      </article>`).join("")}`;
}

/* ---------- Routing ---------- */

function render() {
  cleanup?.();
  cleanup = null;
  document.querySelectorAll("dialog").forEach((d) => d.remove());
  scrollTo(0, 0);
  if (route() === "/katalog") return catalog();
  if (!challenge()) return welcome();
  if (!me()) return nameView();
  if (route() === "/routine") {
    cleanup = startRoutine(root, { fast, record: (sec) => addSession(W.toISO(), "routine", sec) });
  } else if (route() === "/setup") setup();
  else board();
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

addEventListener("hashchange", async () => {
  if (location.hash.startsWith("#c=")) { await takeInvite(); render(); refresh(); }
  else render();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (route() === "/") { if (challenge() && me()) board(); refresh(); }
});
addEventListener("online", refresh);

await takeInvite();
render();
refresh();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
