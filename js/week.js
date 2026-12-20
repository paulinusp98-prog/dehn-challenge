// Wochenlogik. Alle Daten sind Zeichenketten "JJJJ-MM-TT" in der Ortszeit des Geräts.
export const GOAL = 3;
export const CHALLENGE_START = "2027-01-01";

const pad = (n) => String(n).padStart(2, "0");

export function toISO(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Rechnen in UTC, damit die Zeitumstellung keine Tage verschiebt.
const utc = (iso) => new Date(iso + "T12:00:00Z");

export function addDays(iso, n) {
  const d = utc(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function weekStart(iso) {
  return addDays(iso, -((utc(iso).getUTCDay() + 6) % 7)); // Montag = 0
}

export function weekDays(iso) {
  const start = weekStart(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

// Verschiedene Tage einer Person in der Woche (zwei Einheiten am selben Tag zählen einmal).
export function daysInWeek(sessions, person, iso) {
  const start = weekStart(iso);
  const end = addDays(start, 6);
  return new Set(
    sessions.filter((s) => s.person === person && s.done_on >= start && s.done_on <= end)
      .map((s) => s.done_on),
  );
}

export const achieved = (sessions, person, iso) => daysInWeek(sessions, person, iso).size >= GOAL;

// Geschaffte Wochen in Folge. Die laufende Woche bricht die Serie noch nicht.
export function streak(sessions, person, today) {
  let week = weekStart(today);
  if (!achieved(sessions, person, week)) week = addDays(week, -7);
  let n = 0;
  while (achieved(sessions, person, week)) {
    n++;
    week = addDays(week, -7);
  }
  return n;
}

export function persons(sessions, me) {
  const others = [...new Set(sessions.map((s) => s.person))].filter((p) => p !== me);
  others.sort((a, b) => a.localeCompare(b, "de"));
  return me ? [me, ...others] : others;
}

// Abgeschlossene und laufende Wochen, neueste zuerst.
export function history(sessions, today) {
  let first = CHALLENGE_START;
  for (const s of sessions) if (s.done_on < first) first = s.done_on;
  const weeks = [];
  for (let w = weekStart(today); w >= weekStart(first); w = addDays(w, -7)) weeks.push(w);
  return weeks;
}

export const formatDate = (iso, opts = { day: "numeric", month: "numeric" }) =>
  new Intl.DateTimeFormat("de-DE", { ...opts, timeZone: "UTC" }).format(utc(iso));
