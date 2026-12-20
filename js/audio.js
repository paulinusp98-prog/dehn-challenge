// Weiche Sinustöne und deutsche Sprachansage. Beides muss einmal aus einem
// Tippen heraus gestartet werden (unlock), sonst bleibt iOS stumm.
let ctx = null;
let voice = null;
const settings = { voice: true, sound: true };

export function configure(prefs) {
  settings.voice = prefs.voice;
  settings.sound = prefs.sound;
  if (!prefs.voice) hush();
}

const synth = () => globalThis.speechSynthesis;

function pickVoice() {
  const all = synth()?.getVoices() ?? [];
  const german = all.filter((v) => v.lang.replace("_", "-").startsWith("de"));
  voice = german.find((v) => v.localService && /Anna|Petra|Markus|Viktor/.test(v.name))
    ?? german.find((v) => v.lang.replace("_", "-") === "de-DE") ?? german[0] ?? null;
}
synth()?.addEventListener?.("voiceschanged", pickVoice);

export function unlock() {
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctx) return;
  ctx ??= new Ctx();
  ctx.resume?.();
}

export function hush() {
  synth()?.cancel();
}

export function speak(text) {
  if (!settings.voice || !synth() || !globalThis.SpeechSynthesisUtterance) return;
  if (!voice) pickVoice();
  synth().cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE";
  if (voice) u.voice = voice;
  u.rate = 0.98;
  synth().speak(u);
}

// Ein Ton mit weichem Ein- und Ausklang plus leisem Oberton.
function tone(freq, { at = 0, length = 0.5, volume = 0.18 } = {}) {
  if (!ctx || !settings.sound) return;
  const t = ctx.currentTime + at;
  for (const [f, v] of [[freq, volume], [freq * 2, volume * 0.18]]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(v, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.05);
  }
}

export const sounds = {
  tick: () => tone(660, { length: 0.22, volume: 0.12 }),
  start: () => tone(880, { length: 0.8 }),
  end: () => { tone(587, { length: 0.6 }); tone(880, { at: 0.16, length: 0.9 }); },
  finish: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, { at: i * 0.14, length: 1.1, volume: 0.15 })),
};
