// Gemeinsamer Zustand der Ansichten. Die localStorage-Schlüssel sind dieselben wie in Version 1.
import { store, uuid } from "./store.js";
import { ask } from "./ui/sheet.js";
import * as W from "./week.js";

export const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
export const VERSION = "2.0";
export const DEFAULT_PREFS = { voice: true, sound: true, breath: true, extra: 0, prep: 10 };

export function readProfile(storage) {
  const get = (k) => storage.getItem(`dc.${k}`);
  return { challenge: get("challenge"), name: get("name"), client: get("client"), created: !!get("created") };
}

export function readPrefs(storage) {
  let saved = {};
  try { saved = JSON.parse(storage.getItem("dc.prefs")) ?? {}; } catch { /* unbrauchbar: Standard */ }
  return { ...DEFAULT_PREFS, ...saved };
}

export const get = (k) => localStorage.getItem(`dc.${k}`);
export const set = (k, v) => localStorage.setItem(`dc.${k}`, v);

export const prefs = () => readPrefs(localStorage);
export const setPref = (key, value) => set("prefs", JSON.stringify({ ...prefs(), [key]: value }));

export const challenge = () => get("challenge");
export const me = () => get("name");
export const clientId = () => get("client") || (set("client", uuid()), get("client"));
export const sessions = () => (challenge() ? store.list(challenge()) : []);
// Wie viele Routinen ich schon gemacht habe (Nachträge zählen nicht): bestimmt die nächste Auswahl.
export const roundOf = (rows, person) => rows.filter((s) => s.person === person && s.source === "routine").length;
export const round = () => roundOf(sessions(), me());
export const partner = () => W.partnerOf(sessions(), me(), clientId());
export const isOwn = (s) => s.person === me() && s.client_id === clientId();
export const inviteLink = () => `${location.origin}${location.pathname}#c=${challenge()}`;
export const standalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;

// Persönlicher Link: "#<Ansicht>?c=<Challenge>&d=<Gerät>&n=<Name>". Er steht in Safari in der
// Adresse, damit ihn das Symbol auf dem Home-Bildschirm mitnimmt.
export const route = (hash = location.hash) => hash.split("?")[0];

export function parsePersonal(text) {
  const at = text.indexOf("?c=");
  if (at < 0) return null;
  const q = new URLSearchParams(text.slice(at + 1));
  const [c, d, name] = [q.get("c"), q.get("d"), q.get("n")?.trim().slice(0, 40)];
  if (!UUID.test(c ?? "") || !UUID.test(d ?? "") || !name) return null;
  return { challenge: c.toLowerCase(), client: d.toLowerCase(), name };
}

export const personalQuery = ({ challenge, client, name }) =>
  "?" + new URLSearchParams({ c: challenge, d: client, n: name });

// Übernimmt den Link nur, solange noch niemand angemeldet ist. Gespeichertes gewinnt immer.
export function restore(storage, who) {
  if (storage.getItem("dc.name")) return false;
  storage.setItem("dc.challenge", who.challenge);
  storage.setItem("dc.client", who.client);
  storage.setItem("dc.name", who.name);
  storage.setItem("dc.onboarded", "1");
  return true;
}

// Mit welcher Anmeldung in der Adresse die Seite geladen wurde.
const loaded = typeof location === "undefined" ? null : parsePersonal(location.hash);

// Im Browser die Adresse um die eigene Anmeldung ergänzen. "Zum Home-Bildschirm" übernimmt sie
// nur, wenn die Seite schon damit geladen wurde; sonst wird einmal neu geladen (dann true).
export function stamp() {
  if (standalone() || !challenge() || !me()) return false;
  const who = { challenge: challenge(), client: clientId(), name: me() };
  const hash = (route() || "#/") + personalQuery(who);
  if (hash !== location.hash) history.replaceState(null, "", location.pathname + location.search + hash);
  if (!navigator.onLine || (loaded && personalQuery(loaded) === personalQuery(who))) return false;
  location.reload();
  return true;
}

export const changed = () => dispatchEvent(new Event("dc:changed"));

export function syncState() {
  if (store.local) return { kind: "local", text: "Nur auf diesem Gerät" };
  if (store.error() || store.pending(challenge()) || navigator.onLine === false) {
    return { kind: "wait", text: "Offline – wird später hochgeladen" };
  }
  return { kind: "ok", text: "Synchronisiert" };
}

export async function refresh() {
  if (!challenge() || store.local) return;
  await store.sync(challenge());
  changed();
}

function upload() {
  changed();
  store.sync(challenge()).then(changed);
}

export function addSession(doneOn, source, duration) {
  store.add({
    challenge_id: challenge(), person: me(), done_on: doneOn,
    source, duration_s: duration ?? null, client_id: clientId(),
  });
  upload();
}

export function removeSession(id) {
  store.remove(challenge(), id);
  upload();
}

export async function join(id) {
  if (challenge() && challenge() !== id) {
    const ok = await ask("Challenge wechseln?",
      "Dieser Link gehört zu einer anderen Challenge. Deine bisherigen Einträge bleiben dort, du siehst sie dann nicht mehr. Den alten Einladungslink solltest du vorher sichern.",
      [{ label: "Wechseln", value: true, kind: "primary" }, { label: "Abbrechen", value: false }]);
    if (!ok) return false;
  }
  set("challenge", id);
  return true;
}
