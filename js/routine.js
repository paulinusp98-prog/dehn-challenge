import { exercises } from "./exercises.js";
import { figure } from "./figures.js";
import { ask, esc, SAFETY_TEXT } from "./ui.js";

export const PREP = 10;
export const SWITCH = 5;

// Ablauf als flache Liste: Vorbereitung, Halten (ggf. links, Wechsel, rechts).
export function buildPhases(list = exercises, factor = 1) {
  const s = (sec) => Math.max(1, Math.round(sec * factor));
  const phases = [];
  list.forEach((ex, i) => {
    phases.push({ type: "prep", ex: i, side: ex.sided ? "Links" : "", seconds: s(PREP) });
    if (!ex.sided) return phases.push({ type: "hold", ex: i, side: "", seconds: s(ex.seconds) });
    phases.push({ type: "hold", ex: i, side: "Links", seconds: s(ex.seconds) });
    phases.push({ type: "switch", ex: i, side: "Rechts", seconds: s(SWITCH) });
    phases.push({ type: "hold", ex: i, side: "Rechts", seconds: s(ex.seconds) });
  });
  return phases;
}

export const holdTotal = (phases) =>
  phases.reduce((sum, p) => sum + (p.type === "hold" ? p.seconds : 0), 0);

// Zählt, sobald mindestens die Hälfte der Haltezeit gemacht wurde.
export const counts = (doneSeconds, phases) => doneSeconds >= holdTotal(phases) / 2;

let audio = null;
function initAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio ??= new Ctx();
  audio.resume?.();
}
function beep(freq, length = 0.12, delay = 0) {
  if (!audio) return;
  const t = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length);
}

const minutes = (sec) => Math.round(sec / 60);
const R = 54;
const CIRC = 2 * Math.PI * R;

// Zeigt die Routine in `root`. `record(durationSeconds)` trägt die Einheit ein.
// Gibt eine Aufräumfunktion zurück.
export function startRoutine(root, { record, fast = false }) {
  const phases = buildPhases(exercises, fast ? 0.1 : 1);
  const done = phases.map(() => 0); // gehaltene Sekunden je Phase
  let index = 0;
  let remaining = 0;
  let endAt = 0;
  let paused = false;
  let timer = null;
  let lock = null;
  let lastBeep = 0;
  let active = false;
  let recorded = false;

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

  function onVisibility() {
    if (document.visibilityState === "hidden") setPaused(true);
    else keepAwake();
  }

  function measure() {
    if (!paused) remaining = Math.max(0, (endAt - performance.now()) / 1000);
    const p = phases[index];
    if (p.type === "hold") done[index] = Math.max(done[index], p.seconds - remaining);
  }

  function setPaused(value) {
    if (!active || paused === value) return;
    measure();
    paused = value;
    if (!paused) {
      endAt = performance.now() + remaining * 1000;
      initAudio();
    }
    const btn = root.querySelector("#pause");
    if (btn) btn.textContent = paused ? "Weiter" : "Pause";
    root.querySelector(".run")?.classList.toggle("paused", paused);
  }

  function enter(i) {
    index = i;
    if (index >= phases.length) return finish();
    const p = phases[index];
    remaining = p.seconds;
    endAt = performance.now() + remaining * 1000;
    lastBeep = 0;
    render();
    tick();
  }

  function tick() {
    if (!active) return;
    measure();
    const p = phases[index];
    const whole = Math.ceil(remaining);
    const num = root.querySelector("#count");
    if (num) num.textContent = whole;
    root.querySelector("#ring")?.setAttribute("stroke-dashoffset", CIRC * (1 - remaining / p.seconds));
    if (paused) return;
    if (whole <= 3 && whole >= 1 && whole !== lastBeep && p.seconds > 3) {
      lastBeep = whole;
      beep(660);
    }
    if (remaining <= 0) {
      // Start des Haltens hell, Ende/Wechsel als Doppelton
      if (p.type === "hold") { beep(520, 0.18); beep(780, 0.25, 0.2); }
      else beep(990, 0.35);
      enter(index + 1);
    }
  }

  const firstOfExercise = (ex) => phases.findIndex((p) => p.ex === ex);

  function skip() {
    measure();
    const next = firstOfExercise(phases[index].ex + 1);
    enter(next < 0 ? phases.length : next);
  }

  function back() {
    measure();
    const { ex, type } = phases[index];
    // In der Vorbereitung zur vorigen Übung, sonst diese Übung neu beginnen.
    enter(firstOfExercise(type === "prep" ? Math.max(0, ex - 1) : ex));
  }

  async function abort() {
    measure();
    const wasPaused = paused;
    setPaused(true);
    const answer = await ask("Routine beenden?", "Trotzdem als gedehnt eintragen?", [
      { label: "Ja, eintragen", value: "save", kind: "primary" },
      { label: "Nein, nur beenden", value: "quit" },
      { label: "Weitermachen", value: "resume" },
    ]);
    if (!active) return;
    if (answer === "save") { save(); stop(); location.hash = "#/"; }
    else if (answer === "quit") { stop(); location.hash = "#/"; }
    else setPaused(wasPaused);
  }

  function save() {
    if (recorded) return;
    recorded = true;
    record(doneTotal());
  }

  function render() {
    const p = phases[index];
    const ex = exercises[p.ex];
    const label = p.type === "prep" ? "Als Nächstes" : p.type === "switch" ? "Seite wechseln" : "Halten";
    root.innerHTML = `
      <section class="run ${p.type}${paused ? " paused" : ""}">
        <header class="run-head">
          <button class="link" id="abort">Beenden</button>
          <span>Übung ${p.ex + 1} von ${exercises.length}</span>
        </header>
        <div class="progress"><i style="width:${(index / phases.length) * 100}%"></i></div>
        <p class="phase">${label}${p.side ? ` <strong class="side">${p.side}</strong>` : ""}</p>
        <h1>${esc(ex.name)}</h1>
        <p class="muted">${esc(ex.target)}</p>
        <div class="stage">${figure(ex.id)}</div>
        <div class="timer" role="timer">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="${R}" class="track"/>
            <circle cx="60" cy="60" r="${R}" class="ring" id="ring" stroke-dasharray="${CIRC}"
              transform="rotate(-90 60 60)"/>
          </svg>
          <span id="count">${p.seconds}</span>
        </div>
        <ul class="steps">${ex.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <p><a href="${ex.videoUrl}" target="_blank" rel="noopener" id="video">Video ansehen ↗</a></p>
        <nav class="controls">
          <button class="btn" id="back">Zurück</button>
          <button class="btn primary" id="pause">${paused ? "Weiter" : "Pause"}</button>
          <button class="btn" id="skip">Überspringen</button>
        </nav>
      </section>`;
    root.querySelector("#abort").onclick = abort;
    root.querySelector("#back").onclick = back;
    root.querySelector("#skip").onclick = skip;
    root.querySelector("#pause").onclick = () => setPaused(!paused);
    root.querySelector("#video").onclick = () => setPaused(true);
  }

  function finish() {
    const good = counts(doneTotal(), phases);
    stop();
    if (good) save();
    beep(523, 0.2); beep(659, 0.2, 0.2); beep(784, 0.4, 0.4);
    root.innerHTML = `
      <section class="finish">
        <h1>${good ? "Geschafft!" : "Fertig"}</h1>
        <p>${good
          ? "Stark. Die Einheit ist für heute eingetragen."
          : "Du hast weniger als die Hälfte der Zeit gedehnt, deshalb ist noch nichts eingetragen."}</p>
        <div class="stack">
          ${good ? "" : `<button class="btn" id="anyway">Trotzdem eintragen</button>`}
          <a class="btn primary" href="#/">Zur Übersicht</a>
        </div>
      </section>`;
    scrollTo(0, 0);
    const anyway = root.querySelector("#anyway");
    if (anyway) anyway.onclick = () => { save(); location.hash = "#/"; };
  }

  // Übersicht vor dem Start
  const total = phases.reduce((a, p) => a + p.seconds, 0);
  root.innerHTML = `
    <header class="top"><a class="link" href="#/">‹ Zurück</a></header>
    <h1>Deine Routine</h1>
    <p class="muted">${exercises.length} Übungen · etwa ${minutes(total)} Minuten${fast ? " (Testmodus)" : ""}</p>
    <p class="card note">${esc(SAFETY_TEXT)}</p>
    <ol class="overview">${exercises.map((e) => `
      <li><span class="thumb">${figure(e.id)}</span>
        <span><strong>${esc(e.name)}</strong><br>
        <span class="muted">${e.sided ? `${e.seconds} s je Seite` : `${e.seconds} s`} · ${esc(e.position)}</span></span></li>`).join("")}
    </ol>
    <p class="muted small">Du hörst keine Töne? Stummschalter ausschalten und Lautstärke hochdrehen.</p>
    <div class="sticky"><button class="btn primary big" id="go">Los geht’s</button></div>`;
  root.querySelector("#go").onclick = () => {
    active = true;
    initAudio();
    keepAwake();
    document.addEventListener("visibilitychange", onVisibility);
    timer = setInterval(tick, 200);
    scrollTo(0, 0);
    enter(0);
  };

  return stop;
}
