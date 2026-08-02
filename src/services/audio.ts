/** Simple audio manager using Web Audio API for sound effects.
 *  Falls back gracefully if audio context is unavailable. */

let audioContext: AudioContext | null = null;
let masterGain: GainNode | null = null;
let initialized = false;

export function initAudio(): void {
  if (initialized) return;
  try {
    audioContext = new AudioContext();
    masterGain = audioContext.createGain();
    masterGain.connect(audioContext.destination);
    masterGain.gain.value = 0.7;
    initialized = true;
  } catch {
    // Audio not supported
  }
}

export function setMasterVolume(volume: number): void {
  if (masterGain) {
    masterGain.gain.value = Math.max(0, Math.min(1, volume));
  }
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.3,
): void {
  if (!audioContext || !masterGain) return;

  try {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + duration);
  } catch {
    // Ignore audio errors
  }
}

export function playCardPickup(): void {
  playTone(800, 0.08, 'sine', 0.15);
}

export function playCardPlace(): void {
  playTone(600, 0.12, 'sine', 0.2);
}

export function playCardFlip(): void {
  playTone(400, 0.06, 'triangle', 0.15);
  setTimeout(() => playTone(600, 0.06, 'triangle', 0.15), 50);
}

export function playStockDraw(): void {
  playTone(300, 0.05, 'square', 0.1);
}

export function playInvalidMove(): void {
  playTone(200, 0.15, 'sawtooth', 0.2);
}

export function playFoundationPlace(): void {
  playTone(1000, 0.15, 'sine', 0.2);
  setTimeout(() => playTone(1200, 0.1, 'sine', 0.15), 100);
}

export function playHint(): void {
  playTone(500, 0.08, 'sine', 0.15);
  setTimeout(() => playTone(700, 0.08, 'sine', 0.15), 100);
}

export function playUndo(): void {
  playTone(350, 0.1, 'sine', 0.15);
}

export function playWin(): void {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.3, 'sine', 0.2), i * 150);
  });
}

export function playButtonTap(): void {
  playTone(800, 0.04, 'sine', 0.1);
}

export function playLevelUp(): void {
  const notes = [523, 659, 784, 1047, 784, 1047];
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.15, 'sine', 0.2), i * 100);
  });
}

export function playRewardClaim(): void {
  playTone(600, 0.1, 'sine', 0.2);
  setTimeout(() => playTone(800, 0.1, 'sine', 0.2), 120);
  setTimeout(() => playTone(1000, 0.15, 'sine', 0.2), 240);
}

export function cleanupAudio(): void {
  if (audioContext) {
    audioContext.close().catch(() => {});
    audioContext = null;
    masterGain = null;
    initialized = false;
  }
}
