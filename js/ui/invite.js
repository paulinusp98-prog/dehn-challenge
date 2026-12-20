// Einladungslink: Karte mit Teilen/Kopieren, Eingabefeld, Home-Bildschirm-Anleitung.
import { inviteLink, join, parsePersonal, restore, UUID } from "../state.js";
import { esc } from "./dom.js";
import { icon } from "./icons.js";
import { openSheet } from "./sheet.js";
import { toast } from "./toast.js";

export async function copyLink() {
  try { await navigator.clipboard.writeText(inviteLink()); toast("Link kopiert."); }
  catch { toast("Bitte den Link gedrückt halten und kopieren.", "info"); }
}

export const shareCard = () => `
  <div class="card share-card">
    <h3>Einladungslink</h3>
    <p class="muted small">Schick ihn deiner Freundin. Wer den Link hat, kann mitmachen.</p>
    <p class="linkbox">${esc(inviteLink())}</p>
    <div class="stack">
      ${navigator.share ? `<button class="btn primary" data-share>${icon("share")}Link teilen</button>` : ""}
      <button class="btn ${navigator.share ? "" : "primary"}" data-copy>${icon("copy")}Kopieren</button>
    </div>
  </div>`;

export function bindShare(root) {
  root.querySelector("[data-copy]")?.addEventListener("click", copyLink);
  root.querySelector("[data-share]")?.addEventListener("click", () =>
    navigator.share({ title: "Dehn-Challenge", text: "Mach mit bei unserer Dehn-Challenge!", url: inviteLink() })
      .catch(() => {}));
}

export const pasteForm = (button = "Beitreten") => `
  <form class="field" data-paste>
    <input type="text" name="link" placeholder="Einladungslink einfügen" aria-label="Einladungslink"
      autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
    <button class="btn wide">${button}</button>
  </form>`;

export function bindPaste(root, onJoined) {
  const form = root.querySelector("[data-paste]");
  if (!form) return;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const id = form.link.value.match(UUID)?.[0]?.toLowerCase();
    if (!id) return toast("Das ist kein gültiger Einladungslink.", "info");
    if (!(await join(id))) return;
    const who = parsePersonal(form.link.value);
    if (who) restore(localStorage, who); // eigener persönlicher Link: gleich angemeldet
    form.reset();
    onJoined();
  };
}

export function installSheet() {
  openSheet(`
    <h2>Auf den Home-Bildschirm</h2>
    <p class="muted">So startet die Dehn-Challenge wie eine richtige App, im Vollbild und auch ohne Netz.</p>
    <ol class="install-steps">
      <li><span class="install-ico">${icon("share")}</span><span>In Safari auf <strong>Teilen</strong> tippen (manchmal erst auf <strong>⋯</strong>).</span></li>
      <li><span class="install-ico">${icon("addhome")}</span><span><strong>„Zum Home-Bildschirm“</strong> wählen und hinzufügen.</span></li>
      <li><span class="install-ico"><img src="icons/icon-180.png" alt=""></span><span>Die App über das neue Symbol <strong>Dehnen</strong> öffnen. Du bist sofort angemeldet.</span></li>
    </ol>
    <p class="muted small">Die Adresse dieser Seite ist jetzt dein persönlicher Link. Gib sie nicht weiter. Zum Einladen nimm „Link teilen“.</p>`,
  { label: "Auf den Home-Bildschirm" });
}

export const isIosSafari = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
