/**
 * Dual-mode invitation background music player:
 * 1. If a custom MP3/audio URL is set on the invitation, plays HTMLAudioElement.
 * 2. Otherwise synthesizes a warm, gentle romantic piano/music-box progression via Web Audio API
 *    so music works cleanly out-of-the-box offline with zero broken external URLs.
 */

const PRESET_PATTERNS: Record<string, number[][]> = {
  // Canon-inspired warm major progression (C - G - Am - Em - F - C - F - G)
  'romantic-piano': [
    [261.63, 329.63, 392.0, 523.25],
    [196.0, 246.94, 293.66, 392.0],
    [220.0, 261.63, 329.63, 440.0],
    [164.81, 246.94, 329.63, 392.0],
    [174.61, 220.0, 261.63, 349.23],
    [261.63, 329.63, 392.0, 523.25],
    [174.61, 220.0, 261.63, 349.23],
    [196.0, 246.94, 293.66, 392.0],
  ],
  'music-box': [
    [523.25, 659.25, 783.99, 1046.5],
    [440.0, 523.25, 659.25, 880.0],
    [349.23, 440.0, 523.25, 698.46],
    [392.0, 493.88, 587.33, 783.99],
  ],
  'soft-serenade': [
    [293.66, 369.99, 440.0, 587.33],
    [246.94, 293.66, 369.99, 493.88],
    [196.0, 246.94, 293.66, 392.0],
    [220.0, 277.18, 329.63, 440.0],
  ],
};

export class WeddingAudioController {
  private audioEl: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;
  private musicUrl: string;
  private preset: string;

  constructor(musicUrl = '', preset = 'romantic-piano') {
    this.musicUrl = musicUrl;
    this.preset = preset;
  }

  public isPlaying() {
    return this.playing;
  }

  public async play() {
    if (this.playing) return;
    this.playing = true;

    if (this.musicUrl) {
      if (!this.audioEl) {
        this.audioEl = new Audio(this.musicUrl);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.45;
      }
      try {
        await this.audioEl.play();
        return;
      } catch {
        // Fallback to Web Audio if custom URL fails
      }
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }

    const chords = PRESET_PATTERNS[this.preset] || PRESET_PATTERNS['romantic-piano'];
    const playStep = () => {
      if (!this.playing || !this.ctx) return;
      const chordIndex = Math.floor(this.step / 4) % chords.length;
      const noteIndex = this.step % 4;
      const freq = chords[chordIndex][noteIndex];
      this.triggerNote(freq, noteIndex === 0 ? 1.8 : 1.15, noteIndex === 0 ? 0.05 : 0.036);
      this.step += 1;
    };

    playStep();
    this.timer = window.setInterval(playStep, 560);
  }

  private triggerNote(freq: number, duration: number, peakGain: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = this.preset === 'music-box' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const hGain = this.ctx.createGain();
    hGain.gain.setValueAtTime(0.18, now);

    osc.connect(filter);
    harmonic.connect(hGain);
    hGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  public pause() {
    this.playing = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  public toggle() {
    if (this.playing) {
      this.pause();
      return false;
    }
    void this.play();
    return true;
  }

  public destroy() {
    this.pause();
    if (this.audioEl) {
      this.audioEl.src = '';
      this.audioEl = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
