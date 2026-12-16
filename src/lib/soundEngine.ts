export const MYINSTANTS_SOURCE_PAGE =
  'https://www.myinstants.com/en/instant/hey-antek-antek-asing-prabowo-50390/?utm_source=copy&utm_medium=share';

const MYINSTANTS_URLS = [
  'https://www.myinstants.com/media/sounds/hey-antek-antek-asing-prabowo.mp3',
  'https://www.myinstants.com/media/sounds/hey-antek-antek-asing-prabowo-50390.mp3',
  'https://www.myinstants.com/media/sounds/antek-antek-asing-prabowo.mp3',
];

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private customAudioUrl: string | null = null;
  private gameOverAudio: HTMLAudioElement | null = null;
  private unlocked = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.preloadGameOverAudio();
    }
  }

  private preloadGameOverAudio(): void {
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = this.customAudioUrl || MYINSTANTS_URLS[0];
    this.gameOverAudio = audio;
  }

  setCustomAudioFile(file: File): void {
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
    }
    this.customAudioUrl = URL.createObjectURL(file);
    this.gameOverAudio = new Audio(this.customAudioUrl);
    this.gameOverAudio.preload = 'auto';
  }

  dispose(): void {
    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
      this.customAudioUrl = null;
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close();
    }
  }

  init(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    // Unlock HTML5 Audio on first user gesture
    if (!this.unlocked && this.gameOverAudio) {
      this.unlocked = true;
      const a = this.gameOverAudio;
      const prevVol = a.volume;
      a.volume = 0;
      const p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          a.pause();
          a.currentTime = 0;
          a.volume = prevVol;
        }).catch(() => {
          a.volume = prevVol;
        });
      }
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.muted && this.gameOverAudio) {
      this.gameOverAudio.pause();
      this.gameOverAudio.currentTime = 0;
    }
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  playFlap(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playDash(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.11);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playScore(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playNewYear(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.08, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.19);
    });
  }

  private playCrashFallback(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.25);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playCrash(): void {
    if (this.muted) return;
    const sources = this.customAudioUrl ? [this.customAudioUrl] : MYINSTANTS_URLS;
    let idx = 0;

    const tryPlay = () => {
      if (idx >= sources.length) {
        this.playCrashFallback();
        return;
      }
      const audio =
        idx === 0 && this.gameOverAudio ? this.gameOverAudio : new Audio(sources[idx]);
      if (audio.src !== sources[idx]) {
        audio.src = sources[idx];
      }
      audio.currentTime = 0;
      audio.volume = 1.0;

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          idx++;
          tryPlay();
        });
      }
    };

    tryPlay();
  }

  playSurgeAlarm(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.16);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }
}
