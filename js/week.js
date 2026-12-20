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

/* ---------- Statistik, Serien, Status ---------- */

// Kalenderwoche nach ISO 8601 (Woche mit dem ersten Donnerstag ist KW 1).
export function weekNumber(iso) {
  const thursday = addDays(weekStart(iso), 3);
  const jan1 = thursday.slice(0, 4) + "-01-01";
  return Math.floor((utc(thursday) - utc(jan1)) / 86400000 / 7) + 1;
}

export const weekdayIndex = (iso) => (utc(iso).getUTCDay() + 6) % 7; // Montag = 0

// Alle Monate ("JJJJ-MM") vom ersten Eintrag bzw. Challenge-Start bis heute.
export function months(sessions, today) {
  let first = today < CHALLENGE_START ? today : CHALLENGE_START;
  for (const s of sessions) if (s.done_on < first) first = s.done_on;
  const out = [];
  let [y, m] = first.slice(0, 7).split("-").map(Number);
  const end = today.slice(0, 7);
  for (;;) {
    const key = `${y}-${pad(m)}`;
    out.push(key);
    if (key >= end) return out;
    if (++m > 12) { m = 1; y++; }
  }
}

// Zellen eines Monats: führende Leerfelder (null), dann die Tage.
export function monthGrid(month) {
  const first = `${month}-01`;
  const cells = Array(weekdayIndex(first)).fill(null);
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) cells.push(d);
  return cells;
}

// Wochenbeginne, in denen das Ziel erreicht wurde, aufsteigend.
export function goalWeeks(sessions, person) {
  const weeks = [...new Set(sessions.filter((s) => s.person === person).map((s) => weekStart(s.done_on)))];
  return weeks.filter((w) => achieved(sessions, person, w)).sort();
}

export function longestStreak(sessions, person) {
  let best = 0, run = 0, previous = null;
  for (const w of goalWeeks(sessions, person)) {
    run = previous && addDays(previous, 7) === w ? run + 1 : 1;
    best = Math.max(best, run);
    previous = w;
  }
  return best;
}

// Nachgetragene Einheiten haben keine Dauer und zählen bei den Minuten nicht.
export function stats(sessions, person) {
  const own = sessions.filter((s) => s.person === person);
  return {
    total: own.length,
    minutes: Math.round(own.reduce((sum, s) => sum + (Number(s.duration_s) || 0), 0) / 60),
    longest: longestStreak(sessions, person),
    goalWeeks: goalWeeks(sessions, person).length,
  };
}

// Die andere Person: wer zuletzt etwas eingetragen hat. Frühere eigene Namen
// (nur Einträge von diesem Gerät) zählen nicht als andere Person.
export function partnerOf(sessions, me, clientId) {
  const others = sessions.filter((s) => s.person !== me && s.client_id !== clientId);
  let best = null;
  for (const s of others) if (!best || String(s.created_at) > String(best.created_at)) best = s;
  return best?.person ?? null;
}

export function greeting(hour) {
  if (hour >= 5 && hour < 11) return "Guten Morgen";
  if (hour >= 11 && hour < 18) return "Hallo";
  if (hour >= 18 && hour < 23) return "Guten Abend";
  return "Gute Nacht";
}

const tage = (n) => (n === 1 ? "1 Tag" : `${n} Tage`);

// Ein motivierender Satz zur Lage in dieser Woche.
export function statusText({ sessions, me, partner, today }) {
  const mine = daysInWeek(sessions, me, today);
  const theirs = partner ? daysInWeek(sessions, partner, today).size : 0;
  const need = GOAL - mine.size;
  const doneToday = mine.has(today);
  const left = 7 - weekdayIndex(today) - (doneToday ? 1 : 0); // noch nutzbare Tage

  if (need <= 0) {
    if (!partner) return "Wochenziel geschafft. Stark! 🎉";
    if (theirs >= GOAL) return "Ihr habt’s beide geschafft 🎉";
    return `Dein Wochenziel steht. ${partner} braucht noch ${tage(GOAL - theirs)}.`;
  }
  if (need > left) return "Diese Woche wird’s knapp. Jede Einheit zählt trotzdem.";
  if (need === left) {
    return left === 1 && weekdayIndex(today) === 6
      ? "Letzte Chance: heute ist Sonntag."
      : `Jetzt zählt jeder Tag: noch ${tage(need)} bis zum Ziel.`;
  }
  if (theirs > mine.size) return `${partner} liegt vorn. Noch ${tage(need)} bis zum Wochenziel.`;
  if (!mine.size) return "Neue Woche, neuer Anfang. Drei Tage sind das Ziel.";
  return `Noch ${tage(need)} bis zum Wochenziel.`;
}
