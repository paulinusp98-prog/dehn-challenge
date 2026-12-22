// Vorschau, geführte Routine mit Timer und Abschluss.
import * as audio from "../audio.js";
import { evaluate } from "../data/badges.js";
import { buildPhases, counts, minutesOf, routineList, ROUTINES } from "../data/routines.js";
import { figure } from "../figures.js";
import { addSession, me, partner, prefs, round, sessions } from "../state.js";
import { confetti } from "../ui/confetti.js";
import { countUp } from "../ui/count-up.js";
import { esc, SAFETY_TEXT } from "../ui/dom.js";
import { icon, medal } from "../ui/icons.js";
import { ask, openSheet } from "../ui/sheet.js";
import { toast } from "../ui/toast.js";
import * as W from "../week.js";

const fast = new URLSearchParams(location.search).has("fast");
let pending = null; // gewählte Routine zwischen „Los geht’s“ und dem Start des Players

export function openPreview(key) {
  const routine = ROUTINES[key];
  const opts = prefs();
  const nr = round();
  const list = routineList(key, nr);
  const gear = equipment(list);
  const firstTime = !localStorage.getItem("dc.safety");
  const sheet = openSheet(`
    <h2>${routine.title}</h2>
    <p class="muted">${list.length} Übungen · etwa ${minutesOf(key, opts, nr)} Minuten${fast ? " (Testmodus)" : ""}</p>
    <p class="muted small">Einheit ${"ABC"[nr % 3]} · ${nr ? `Deine ${nr + 1}. Routine: neue Auswahl, andere Übungen als beim letzten Mal.` : "Nach jeder Routine wechseln die Übungen."}${gear ? `<br>Leg bereit: ${gear}.` : ""}</p>
    <ol class="strip">${list.map((e) => `
      <li><div class="stage">${figure(e.id)}</div><strong>${esc(e.name)}</strong>
        <small>${e.seconds + opts.extra} s${e.sided ? " je Seite" : ""}</small></li>`).join("")}
    </ol>
    <details class="card fold" ${firstTime ? "open" : ""}>
      <summary>Bevor du loslegst ${icon("down")}</summary>
      <p class="muted small">${esc(SAFETY_TEXT)}</p>
      <p class="muted small">Du hörst nichts? Stummschalter am iPhone ausschalten und lauter stellen.</p>
    </details>
    <div class="start-bar"><button class="btn primary big" data-go>${icon("play")}Los geht’s</button></div>`,
  { label: routine.title });
  sheet.el.querySelector("[data-go]").onclick = () => {
    localStorage.setItem("dc.safety", "1");
    // Ton und Sprache müssen direkt aus diesem Tippen heraus freigeschaltet werden.
    audio.configure(prefs());
    audio.unlock();
    audio.speak(`Als Nächstes: ${list[0].name}`);
    pending = list;
    sheet.close(null, { instant: true });
    location.hash = "#/routine";
  };
}

const GEAR = [["Stuhl oder Sofa", /Stuhl|Sofa/], ["Handtuch", /Handtuch/], ["Tisch oder Arbeitsplatte", /Tisch|Arbeitsplatte/], ["Wand oder Türrahmen", /Wand|Tür/], ["Kissen", /Kissen/], ["Treppenstufe", /Stufe/]];
function equipment(list) {
  // nur Position und Anleitung, nicht die leichtere Variante
  const text = list.map((e) => `${e.position} ${e.steps.join(" ")}`).join(" ");
  return GEAR.filter(([, pattern]) => pattern.test(text)).map(([name]) => name).join(", ");
}

export const takePending = () => {
  const list = pending;
  pending = null;
  return list;
};

// Zeigt die Routine in `root` und gibt eine Aufräumfunktion zurück.
export function startPlayer(root, list) {
  const opts = prefs();
  const phases = buildPhases(list, fast ? 0.1 : 1, opts);
  const done = phases.map(() => 0); // gehaltene Sekunden je Phase
  let index = 0, remaining = 0, endAt = 0, paused = false, timer = null, lock = null;
  let lastTick = 0, saidTen = false, active = true, recorded = false;
  const doneTotal = () => Math.round(done.reduce((a, b) => a + b, 0));

  async function keepAwake() {
    try {
      const l = await navigator.wakeLock?.request("screen");
      if (active) lock = l; else l?.release();
    } catch { /* nicht verfügbar: Bildschirm darf ausgehen */ }
  }

  function stop() {
    active = false;
    clearInterval(timer);
    lock?.release().catch(() => {});
    lock = null;
    document.removeEventListener("visibilitychange", onVisibility);
  }

  function leave() {
    stop();
    audio.hush();
  }

  function onVisibility() {
    if (document.visibilityState === "hidden") setPaused(true);
    else keepAwake();
  }

  function measure() {
    if (!paused) remaining = Math.max(0, (endAt - performance.now()) / 1000);
    const p = phases[index];
    if (p?.type === "hold") done[index] = Math.max(done[index], p.seconds - remaining);
  }

  function setPaused(value) {
    if (!active || paused === value) return;
    measure();
    paused = value;
    if (paused) audio.hush();
    else {
      endAt = performance.now() + remaining * 1000;
      audio.unlock();
    }
    const view = root.querySelector(".player");
    view?.classList.toggle("paused", paused);
    const btn = root.querySelector("#pause");
    if (btn) {
      btn.innerHTML = icon(paused ? "play" : "pause");
      btn.setAttribute("aria-label", paused ? "Weiter" : "Pause");
    }
  }

  function announce(p, ex) {
    if (p.type === "switch") audio.speak("Seite wechseln");
    else if (p.type === "prep") audio.speak(`Als Nächstes: ${ex.name}`);
  }

  function enter(i) {
    index = i;
    if (index >= phases.length) return finish();
    const p = phases[index];
    remaining = p.seconds;
    endAt = performance.now() + remaining * 1000;
    lastTick = 0;
    saidTen = false;
    render();
    tick();
  }

  function tick() {
    if (!active) return;
    measure();
    const p = phases[index];
    const whole = Math.max(1, Math.ceil(remaining));
    const part = remaining / p.seconds;
    const count = root.querySelector("#count");
    if (count && count.textContent !== String(whole)) count.textContent = whole;
    count?.classList.toggle("last", whole <= 3 && p.seconds > 3 && !paused);
    root.querySelector("#ring")?.setAttribute("stroke-dashoffset", 75 * (1 - part));
    const bar = root.querySelector("#bar");
    if (bar) {
      // Ein Segment je Übung: Anteil aller ihrer Phasen
      const own = phases.map((q, j) => [q, j]).filter(([q]) => q.ex === p.ex);
      const total = own.reduce((a, [q]) => a + q.seconds, 0);
      const passed = own.filter(([, j]) => j < index).reduce((a, [q]) => a + q.seconds, 0) + p.seconds - remaining;
      bar.style.width = `${(passed / total) * 100}%`;
    }
    const breath = root.querySelector("#breath");
    if (breath) breath.textContent = (p.seconds - remaining) % 10 < 4 ? "Einatmen …" : "Ausatmen …";
    if (paused) return;
    if (p.type === "hold" && !saidTen && p.seconds >= 20 && whole === 10) {
      saidTen = true;
      audio.speak("Noch zehn Sekunden");
    }
    if (whole <= 3 && whole !== lastTick && p.seconds > 3 && remaining > 0) {
      lastTick = whole;
      audio.sounds.tick();
    }
    if (remaining <= 0) {
      if (p.type === "hold") audio.sounds.end();
      else audio.sounds.start();
      enter(index + 1);
    }
  }

  const firstOfExercise = (ex) => phases.findIndex((p) => p.ex === ex);
  const goTo = (i) => {
    paused = false;
    enter(i);
    if (active) announce(phases[index], list[phases[index].ex]);
  };

  function skip() {
    measure();
    const next = firstOfExercise(phases[index].ex + 1);
    if (next < 0) enter(phases.length);
    else goTo(next);
  }

  function back() {
    measure();
    const { ex, type } = phases[index];
    // In der Vorbereitung zur vorigen Übung, sonst diese Übung neu beginnen.
    goTo(firstOfExercise(type === "prep" ? Math.max(0, ex - 1) : ex));
  }

  async function abort() {
    measure();
    const wasPaused = paused;
    setPaused(true);
    const answer = await ask("Routine beenden?", "Trotzdem als gedehnt eintragen?", [
      { label: "Ja, eintragen", value: "save", kind: "primary" },
      { label: "Nein, nur beenden", value: "quit", kind: "danger" },
      { label: "Weitermachen", value: "resume", kind: "ghost" },
    ]);
    if (!active) return;
    if (answer === "save") { save(); leave(); toast("Eingetragen."); location.hash = "#/"; }
    else if (answer === "quit") { leave(); location.hash = "#/"; }
    else setPaused(wasPaused);
  }

  function save() {
    if (recorded) return;
    recorded = true;
    addSession(W.toISO(), "routine", doneTotal());
  }

  const segments = (ex) => `<div class="segments" aria-hidden="true">${list.map((_, i) =>
    `<i>${i < ex ? '<b style="width:100%"></b>' : i === ex ? '<b id="bar"></b>' : ""}</i>`).join("")}</div>`;

  // Ring als 270°-Bogen, unten offen für die Zahl.
  const gauge = (ex, p) => `
    <div class="gauge">
      <svg class="gauge-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="track" cx="50" cy="50" r="47" pathLength="100" stroke-dasharray="75 100" transform="rotate(135 50 50)"/>
        <circle class="arc" id="ring" cx="50" cy="50" r="47" pathLength="100" stroke-dasharray="75 100" transform="rotate(135 50 50)"/>
      </svg>
      <div class="gauge-fig"><div class="breathe">${figure(ex.id, { mirror: p.side === "Rechts" })}</div></div>
      <div class="count num" id="count" role="timer">${p.seconds}</div>
    </div>`;

  function render() {
    const p = phases[index];
    const ex = list[p.ex];
    const wasOpen = root.querySelector(".player")?.dataset.ex === ex.id && root.querySelector("details")?.open;
    const head = `
      ${segments(p.ex)}
      <header class="player-head">
        <span class="eyebrow">Übung ${p.ex + 1} von ${list.length}</span>
        <button class="icon-btn" id="abort" aria-label="Routine beenden">${icon("close")}</button>
      </header>`;
    const pill = p.side ? `<span class="side-pill">${p.side}</span>` : "";
    const body = p.type === "hold" ? `
      <div class="phase-row">${pill}<span class="paused-label">Pausiert</span></div>
      ${gauge(ex, p)}
      <h1>${esc(ex.name)}</h1>
      <p class="target">${esc(ex.target)}</p>
      <p class="feel"><strong>${ex.slot === "aufwaermen" ? "Ziel:" : "Hier zieht es:"}</strong> ${esc(ex.feel)}</p>
      ${opts.breath ? `<p class="breath" id="breath" aria-hidden="true">Einatmen …</p>` : ""}
      <ul class="points">${ex.steps.slice(0, 2).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <details ${wasOpen ? "open" : ""}>
        <summary>Mehr zur Übung ${icon("down")}</summary>
        ${ex.steps.length > 2 ? `<ul class="points">${ex.steps.slice(2).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
        <div class="block"><span class="eyebrow">Häufige Fehler</span><ul class="points plain">${ex.mistakes.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
        <div class="block"><span class="eyebrow">Leichter</span><p>${esc(ex.easier)}</p></div>
        <div class="block"><span class="eyebrow">Mehr Zug</span><p>${esc(ex.harder)}</p></div>
        <div class="block"><a class="btn wide" href="${ex.videoUrl}" target="_blank" rel="noopener" id="video">${icon("video")}Video ansehen</a></div>
      </details>` : `
      <span class="eyebrow">${p.type === "switch" ? "Seite wechseln" : "Als Nächstes"}</span>
      <div class="phase-row">${pill}<span class="paused-label">Pausiert</span></div>
      <h1>${esc(ex.name)}</h1>
      <p class="target">${esc(ex.target)}</p>
      ${gauge(ex, p)}
      <p class="hint">${esc(ex.steps[0])}</p>`;

    root.innerHTML = `
      <section class="player ${paused ? "paused" : ""}" data-ex="${ex.id}">
        ${head}
        <div class="player-scroll ${p.type === "hold" ? "" : "prep"} enter">${body}</div>
        <nav class="controls" aria-label="Steuerung">
          <button class="icon-btn" id="back" aria-label="Zurück">${icon("prev")}</button>
          <button class="icon-btn main" id="pause" aria-label="${paused ? "Weiter" : "Pause"}">${icon(paused ? "play" : "pause")}</button>
          <button class="icon-btn" id="skip" aria-label="Überspringen">${icon("next")}</button>
        </nav>
      </section>`;
    root.querySelector("#abort").onclick = abort;
    root.querySelector("#back").onclick = back;
    root.querySelector("#skip").onclick = skip;
    root.querySelector("#pause").onclick = () => setPaused(!paused);
    const video = root.querySelector("#video");
    if (video) video.onclick = () => setPaused(true);
  }

  function finish() {
    const good = counts(doneTotal(), phases);
    const before = new Set(evaluate(sessions(), me(), partner()).filter((b) => b.done).map((b) => b.id));
    stop();
    if (good) save();
    audio.sounds.finish();
    audio.speak(good ? "Geschafft" : "Fertig");
    summary(good, before);
  }

  function summary(good, before) {
    const day = W.toISO();
    const all = sessions();
    const days = W.daysInWeek(all, me(), day).size;
    const streak = W.streak(all, me(), day);
    const fresh = good || recorded ? evaluate(all, me(), partner()).filter((b) => b.done && !before.has(b.id)) : [];
    const minutes = Math.max(doneTotal() ? 1 : 0, Math.round(doneTotal() / 60));
    const exercisesDone = new Set(phases.filter((p, i) => p.type === "hold" && done[i] >= p.seconds / 2).map((p) => p.ex)).size;
    const tile = (label, value, unit = "") => `
      <div class="card tile"><span class="eyebrow">${label}</span>
        <div class="val num"><span data-count="${value}">${value}</span><small>${unit}</small></div></div>`;
    root.innerHTML = `
      <section class="finish enter">
        <svg class="check ${good ? "" : "soft"}" viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="62"/><path d="M44 72l18 18 36-38"/></svg>
        <div>
          <h1>${good ? "Geschafft!" : "Fertig"}</h1>
          <p class="muted">${good ? "Stark. Die Einheit ist für heute eingetragen."
            : "Du hast weniger als die Hälfte der Zeit gedehnt, deshalb ist noch nichts eingetragen."}</p>
        </div>
        <div class="tiles">
          ${tile("Gedehnt", minutes, "Min")}
          ${tile("Übungen", exercisesDone, `von ${list.length}`)}
          ${tile("Diese Woche", days, `von ${W.GOAL}`)}
          ${tile("Serie", streak, streak === 1 ? "Woche" : "Wochen")}
        </div>
        ${fresh.length ? `<div><span class="eyebrow">Neu freigeschaltet</span>
          <div class="new-badges" style="margin-top:12px">${fresh.map((b) =>
            `<div class="badge">${medal(b)}<strong>${b.name}</strong></div>`).join("")}</div></div>` : ""}
        <div class="stack">
          ${good || recorded ? "" : `<button class="btn" id="anyway">Trotzdem eintragen</button>`}
          <a class="btn primary big" href="#/">Fertig</a>
        </div>
      </section>`;
    scrollTo(0, 0);
    countUp(root);
    if (good) confetti();
    const anyway = root.querySelector("#anyway");
    if (anyway) anyway.onclick = () => { save(); summary(false, before); toast("Eingetragen."); };
  }

  keepAwake();
  document.addEventListener("visibilitychange", onVisibility);
  timer = setInterval(tick, 100);
  enter(0);
  return leave;
}
