// Pure Web Audio API 8-bit/16-bit chiptune synthesizer with phase-specific melodies & SFX

export type MusicTrack = 'none' | 'adventure' | 'boss' | 'minigame' | 'victory';

const N: Record<string, number> = {
  R: 0,
  A2: 110.0, B2: 123.47,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5,
};

// Cheerful exploration chiptune (Maze & Doors)
const ADV_MELODY = [
  'E5','R','G5','E5','C5','R','D5','E5',
  'F5','R','A5','G5','F5','E5','D5','R',
  'E5','G5','C6','R','B5','A5','G5','R',
  'F5','E5','D5','G5','E5','R','R','R',
  'G5','R','E5','C5','D5','F5','A5','G5',
  'E5','R','C5','D5','E5','G5','E5','D5',
  'C5','E5','G5','A5','G5','F5','E5','D5',
  'C5','R','E5','G5','C5','R','R','R',
];

const ADV_BASS = [
  'C3','R','G3','R','C3','R','G3','R',
  'F3','R','C3','R','G3','R','B3','R',
  'C3','R','E3','R','A3','R','E3','R',
  'F3','R','G3','R','C3','R','G3','R',
  'C3','R','G3','R','F3','R','C3','R',
  'A3','R','E3','R','G3','R','D3','R',
  'F3','R','C3','R','G3','R','B3','R',
  'C3','R','G3','R','C3','R','R','R',
];

// Dramatic 8-bit Yeti Boss battle theme
const BOSS_MELODY = [
  'A4','R','A4','C5','D5','R','Eb5','D5',
  'C5','R','A4','G4','A4','R','R','R',
  'A4','C5','E5','R','D5','C5','B4','R',
  'G4','B4','D5','C5','B4','A4','G4','R',
  'E5','R','D5','C5','B4','R','C5','D5',
  'Eb5','R','D5','C5','B4','R','A4','R',
];

const BOSS_BASS = [
  'A2','A2','E3','A2','A2','A2','G3','A2',
  'F3','F3','C3','F3','E3','E3','B2','E3',
  'A2','A2','E3','A2','F3','F3','C3','F3',
  'G3','G3','D3','G3','E3','E3','G3','E3',
  'F3','F3','A3','F3','D3','D3','F3','D3',
  'Eb3','Eb3','G3','Eb3','E3','E3','E3','R',
];

// Bouncy high-energy arcade theme (Fish Rain & Extreme Race)
const MINI_MELODY = [
  'C5','E5','G5','C6','R','G5','A5','G5',
  'F5','A5','C6','R','G5','E5','D5','R',
  'E5','G5','B5','R','A5','G5','F5','E5',
  'D5','F5','A5','G5','C5','R','G5','R',
  'G5','A5','B5','C6','B5','A5','G5','R',
  'F5','G5','A5','G5','E5','D5','C5','R',
];

const MINI_BASS = [
  'C3','R','G3','C3','C3','R','G3','R',
  'F3','R','C3','F3','G3','R','D3','R',
  'E3','R','B3','E3','F3','R','C3','R',
  'G3','R','D3','G3','C3','R','G3','R',
  'C3','R','E3','G3','C3','R','G3','R',
  'F3','R','G3','R','C3','R','G3','R',
];

// Celebratory victory & birthday-inspired chiptune loop
const VIC_MELODY = [
  'G4','G4','A4','R','G4','R','C5','R','B4','R','R','R',
  'G4','G4','A4','R','G4','R','D5','R','C5','R','R','R',
  'G4','G4','G5','R','E5','R','C5','R','B4','R','A4','R',
  'F5','F5','E5','R','C5','R','D5','R','C5','R','R','R',
];

const VIC_BASS = [
  'C3','R','E3','R','G3','R','E3','R','G3','R','D3','R',
  'G3','R','B3','R','D3','R','G3','R','C3','R','G3','R',
  'C3','R','E3','R','G3','R','C3','R','F3','R','A3','R',
  'F3','R','C3','R','G3','R','G3','R','C3','R','R','R',
];

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private track: MusicTrack = 'none';
  private step = 0;
  private timer: number | null = null;
  private unlocked = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.28;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.28,
        this.ctx.currentTime,
        0.02
      );
    }
    if (!this.muted && this.track !== 'none' && !this.timer) {
      this.startLoop();
    }
    return this.muted;
  }

  public playMusic(track: MusicTrack) {
    if (this.track === track && this.timer !== null) return;
    this.stopMusic();
    this.track = track;
    this.step = 0;
    if (track === 'none') return;
    this.ensureContext();
    this.startLoop();
  }

  public stopMusic() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.track = 'none';
  }

  private startLoop() {
    const tempoMs =
      this.track === 'victory'
        ? 195
        : this.track === 'boss'
          ? 122
          : this.track === 'minigame'
            ? 126
            : 155;

    this.timer = window.setInterval(() => {
      if (this.muted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') {
        return;
      }
      const melList =
        this.track === 'victory'
          ? VIC_MELODY
          : this.track === 'boss'
            ? BOSS_MELODY
            : this.track === 'minigame'
              ? MINI_MELODY
              : ADV_MELODY;
      const bassList =
        this.track === 'victory'
          ? VIC_BASS
          : this.track === 'boss'
            ? BOSS_BASS
            : this.track === 'minigame'
              ? MINI_BASS
              : ADV_BASS;

      const idx = this.step % melList.length;
      const melNote = N[melList[idx]] ?? 0;
      const bassNote = N[bassList[idx]] ?? 0;
      const now = this.ctx.currentTime;
      const dur = tempoMs / 1000;

      if (melNote > 0) {
        this.tone(
          melNote,
          dur * 0.82,
          this.track === 'boss' ? 'sawtooth' : 'square',
          this.track === 'boss' ? 0.08 : 0.11,
          now
        );
      }
      if (bassNote > 0) {
        this.tone(bassNote, dur * 1.1, 'triangle', 0.16, now);
      }
      if (this.track === 'victory' && idx % 4 === 0 && melNote > 0) {
        this.tone(melNote * 2, dur * 0.45, 'triangle', 0.06, now + 0.02);
      }
      this.step += 1;
    }, tempoMs);
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime?: number,
    endFreq?: number
  ) {
    const ctx = this.ctx;
    const out = this.masterGain;
    if (!ctx || !out || this.muted) return;
    const t0 = startTime ?? ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  public sfxStart() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(523.25, 0.09, 'square', 0.18, t);
    this.tone(659.25, 0.09, 'square', 0.18, t + 0.08);
    this.tone(783.99, 0.14, 'square', 0.2, t + 0.16);
    this.tone(1046.5, 0.24, 'square', 0.22, t + 0.24);
  }

  public sfxStep() {
    if (!this.unlocked || this.muted) return;
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    const base = 180 + Math.random() * 60;
    this.tone(base, 0.04, 'triangle', 0.08, t, base * 0.65);
  }

  public sfxKey() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(783.99, 0.08, 'square', 0.16, t);
    this.tone(1046.5, 0.09, 'square', 0.18, t + 0.07);
    this.tone(1318.5, 0.2, 'square', 0.2, t + 0.15);
  }

  public sfxHeart() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(523.25, 0.09, 'triangle', 0.18, t);
    this.tone(659.25, 0.09, 'triangle', 0.18, t + 0.08);
    this.tone(783.99, 0.18, 'triangle', 0.2, t + 0.16);
  }

  public sfxHurt() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(360, 0.11, 'sawtooth', 0.22, t, 140);
    this.tone(240, 0.18, 'square', 0.2, t + 0.09, 75);
  }

  public sfxWrong() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(220, 0.12, 'sawtooth', 0.18, t, 190);
    this.tone(165, 0.22, 'sawtooth', 0.2, t + 0.12, 110);
  }

  public sfxBoing() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(240, 0.1, 'square', 0.14, t, 560);
    this.tone(560, 0.1, 'triangle', 0.12, t + 0.08, 320);
  }

  public sfxDoorOpen() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.tone(f, 0.11, 'square', 0.16, t + i * 0.065);
    });
  }

  public sfxCorrect() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(587.33, 0.09, 'square', 0.16, t);
    this.tone(880.0, 0.18, 'square', 0.18, t + 0.08);
  }

  public sfxGameOver() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(392.0, 0.18, 'square', 0.18, t);
    this.tone(349.23, 0.18, 'square', 0.18, t + 0.18);
    this.tone(329.63, 0.2, 'square', 0.18, t + 0.36);
    this.tone(261.63, 0.42, 'triangle', 0.22, t + 0.56, 196);
  }

  public sfxOpenGift() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.09, 0.18, 0.27, 0.42, 0.52];
    const durs = [0.1, 0.1, 0.1, 0.18, 0.1, 0.38];
    fanfare.forEach((f, i) => {
      this.tone(f, durs[i], 'square', 0.2, t + times[i]);
      this.tone(f * 0.5, durs[i], 'triangle', 0.16, t + times[i]);
    });
  }

  public sfxShoot() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(760, 0.08, 'triangle', 0.16, t, 320);
    this.tone(1120, 0.05, 'square', 0.08, t, 640);
  }

  public sfxDash() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(240, 0.14, 'sawtooth', 0.14, t, 780);
    this.tone(520, 0.12, 'triangle', 0.12, t + 0.05, 920);
  }

  public sfxSuperBeam() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(220, 0.48, 'sawtooth', 0.18, t, 880);
    this.tone(440, 0.46, 'square', 0.16, t + 0.04, 1320);
    this.tone(110, 0.52, 'triangle', 0.22, t, 65);
  }

  public sfxBossHit() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(190, 0.1, 'square', 0.22, t, 70);
    this.tone(440, 0.07, 'triangle', 0.12, t, 180);
  }

  public sfxBossSlam() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(120, 0.28, 'sawtooth', 0.24, t, 45);
    this.tone(90, 0.26, 'triangle', 0.24, t + 0.02, 35);
  }

  public sfxBossDefeat() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    const notes = [392, 523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.tone(f, 0.14, 'square', 0.18, t + i * 0.08);
      this.tone(f * 0.5, 0.16, 'triangle', 0.14, t + i * 0.08);
    });
  }

  public sfxFish() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(659.25, 0.08, 'square', 0.16, t);
    this.tone(880, 0.08, 'square', 0.16, t + 0.06);
    this.tone(1174.66, 0.16, 'square', 0.18, t + 0.12);
  }

  public sfxJump() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(320, 0.16, 'square', 0.14, t, 780);
  }

  public sfxShield() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(523.25, 0.1, 'triangle', 0.16, t);
    this.tone(783.99, 0.16, 'triangle', 0.18, t + 0.07);
  }

  public sfxRockBump() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(150, 0.14, 'sawtooth', 0.22, t, 55);
  }

  public sfxBomb() {
    if (!this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(180, 0.24, 'sawtooth', 0.24, t, 42);
    this.sfxExplosion();
  }

  public sfxFirework() {
    if (this.muted || !this.unlocked || !this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    this.tone(160 + Math.random() * 140, 0.18, 'sawtooth', 0.08, t, 55);
  }

  public sfxRocket() {
    if (this.muted || !this.ensureContext()) return;
    const t = this.ctx!.currentTime;
    this.tone(280 + Math.random() * 90, 0.26, 'sine', 0.11, t, 980 + Math.random() * 240);
  }

  public sfxExplosion() {
    if (this.muted || !this.ensureContext()) return;
    const ctx = this.ctx!;
    const out = this.masterGain!;
    const t = ctx.currentTime;
    const sampleCount = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / sampleCount, 1.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, t);
    filter.frequency.exponentialRampToValueAtTime(320, t + 0.28);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(t);
    this.tone(720 + Math.random() * 440, 0.12, 'triangle', 0.08, t, 260);
  }

  public destroy() {
    this.stopMusic();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const audio = new RetroAudioEngine();
