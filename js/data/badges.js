// Abzeichen, komplett aus den vorhandenen Einträgen berechnet (keine eigene Tabelle).
import * as W from "../week.js";

// Uhrzeit nur bei Routinen, die am selben Tag entstanden sind: Nachträge sagen nichts darüber.
function hours(sessions) {
  return sessions.filter((s) => s.source === "routine").map((s) => ({ at: new Date(s.created_at), day: s.done_on }))
    .filter(({ at, day }) => W.toISO(at) === day).map(({ at }) => at.getHours());
}

function context(sessions, person, partner) {
  const own = sessions.filter((s) => s.person === person);
  const weeks = [...new Set(own.map((s) => W.weekStart(s.done_on)))];
  return {
    stats: W.stats(sessions, person),
    bestWeek: Math.max(0, ...weeks.map((w) => W.daysInWeek(own, person, w).size)),
    hours: hours(own),
    teamWeeks: partner ? W.goalWeeks(sessions, person).filter((w) => W.achieved(sessions, partner, w)).length : 0,
  };
}

const count = (n, value) => ({ need: n, value });

export const BADGES = [
  { id: "erste", name: "Erste Einheit", text: "Du hast zum ersten Mal gedehnt.", icon: "spark", tone: "coral",
    rule: (c) => count(1, c.stats.total) },
  { id: "woche", name: "Erste Ziel-Woche", text: "Drei Tage in einer Woche.", icon: "check", tone: "mint",
    rule: (c) => count(1, c.stats.goalWeeks) },
  { id: "team", name: "Team-Woche", text: "Ihr habt beide in derselben Woche das Ziel erreicht.", icon: "users", tone: "violet",
    rule: (c) => count(1, c.teamWeeks) },
  ...[3, 5, 10].map((n) => ({
    id: `serie${n}`, name: `${n} Wochen in Folge`, text: `Das Wochenziel ${n} Wochen am Stück geschafft.`,
    icon: "flame", tone: n === 10 ? "gold" : "coral", label: String(n), rule: (c) => count(n, c.stats.longest),
  })),
  ...[10, 25, 50, 100].map((n) => ({
    id: `einheiten${n}`, name: `${n} Einheiten`, text: `${n} Einheiten insgesamt.`,
    icon: "star", tone: n >= 50 ? "gold" : "ice", label: String(n), rule: (c) => count(n, c.stats.total),
  })),
  { id: "perfekt", name: "Perfekte Woche", text: "An allen sieben Tagen einer Woche gedehnt.", icon: "crown", tone: "gold",
    rule: (c) => count(7, c.bestWeek) },
  { id: "frueh", name: "Frühaufsteher", text: "Eine Routine vor 8 Uhr morgens.", icon: "sun", tone: "gold",
    rule: (c) => count(1, c.hours.filter((h) => h >= 4 && h < 8).length) },
  { id: "nacht", name: "Nachteule", text: "Eine Routine nach 22 Uhr.", icon: "moon", tone: "violet",
    rule: (c) => count(1, c.hours.filter((h) => h >= 22 || h < 4).length) },
];

export function evaluate(sessions, person, partner) {
  const c = context(sessions, person, partner);
  return BADGES.map(({ rule, ...badge }) => {
    const { need, value } = rule(c);
    return { ...badge, need, have: Math.min(value, need), done: value >= need };
  });
}
