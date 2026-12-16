// Tiny WebAudio chimes, generated in the browser — no audio files and
// no network. Everything is guarded: if audio is unavailable the game
// simply plays silent. M mutes the chimes; the choice is stored by
// the boot code, this module only holds the switch.
let audio = null;
let muted = false;

export function setMuted(value) {
  muted = value === true;
}

export function isMuted() {
  return muted;
}

function ensureAudio() {
  if (audio) return audio;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audio = new Ctor();
  } catch {
    return null;
  }
  return audio;
}

function tone(freq, startAt, length, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startAt + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + startAt);
    osc.stop(ctx.currentTime + startAt + length + 0.05);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

/** A short phrase of tones, played in order: [frequency, delay, length, type, volume]. */
function phrase(notes) {
  for (const [freq, at, length, type, volume] of notes) tone(freq, at, length, type, volume);
}

export const sound = {
  /**
   * A find chimes two notes; the longer the streak, the higher it
   * sings — one semitone a find, up to five, so a hot streak sounds
   * like one. `streak` is 1 for a lone find.
   */
  found(streak = 1) {
    const lift = Math.min(Math.max(streak - 1, 0), 5);
    const base = 660 * Math.pow(2, lift / 12);
    phrase([[base, 0, 0.18], [base * 1.335, 0.09, 0.22]]);
  },
  wrong() {
    tone(180, 0, 0.18, 'triangle', 0.08);
  },
  hint() {
    phrase([[520, 0, 0.14], [620, 0.08, 0.14]]);
  },
  level(sceneIndex = 0) {
    // Each scene answers in its own key: the market in C, the garden
    // in D, the harbour in E, the library in F, the canal in G.
    const bases = [523, 587, 659, 698, 784];
    const base = bases[sceneIndex % bases.length];
    phrase([[base, 0, 0.16], [base * 1.25, 0.12, 0.16], [base * 1.5, 0.24, 0.3]]);
  },
  win() {
    phrase([[523, 0, 0.18], [659, 0.14, 0.18], [784, 0.28, 0.18], [1047, 0.42, 0.4]]);
  },
  pause() {
    tone(330, 0, 0.14, 'sine', 0.09);
  },
  resume() {
    phrase([[392, 0, 0.1], [523, 0.08, 0.14]]);
  },
  /** A soft tick for a button press — quieter than any game sound. */
  click() {
    tone(520, 0, 0.06, 'sine', 0.05);
  },
};
