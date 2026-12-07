// Synthesized sound: every effect is a few oscillators and noise bursts
// shaped in code — no audio files, nothing to load. Sounds are short and
// answer the click that caused them (a pickup chirps, a key turns, a match
// strikes), which is the game's main sense of touch.
//
// Browsers only allow audio after a gesture, so the context is created
// lazily on the first pointer press; in screenshot mode nothing plays.

let context = null;
let muted = false;

/** Call from a pointer handler: creates (or resumes) the shared AudioContext. */
export function unlockAudio() {
  try {
    if (context === null) {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (AC) context = new AC();
    }
    if (context?.state === 'suspended') void context.resume();
  } catch {
    context = null;
  }
}

export function setMuted(value) {
  muted = value;
}

/** One soft tone with an exponential decay, the atom every effect is built from. */
function tone(freq, seconds, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (context === null || muted) return;
  const t0 = context.currentTime + when;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(amp).connect(context.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

/** A breath of filtered noise, for the match strike and the oil pour. */
function noise(seconds, gain = 0.08, when = 0, freq = 1200) {
  if (context === null || muted) return;
  const t0 = context.currentTime + when;
  const length = Math.max(1, Math.floor(context.sampleRate * seconds));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const src = context.createBufferSource();
  src.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = context.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(filter).connect(amp).connect(context.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.06); },
  step() { tone(180, 0.05, 'sine', 0.03); },
  pickup() { tone(520, 0.09, 'triangle', 0.1); tone(780, 0.12, 'triangle', 0.1, 0.07); },
  give() { tone(440, 0.1, 'triangle', 0.09); tone(560, 0.14, 'triangle', 0.09, 0.08); },
  unlock() { tone(300, 0.07, 'square', 0.05); tone(210, 0.1, 'square', 0.05, 0.08); tone(520, 0.12, 'triangle', 0.08, 0.16); },
  denied() { tone(160, 0.14, 'sawtooth', 0.05); },
  pour() { noise(0.7, 0.1, 0, 700); tone(240, 0.6, 'sine', 0.04, 0, 130); },
  strike() { noise(0.18, 0.14, 0, 2600); tone(90, 0.2, 'sine', 0.06, 0.02); },
  purr() { tone(58, 0.5, 'sine', 0.07); tone(62, 0.5, 'sine', 0.06, 0.25); },
  hoot() { tone(340, 0.16, 'sine', 0.07, 0, 290); tone(340, 0.22, 'sine', 0.07, 0.22, 280); },
  chime() { tone(880, 0.4, 'sine', 0.08); tone(1174, 0.5, 'sine', 0.07, 0.1); tone(1568, 0.7, 'sine', 0.06, 0.2); },
  horn() { tone(196, 0.8, 'sawtooth', 0.05); tone(147, 0.9, 'sawtooth', 0.045, 0.05); },
};
