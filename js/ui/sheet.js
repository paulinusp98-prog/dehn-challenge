// Bottom-Sheet auf Basis von <dialog> (Fokus und Escape übernimmt der Browser).
import { esc } from "./dom.js";
import { icon } from "./icons.js";

export function openSheet(content, { label = "Dialog" } = {}) {
  const d = document.createElement("dialog");
  d.className = "sheet";
  d.setAttribute("aria-label", label);
  d.innerHTML = `
    <div class="sheet-panel glass" tabindex="-1" autofocus>
      <div class="sheet-grab"></div>
      <button class="icon-btn sheet-close" aria-label="Schließen">${icon("close")}</button>
      <div class="sheet-body">${content}</div>
    </div>`;
  let resolve;
  const done = new Promise((r) => { resolve = r; });
  let closed = false;
  const close = (value = null, { instant = false } = {}) => {
    if (closed) return;
    closed = true;
    const remove = () => {
      d.close();
      d.remove();
      resolve(value);
      dispatchEvent(new Event("dc:changed"));
    };
    if (instant) return remove();
    d.classList.add("closing");
    setTimeout(remove, 230);
  };
  d.closeSheet = close;
  d.addEventListener("click", (e) => { if (e.target === d) close(); });
  d.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  d.querySelector(".sheet-close").onclick = () => close();
  document.body.append(d);
  d.showModal();
  return { el: d, close, done };
}

export const closeSheets = () =>
  document.querySelectorAll("dialog.sheet").forEach((d) => d.closeSheet(null, { instant: true }));

// Rückfrage. Liefert den Wert des gedrückten Knopfs, bei Abbruch null.
export function ask(title, text, buttons) {
  const sheet = openSheet(`
    <h2>${esc(title)}</h2>${text ? `<p class="muted">${esc(text)}</p>` : ""}
    <div class="stack" style="margin-top:22px">${buttons.map((b, i) =>
      `<button class="btn ${b.kind || ""}" data-i="${i}">${esc(b.label)}</button>`).join("")}</div>`, { label: title });
  sheet.el.querySelectorAll("[data-i]").forEach((b) => { b.onclick = () => sheet.close(buttons[b.dataset.i].value); });
  return sheet.done;
}
