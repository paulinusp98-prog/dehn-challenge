import { exercises } from "./exercises.js";

export const PREP = 10;
export const SWITCH = 5;

const SHORT = ["schulterkreisen", "nacken", "brust", "hueftbeuger", "beinrueckseite", "figur4", "drehsitz"];

export const ROUTINES = {
  voll: { id: "voll", title: "Ganzkörper-Routine", list: exercises },
  kurz: {
    id: "kurz",
    title: "Kurz-Routine",
    // Alle Regionen, einseitige Übungen mit 30 s je Seite
    list: SHORT.map((id) => {
      const e = exercises.find((x) => x.id === id);
      return e.sided ? { ...e, seconds: 30 } : e;
    }),
  },
};

// Ablauf als flache Liste: Vorbereitung, Halten (ggf. links, Wechsel, rechts).
// `extra` verlängert jede Haltezeit, `prep` ist die Vorbereitungszeit.
export function buildPhases(list = exercises, factor = 1, { prep = PREP, extra = 0 } = {}) {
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

export function minutesOf(routine, opts) {
  return Math.round(buildPhases(ROUTINES[routine].list, 1, opts).reduce((a, p) => a + p.seconds, 0) / 60);
}
