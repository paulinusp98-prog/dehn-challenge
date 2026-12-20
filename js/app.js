// Start, Routing (Hash), Tab-Leiste, Übergänge.
import { DEFS } from "./figures.js";
import { store } from "./store.js";
import { challenge, get, join, me, parsePersonal, refresh, restore, route, sessions, set, stamp, standalone, syncState, UUID } from "./state.js";
import { icon } from "./ui/icons.js";
import { installSheet, isIosSafari } from "./ui/invite.js";
import { ask, closeSheets } from "./ui/sheet.js";
import { toISO } from "./week.js";
import { catalog } from "./views/exercises.js";
import { history as historyView } from "./views/history.js";
import { onboarding } from "./views/onboarding.js";
import { startPlayer, takePending } from "./views/player.js";
import { profile } from "./views/profile.js";
import { today } from "./views/today.js";

const root = document.querySelector("#app");
const TABS = [
  ["#/", "Heute", "today", today],
  ["#/verlauf", "Verlauf", "calendar", historyView],
  ["#/uebungen", "Übungen", "stretch", catalog],
  ["#/profil", "Profil", "user", profile],
];
const OLD = { "#/katalog": "#/uebungen", "#/setup": "#/profil" };

document.body.insertAdjacentHTML("afterbegin", DEFS);
const nav = document.querySelector("#tabs");
nav.innerHTML = TABS.map(([hash, label, symbol]) => `<a href="${hash}">${icon(symbol)}<span>${label}</span></a>`).join("");

let cleanup = null;
let signature = "";

const current = () => TABS.find(([hash]) => hash === (OLD[route()] ?? route())) ?? TABS[0];
const ready = () => challenge() && me();
const sign = () => JSON.stringify([route(), me(), challenge(), toISO(), syncState().kind,
  sessions().map((s) => s.id).sort()]);

// Neues Gerät oder neues Symbol: Anmeldung aus dem persönlichen Link übernehmen.
// Im Browser wird nachgefragt, falls jemand seine Adresse statt der Einladung verschickt hat.
async function takePersonal() {
  const who = parsePersonal(location.hash);
  if (!who || me()) return;
  if (!standalone()) {
    const mine = await ask(`Bist du ${who.name}?`, "Dieser Link meldet dich direkt an.", [
      { label: `Ja, ich bin ${who.name}`, value: true, kind: "primary" },
      { label: "Nein, jemand anderes", value: false },
    ]);
    if (mine === null) return;
    if (!mine) { // nur der Challenge beitreten, eigenen Namen wählen
      set("challenge", who.challenge);
      window.history.replaceState(null, "", location.pathname + location.search + "#/");
      return;
    }
  }
  restore(localStorage, who);
}

// Holt die Challenge-ID aus "…#c=<uuid>" und entfernt sie aus der Adresse.
async function takeInvite() {
  if (!location.hash.startsWith("#c=")) return;
  const id = location.hash.slice(3).match(UUID)?.[0]?.toLowerCase();
  window.history.replaceState(null, "", location.pathname + location.search + "#/");
  if (id) await join(id);
}

function draw() {
  cleanup?.();
  cleanup = null;
  closeSheets();
  const routine = route() === "#/routine" ? takePending() : null;
  if (route() === "#/routine" && !routine) window.history.replaceState(null, "", location.pathname + location.search + "#/");
  const onboard = !ready();
  nav.hidden = onboard || !!routine;
  document.body.classList.toggle("no-tabs", nav.hidden);
  document.body.classList.toggle("playing", !!routine);
  scrollTo(0, 0);
  if (!routine && stamp()) return;
  if (onboard) return onboarding(root, render);
  if (routine) {
    cleanup = startPlayer(root, routine);
    return;
  }
  const [hash, , , view] = current();
  nav.querySelectorAll("a").forEach((a) => {
    if (a.getAttribute("href") === hash) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  view(root, { animate: true });
  signature = sign();
  maybeInstallHint();
}

// Mit Übergang, wo der Browser das kann. Der Player startet ohne, damit Ton und Timer sofort laufen.
function render() {
  if (!document.startViewTransition || document.hidden || route() === "#/routine" || !root.firstChild) return draw();
  document.startViewTransition(draw);
}

// Neue Daten: die aktuelle Ansicht still auffrischen, ohne Sheets oder die Routine zu stören.
function update() {
  if (!ready() || document.querySelector("dialog") || document.body.classList.contains("playing")) return;
  if (stamp()) return;
  if (!nav.hidden && sign() !== signature && !root.querySelector(".finish")) {
    signature = sign();
    if (document.activeElement?.matches("input[type=text]")) return;
    const y = scrollY;
    current()[3](root, { animate: false });
    scrollTo(0, y);
  }
}

function maybeInstallHint() {
  if (standalone() || !isIosSafari() || get("installHint") || current()[0] !== "#/") return;
  set("installHint", "1");
  setTimeout(() => { if (!document.querySelector("dialog") && ready()) installSheet(); }, 900);
}

addEventListener("hashchange", async () => {
  if (location.hash.startsWith("#c=")) { await takeInvite(); render(); refresh(); }
  else if (!ready() && parsePersonal(location.hash)) { await takePersonal(); render(); refresh(); }
  else render();
});
addEventListener("dc:changed", update);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  update();
  refresh();
});
addEventListener("online", refresh);
addEventListener("offline", update);

await takeInvite();
document.querySelector("#splash")?.remove();
await takePersonal();
draw();
if (!store.local) refresh();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch((e) => console.warn("Service Worker:", e.message));
}
