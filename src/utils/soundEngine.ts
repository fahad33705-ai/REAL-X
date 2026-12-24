const STORAGE_SOUND_KEY = 'nxe_signal_bot_sound_v1';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function loadSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_SOUND_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_SOUND_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors
  }
}

export function unlockAudio(): void {
  getAudioContext();
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.09,
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export type BotSound =
  | 'start'
  | 'click'
  | 'scanStart'
  | 'scanRetry'
  | 'signalCall'
  | 'signalPut'
  | 'win'
  | 'loss'
  | 'doji'
  | 'mtg'
  | 'stop';

export function playBotSound(sound: BotSound, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    switch (sound) {
      case 'start':
        playTone(ctx, 320, 480, 0, 0.14, 'triangle', 0.07);
        playTone(ctx, 480, 680, 0.1, 0.18, 'sine', 0.075);
        break;

      case 'click':
        playTone(ctx, 560, 660, 0, 0.055, 'sine', 0.045);
        break;

      case 'scanStart':
        playTone(ctx, 360, 740, 0, 0.16, 'sine', 0.065);
        playTone(ctx, 540, 920, 0.09, 0.16, 'triangle', 0.045);
        break;

      case 'scanRetry':
        playTone(ctx, 640, 820, 0, 0.09, 'sine', 0.035);
        break;

      case 'signalCall':
        playTone(ctx, 659.25, 659.25, 0, 0.12, 'triangle', 0.085); // E5
        playTone(ctx, 987.77, 987.77, 0.09, 0.24, 'sine', 0.095); // B5
        playTone(ctx, 1318.5, 1318.5, 0.18, 0.28, 'sine', 0.055); // E6 shimmer
        break;

      case 'signalPut':
        playTone(ctx, 587.33, 587.33, 0, 0.12, 'triangle', 0.085); // D5
        playTone(ctx, 440, 440, 0.1, 0.24, 'triangle', 0.09); // A4
        playTone(ctx, 349.23, 349.23, 0.2, 0.22, 'sine', 0.06); // F4
        break;

      case 'win':
        // Sparkling triumphant arpeggio chord
        playTone(ctx, 523.25, 523.25, 0, 0.22, 'triangle', 0.09); // C5
        playTone(ctx, 659.25, 659.25, 0.08, 0.24, 'triangle', 0.09); // E5
        playTone(ctx, 783.99, 783.99, 0.16, 0.28, 'sine', 0.095); // G5
        playTone(ctx, 1046.5, 1046.5, 0.24, 0.52, 'sine', 0.1); // C6
        playTone(ctx, 1567.98, 1567.98, 0.3, 0.45, 'sine', 0.045); // G6 glint
        break;

      case 'loss':
        // Calm low descending tone
        playTone(ctx, 329.63, 293.66, 0, 0.22, 'triangle', 0.085); // E4 -> D4
        playTone(ctx, 261.63, 196.0, 0.18, 0.38, 'sine', 0.09); // C4 -> G3
        break;

      case 'doji':
        playTone(ctx, 440, 440, 0, 0.22, 'sine', 0.06);
        playTone(ctx, 440, 440, 0.14, 0.22, 'sine', 0.045);
        break;

      case 'mtg':
        // Distinct double alert cue for 1-step MTG entry
        playTone(ctx, 520, 620, 0, 0.12, 'triangle', 0.08);
        playTone(ctx, 520, 620, 0.15, 0.12, 'triangle', 0.08);
        playTone(ctx, 740, 840, 0.3, 0.18, 'sine', 0.085);
        break;

      case 'stop':
        playTone(ctx, 500, 280, 0, 0.14, 'triangle', 0.055);
        break;
    }
  } catch {
    // Ignore audio context autoplay errors
  }
}
