export const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const SAFETY_TEXT =
  "Dehnen soll ziehen, nicht wehtun. Geh nur so weit, dass du ruhig weiteratmen kannst, und wippe nicht. " +
  "Bei Schmerzen, frischen Verletzungen, nach Operationen oder in der Schwangerschaft vorher ärztlich oder " +
  "physiotherapeutisch abklären. Diese App ersetzt keine Beratung.";
