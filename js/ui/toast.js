import { esc } from "./dom.js";
import { icon } from "./icons.js";

export function toast(text, symbol = "check") {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast glass";
  t.setAttribute("role", "status");
  t.innerHTML = `${icon(symbol)}<span>${esc(text)}</span>`;
  // In einem offenen Sheet liegt nur dessen Inhalt obenauf.
  (document.querySelector("dialog.sheet:not(.closing)") ?? document.body).append(t);
  setTimeout(() => t.remove(), 2800);
}
