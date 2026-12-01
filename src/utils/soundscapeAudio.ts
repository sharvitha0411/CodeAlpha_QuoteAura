export type SoundscapePresetId =
  | 'rain'
  | 'forest'
  | 'ocean'
  | 'night'
  | 'piano'
  | 'meditation';

export interface SoundscapePreset {
  id: SoundscapePresetId;
  name: string;
  subtitle: string;
  description: string;
  accentHex: string;
}

export const SOUNDSCAPE_PRESETS: SoundscapePreset[] = [
  {
    id: 'rain',
    name: 'Soft Rain',
    subtitle: 'Filtered pink rain mist',
    description: 'Gentle rainfall texture synthesized in real time for quiet reading.',
    accentHex: '#6d9dc5',
  },
  {
    id: 'forest',
    name: 'Forest Breeze',
    subtitle: 'Rustling leaves & warm air',
    description: 'Swelling wind through canopy foliage with delicate airy harmonics.',
    accentHex: '#4f8f69',
  },
  {
    id: 'ocean',
    name: 'Ocean Waves',
    subtitle: 'Slow rhythmic tides',
    description: 'Rolling low-frequency surf rising and receding smoothly.',
    accentHex: '#3f7c9c',
  },
  {
    id: 'night',
    name: 'Night Ambience',
    subtitle: 'Deep twilight drone & shimmer',
    description: 'Calm nocturnal warmth ideal for evening journaling.',
    accentHex: '#7c6be6',
  },
  {
    id: 'piano',
    name: 'Calm Keys',
    subtitle: 'Soft ambient chord notes',
    description: 'Gentle warm sine-triangle arpeggiated notes drifting slowly.',
    accentHex: '#c9886b',
  },
  {
    id: 'meditation',
    name: 'Meditation Pad',
    subtitle: '432 Hz resonant harmonic pad',
    description: 'Steady soothing fifths tuned for breathing and mindfulness.',
    accentHex: '#9c78db',
  },
];

export class AmbientSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopFns: Array<() => void> = [];
  private activePreset: SoundscapePresetId | null = null;
  private currentVolume = 0.45;

  public isAudioSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
    );
  }

  public async start(
    preset: SoundscapePresetId,
    volume: number
  ): Promise<{ ok: boolean; error?: string }> {
    if (!this.isAudioSupported()) {
      return {
        ok: false,
        error: 'Web Audio API is not supported in this browser.',
      };
    }

    this.stopNodesOnly();

    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;

      if (!this.ctx || this.ctx.state === 'closed') {
        this.ctx = new AudioCtor();
      }
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      const ctx = this.ctx;
      const master = ctx.createGain();
      const clampedVol = Math.max(0, Math.min(1, volume));
      this.currentVolume = clampedVol;
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(
        clampedVol * 0.55,
        ctx.currentTime + 0.6
      );
      master.connect(ctx.destination);
      this.masterGain = master;
      this.activePreset = preset;

      if (preset === 'rain' || preset === 'forest' || preset === 'ocean') {
        this.buildNoiseTexture(ctx, master, preset);
      } else if (preset === 'night' || preset === 'meditation') {
        this.buildHarmonicPad(ctx, master, preset);
      } else if (preset === 'piano') {
        this.buildCalmKeys(ctx, master);
      }

      return { ok: true };
    } catch {
      return {
        ok: false,
        error:
          'Audio playback was blocked by the browser. Click Play again to enable sound.',
      };
    }
  }

  public setVolume(volume: number) {
    this.currentVolume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.currentVolume * 0.55,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  public stop() {
    this.stopNodesOnly();
    this.activePreset = null;
  }

  public dispose() {
    this.stop();
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
    this.ctx = null;
  }

  public getActivePreset(): SoundscapePresetId | null {
    return this.activePreset;
  }

  private stopNodesOnly() {
    for (const fn of this.stopFns) {
      try {
        fn();
      } catch {
        // ignore cleanup error
      }
    }
    this.stopFns = [];
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // ignore
      }
      this.masterGain = null;
    }
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private buildNoiseTexture(
    ctx: AudioContext,
    dest: AudioNode,
    preset: 'rain' | 'forest' | 'ocean'
  ) {
    const src = ctx.createBufferSource();
    src.buffer = this.createPinkNoiseBuffer(ctx, 5);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const levelGain = ctx.createGain();

    if (preset === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.55;
      levelGain.gain.value = 0.72;
      lfo.frequency.value = 0.09;
      lfoGain.gain.value = 180;
    } else if (preset === 'forest') {
      filter.type = 'lowpass';
      filter.frequency.value = 780;
      filter.Q.value = 0.7;
      levelGain.gain.value = 0.65;
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 320;
    } else {
      // ocean
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.9;
      levelGain.gain.value = 0.52;
      lfo.frequency.value = 0.11;
      lfoGain.gain.value = 0.36;
    }

    if (preset === 'ocean') {
      lfo.connect(lfoGain);
      lfoGain.connect(levelGain.gain);
    } else {
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
    }

    src.connect(filter);
    filter.connect(levelGain);
    levelGain.connect(dest);

    src.start();
    lfo.start();

    this.stopFns.push(() => {
      src.stop();
      lfo.stop();
      src.disconnect();
      filter.disconnect();
      lfoGain.disconnect();
      levelGain.disconnect();
    });
  }

  private buildHarmonicPad(
    ctx: AudioContext,
    dest: AudioNode,
    preset: 'night' | 'meditation'
  ) {
    const freqs =
      preset === 'meditation' ? [144, 216, 288, 432] : [110, 164.8, 220, 329.6];

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = preset === 'meditation' ? 680 : 520;
    filter.connect(dest);

    freqs.forEach((f, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = index % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      gain.gain.value = preset === 'meditation' ? 0.14 / (index + 1) : 0.12 / (index + 1);

      osc.connect(gain);
      gain.connect(filter);
      osc.start();

      this.stopFns.push(() => {
        osc.stop();
        osc.disconnect();
        gain.disconnect();
      });
    });

    this.stopFns.push(() => {
      filter.disconnect();
    });
  }

  private buildCalmKeys(ctx: AudioContext, dest: AudioNode) {
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    let step = 0;

    const triggerNote = () => {
      if (!this.ctx || !this.masterGain) return;
      const now = ctx.currentTime;
      const freq = scale[step % scale.length];
      step += step % 2 === 0 ? 2 : 1;

      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.linearRampToValueAtTime(0.22, now + 0.08);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);

      osc.connect(noteGain);
      noteGain.connect(dest);
      osc.start(now);
      osc.stop(now + 3.3);
    };

    triggerNote();
    const intervalId = window.setInterval(triggerNote, 2400);

    this.stopFns.push(() => {
      window.clearInterval(intervalId);
    });
  }
}
