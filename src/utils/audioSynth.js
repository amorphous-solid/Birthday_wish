// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// CELESTIAL AMBIENT WEB AUDIO SYNTHESIZER
// Provides lush, dreamy ambient chords & celestial SFX
// Works in any browser without needing external audio files.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

let audioCtx = null;
let ambientGain = null;
let isAmbientPlaying = false;
let ambientTimer = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Dreamy pentatonic / celestial chord progressions (Hz frequencies)
const CHORDS = [
  // Fmaj9: F3, A3, C4, E4, G4
  [174.61, 220.0, 261.63, 329.63, 392.0],
  // Gsus4 / G6: G3, C4, D4, E4, B4
  [196.0, 261.63, 293.66, 329.63, 493.88],
  // Em7: E3, G3, B3, D4, G4
  [164.81, 196.0, 246.94, 293.66, 392.0],
  // Am9: A3, C4, E4, G4, B4
  [220.0, 261.63, 329.63, 392.0, 493.88],
];

let chordIndex = 0;

function playAmbientPad(ctx, masterGain) {
  if (!isAmbientPlaying) return;

  const chord = CHORDS[chordIndex % CHORDS.length];
  chordIndex++;

  const chordDuration = 5.5; // seconds per chord
  const now = ctx.currentTime;

  // Filter for warmth
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(650, now);
  filter.frequency.exponentialRampToValueAtTime(850, now + 2.5);
  filter.frequency.exponentialRampToValueAtTime(550, now + chordDuration);

  const chordGain = ctx.createGain();
  chordGain.gain.setValueAtTime(0, now);
  chordGain.gain.linearRampToValueAtTime(0.18, now + 1.8);
  chordGain.gain.linearRampToValueAtTime(0, now + chordDuration);

  filter.connect(chordGain);
  chordGain.connect(masterGain);

  chord.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    // Soft sine and triangle for celestial warm tone
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    // Slight detune for gentle shimmer
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime((Math.random() - 0.5) * 8, now);

    osc.connect(filter);
    osc.start(now);
    osc.stop(now + chordDuration);
  });

  // Also play a delicate soft bell chime on random notes of the chord
  if (Math.random() > 0.3) {
    const chimeFreq = chord[Math.floor(Math.random() * chord.length)] * 2;
    const chimeOsc = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chimeOsc.type = 'sine';
    chimeOsc.frequency.setValueAtTime(chimeFreq, now + 1.2);

    chimeGain.gain.setValueAtTime(0, now + 1.2);
    chimeGain.gain.linearRampToValueAtTime(0.04, now + 1.25);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);

    chimeOsc.connect(chimeGain);
    chimeGain.connect(masterGain);
    chimeOsc.start(now + 1.2);
    chimeOsc.stop(now + 3.6);
  }

  // Schedule next chord
  ambientTimer = setTimeout(() => {
    if (isAmbientPlaying) {
      playAmbientPad(ctx, masterGain);
    }
  }, (chordDuration - 1.2) * 1000);
}

/**
 * Starts celestial ambient background music.
 */
export function startAmbientMusic() {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (isAmbientPlaying) return;
  isAmbientPlaying = true;

  if (!ambientGain) {
    ambientGain = ctx.createGain();
    ambientGain.gain.setValueAtTime(0.35, ctx.currentTime);
    ambientGain.connect(ctx.destination);
  }

  playAmbientPad(ctx, ambientGain);
}

/**
 * Stops celestial ambient background music.
 */
export function stopAmbientMusic() {
  isAmbientPlaying = false;
  if (ambientTimer) {
    clearTimeout(ambientTimer);
    ambientTimer = null;
  }
}

/**
 * Toggles celestial ambient background music.
 */
export function toggleAmbientMusic() {
  if (isAmbientPlaying) {
    stopAmbientMusic();
    return false;
  } else {
    startAmbientMusic();
    return true;
  }
}

export function isAmbientMusicPlaying() {
  return isAmbientPlaying;
}

/**
 * Updates the ambient synthesizer master volume (0 to 1).
 */
export function setAmbientVolume(level) {
  const ctx = getAudioContext();
  if (!ctx || !ambientGain) return;
  const clamped = Math.max(0, Math.min(1, level)) * 0.45;
  ambientGain.gain.setTargetAtTime(clamped, ctx.currentTime, 0.08);
}

/**
 * Soft paper rustle / harp chime for envelope opening.
 */
export function playEnvelopeSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.08);

    gain.gain.setValueAtTime(0, now + i * 0.08);
    gain.gain.linearRampToValueAtTime(0.08, now + i * 0.08 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.9);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.08);
    osc.stop(now + i * 0.08 + 1.0);
  });
}

/**
 * Gentle breath puff & magical chime for blowing out candles.
 */
export function playCandleBlowSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Soft breath noise
  const bufferSize = ctx.sampleRate * 0.4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(400, now);
  filter.Q.setValueAtTime(1.5, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.12, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // Delicate sparkle chime
  const chimeNotes = [783.99, 987.77, 1174.66, 1567.98];
  chimeNotes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + 0.2 + idx * 0.06);

    gain.gain.setValueAtTime(0, now + 0.2 + idx * 0.06);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.2 + idx * 0.06 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2 + idx * 0.06 + 0.8);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + 0.2 + idx * 0.06);
    osc.stop(now + 0.2 + idx * 0.06 + 0.9);
  });
}

/**
 * Celebration sparkle fanfare for fireworks and grand finale.
 */
export function playCelebrationSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const fanfare = [
    { freq: 523.25, time: 0 },    // C5
    { freq: 659.25, time: 0.1 },  // E5
    { freq: 783.99, time: 0.2 },  // G5
    { freq: 1046.5, time: 0.35 }, // C6
    { freq: 1318.5, time: 0.5 },  // E6
  ];

  fanfare.forEach((note) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(note.freq, now + note.time);

    gain.gain.setValueAtTime(0, now + note.time);
    gain.gain.linearRampToValueAtTime(0.07, now + note.time + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + note.time + 1.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + note.time);
    osc.stop(now + note.time + 1.3);
  });
}
