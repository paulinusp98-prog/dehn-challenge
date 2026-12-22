import { SLOTS } from "./exercises.js";

export const PREP = 10;
export const SWITCH = 5;

const SHORT = ["aufwaermen", "brust", "hueftbeuger", "beinrueckseite", "gesaess"];

export const ROUTINES = {
  voll: { id: "voll", title: "Ganzkörper-Routine", slots: SLOTS.map((s) => s.id) },
  kurz: { id: "kurz", title: "Kurz-Routine", slots: SHORT },
};

// Die Übungen einer Einheit. `round` = Zahl der schon gemachten Routinen: Jede Muskelgruppe
// rückt pro Einheit eine Variante weiter, nach drei Einheiten beginnt es von vorn.
export function routineList(key = "voll", round = 0) {
  return ROUTINES[key].slots.map((id) => {
    const { variants } = SLOTS.find((s) => s.id === id);
    const e = variants[round % variants.length];
    // Kurz-Routine: einseitige Übungen höchstens 45 s je Seite
    return key === "kurz" && e.sided ? { ...e, seconds: Math.min(e.seconds, 45) } : e;
  });
}

// Ablauf als flache Liste: Vorbereitung, Halten (ggf. links, Wechsel, rechts).
// `extra` verlängert jede Haltezeit, `prep` ist die Vorbereitungszeit.
export function buildPhases(list = routineList(), factor = 1, { prep = PREP, extra = 0 } = {}) {
  const s = (sec) => Math.max(1, Math.round(sec * factor));
  const phases = [];
  list.forEach((ex, i) => {
    const hold = s(ex.seconds + extra);
    phases.push({ type: "prep", ex: i, side: ex.sided ? "Links" : "", seconds: s(prep) });
    if (!ex.sided) return phases.push({ type: "hold", ex: i, side: "", seconds: hold });
    phases.push({ type: "hold", ex: i, side: "Links", seconds: hold });
    phases.push({ type: "switch", ex: i, side: "Rechts", seconds: s(SWITCH) });
    phases.push({ type: "hold", ex: i, side: "Rechts", seconds: hold });
  });
  return phases;
}

export const holdTotal = (phases) =>
  phases.reduce((sum, p) => sum + (p.type === "hold" ? p.seconds : 0), 0);

// Zählt, sobald mindestens die Hälfte der Haltezeit gemacht wurde.
export const counts = (doneSeconds, phases) => doneSeconds >= holdTotal(phases) / 2;

export function minutesOf(key, opts, round = 0) {
  return Math.round(buildPhases(routineList(key, round), 1, opts).reduce((a, p) => a + p.seconds, 0) / 60);
}
