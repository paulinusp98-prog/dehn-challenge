// Name, Einladung, Einstellungen, Sicherheit.
import * as audio from "../audio.js";
import { changed, me, prefs, refresh, set, setPref, standalone, syncState, VERSION } from "../state.js";
import { esc, SAFETY_TEXT } from "../ui/dom.js";
import { icon } from "../ui/icons.js";
import { bindPaste, bindShare, installSheet, pasteForm, shareCard } from "../ui/invite.js";
import { ask } from "../ui/sheet.js";
import { toast } from "../ui/toast.js";

const toggle = (key, label, hint, on) => `
  <label class="setting"><span>${label}<small>${hint}</small></span>
    <input type="checkbox" class="switch" data-toggle="${key}" ${on ? "checked" : ""}></label>`;

const choice = (key, label, options, current) => `
  <div class="setting-col"><span>${label}</span>
    <div class="segmented">${options.map(([value, text]) =>
      `<button type="button" data-choice="${key}" data-value="${value}" aria-pressed="${current === value}">${text}</button>`).join("")}
    </div></div>`;

export function profile(root) {
  const p = prefs();
  const sync = syncState();
  root.innerHTML = `
    <header class="view-head"><span class="eyebrow">Profil</span><h1>${esc(me())}</h1>
      <p class="status ${sync.kind}" id="sync"><i></i>${sync.text}</p></header>
    <div class="profile">
      <section class="card">
        <form class="field" id="name">
          <label class="eyebrow" for="n">Dein Name</label>
          <input id="n" type="text" maxlength="40" required autocomplete="given-name" value="${esc(me())}">
          <button class="btn wide">Speichern</button>
        </form>
      </section>

      <section class="section">
        <span class="eyebrow">Zu zweit</span>
        ${shareCard()}
        <details class="card fold"><summary>Challenge wechseln ${icon("down")}</summary>
          <p class="muted small">Nur nötig, wenn du einen anderen Einladungslink bekommen hast.</p>
          ${pasteForm("Wechseln")}<div style="height:10px"></div>
        </details>
      </section>

      <section class="section">
        <span class="eyebrow">Routine</span>
        <div class="card" style="padding-top:4px;padding-bottom:10px">
          ${toggle("voice", "Sprachansage", "Sagt die nächste Übung an", p.voice)}
          ${toggle("sound", "Töne", "Sanfte Signale beim Wechsel", p.sound)}
          ${toggle("breath", "Atem-Hinweis", "Einatmen und Ausatmen anzeigen", p.breath)}
          ${choice("extra", "Haltezeit", [[0, "Standard"], [15, "Länger (+15 s)"]], p.extra)}
          ${choice("prep", "Vorbereitungszeit", [[5, "5 s"], [10, "10 s"], [15, "15 s"]], p.prep)}
        </div>
      </section>

      <section class="section">
        <span class="eyebrow">Gut zu wissen</span>
        <details class="card fold"><summary>Sicher dehnen ${icon("down")}</summary><p class="muted small">${esc(SAFETY_TEXT)}</p></details>
        ${standalone() ? "" : `<button class="btn wide" id="install" style="margin-top:12px">${icon("addhome")}Zum Home-Bildschirm</button>`}
        <p class="about">Dehn-Challenge · Version ${VERSION}<br>Zu zweit, dreimal pro Woche.</p>
      </section>
    </div>`;

  bindShare(root);
  bindPaste(root, () => { toast("Verbunden."); location.hash = "#/"; refresh(); });
  root.querySelector("#name").onsubmit = async (e) => {
    e.preventDefault();
    const name = root.querySelector("#n").value.trim();
    if (!name || name === me()) return;
    const ok = await ask("Namen ändern?", "Bisherige Einträge bleiben unter dem alten Namen stehen und zählen nicht mehr für dich.", [
      { label: "Ändern", value: true, kind: "primary" }, { label: "Abbrechen", value: false, kind: "ghost" },
    ]);
    if (!ok) { root.querySelector("#n").value = me(); return; }
    set("name", name);
    profile(root);
    changed();
    toast("Gespeichert.");
  };
  root.querySelectorAll("[data-toggle]").forEach((input) => {
    input.onchange = () => {
      setPref(input.dataset.toggle, input.checked);
      audio.configure(prefs());
      // Kurze Hörprobe, direkt aus dem Tippen heraus
      if (input.checked && input.dataset.toggle === "voice") audio.speak("Sprachansage ist an.");
      if (input.checked && input.dataset.toggle === "sound") { audio.unlock(); audio.sounds.end(); }
    };
  });
  root.querySelectorAll("[data-choice]").forEach((b) => {
    b.onclick = () => {
      setPref(b.dataset.choice, Number(b.dataset.value));
      b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    };
  });
  const install = root.querySelector("#install");
  if (install) install.onclick = () => installSheet();
}
