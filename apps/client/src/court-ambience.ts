import type { CourtId } from "./arena-courts";

/**
 * Background sound for each duel court, made from filtered noise and a few
 * soft tones (no audio files): wind in the Bamboo Dojo's grove and the knock
 * of its bamboo water clapper, water lapping and crickets in the Lily Marsh,
 * the Sweet Kitchen's hum and simmer, and the Toy Box's quiet room with a
 * music box now and then. It plays on the effects volume and goes quiet
 * while the tab is hidden.
 */
export class CourtAmbience {
  private out: GainNode;
  private nodes: AudioNode[] = [];
  private sources: AudioBufferSourceNode[] = [];
  private timer?: ReturnType<typeof setInterval>;
  /** Layers that the modulation timer moves. */
  private layers: Record<string, GainNode | BiquadFilterNode> = {};
  private cheerUntil = 0;
  private wave = 0;
  id: CourtId | null = null;

  constructor(
    private ctx: AudioContext,
    private noise: AudioBuffer,
    destination: AudioNode,
  ) {
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(destination);
  }

  /** Ambience level: 0..1 (the effects volume), 0 while hidden. */
  setLevel(level: number) {
    this.out.gain.setTargetAtTime(
      this.id ? level : 0,
      this.ctx.currentTime,
      0.4,
    );
  }

  play(id: CourtId | null, level: number) {
    if (id === this.id) return;
    this.stop();
    this.id = id;
    if (!id) return;
    const ctx = this.ctx,
      t = ctx.currentTime;
    /** A looping noise source through a filter into its own gain. */
    const layer = (
      name: string,
      type: BiquadFilterType,
      freq: number,
      q: number,
      gain: number,
    ) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      // Start each layer at a different point in the noise so they don't phase.
      src.start(t, Math.random() * this.noise.duration);
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(filter).connect(g).connect(this.out);
      this.sources.push(src);
      this.nodes.push(filter, g);
      this.layers[name] = g;
      this.layers[`${name}-filter`] = filter;
    };
    if (id === "classic") {
      layer("grove", "bandpass", 900, 0.7, 0.07);
      layer("rustle", "highpass", 3800, 0.5, 0.004);
    } else if (id === "tide-pools") {
      layer("lap", "lowpass", 380, 0.6, 0.03);
      layer("reeds", "bandpass", 1500, 0.8, 0.012);
    } else if (id === "ember-forge") {
      layer("hum", "lowpass", 120, 1.2, 0.08);
      layer("simmer", "bandpass", 1100, 0.9, 0.012);
    } else if (id === "neon-rooftop") {
      layer("rain", "highpass", 2600, 0.4, 0.03);
      layer("city", "lowpass", 260, 0.7, 0.025);
    } else if (id === "sandstorm-canyon") {
      layer("gale", "bandpass", 700, 0.5, 0.025);
      layer("sand", "highpass", 4200, 0.5, 0.006);
    } else if (id === "frostbite-lake") {
      layer("wind", "bandpass", 520, 0.6, 0.03);
      layer("hiss", "highpass", 5200, 0.4, 0.004);
    } else if (id === "crystal-hollow") {
      layer("cave", "lowpass", 170, 0.8, 0.05);
      layer("air", "bandpass", 2400, 0.6, 0.004);
    } else {
      layer("room", "lowpass", 300, 0.5, 0.02);
    }
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setValueAtTime(0, t);
    this.out.gain.setTargetAtTime(level, t, 0.8);
    this.wave = t;
    this.timer = setInterval(() => this.tick(), 200);
  }

  /** A knockout in the dojo: a deep drum beat. */
  cheer() {
    if (this.id !== "classic") return;
    const t = this.ctx.currentTime;
    if (t < this.cheerUntil) return;
    this.cheerUntil = t + 0.6;
    this.drum(t);
  }

  private tick() {
    const t = this.ctx.currentTime,
      L = this.layers;
    const set = (name: string, value: number, tc: number) =>
      (L[name] as GainNode | undefined)?.gain.setTargetAtTime(value, t, tc);
    if (this.id === "classic") {
      // Gusts through the bamboo; the water clapper knocks every 7–10 s.
      set("grove", 0.04 + Math.random() * 0.07, 1.1);
      if (Math.random() < 0.08) {
        set("rustle", 0.05, 0.2);
        (L.rustle as GainNode).gain.setTargetAtTime(0.004, t + 0.6, 0.4);
      }
      if (t >= this.wave) {
        this.knock(t + Math.random() * 0.2);
        this.wave = t + 7 + Math.random() * 3;
      }
    } else if (this.id === "tide-pools") {
      // Ripples lap at the bank; crickets trill in the reeds.
      if (t >= this.wave) {
        const lap = L.lap as GainNode;
        lap.gain.cancelScheduledValues(t);
        lap.gain.setTargetAtTime(0.09, t, 0.6);
        lap.gain.setTargetAtTime(0.03, t + 1.4, 0.9);
        this.wave = t + 3.5 + Math.random() * 2;
      }
      if (Math.random() < 0.12) this.trill(t + Math.random() * 0.2);
    } else if (this.id === "ember-forge") {
      set("simmer", 0.008 + Math.random() * 0.012, 0.6);
      // Batter bubbles: soft pops now and then.
      if (Math.random() < 0.3)
        this.crackle(t + Math.random() * 0.2, 500, 900, 0.12);
    } else if (this.id === "shifting-ruins") {
      // Now and then, a few notes of a music box.
      if (t >= this.wave) {
        const scale = [1047, 1175, 1319, 1568, 1760, 2093];
        let at = t + 0.1;
        for (let k = 0; k < 3 + Math.floor(Math.random() * 3); k++) {
          this.chime(at, scale[Math.floor(Math.random() * scale.length)]);
          at += 0.22 + Math.random() * 0.12;
        }
        this.wave = t + 9 + Math.random() * 6;
      }
    } else if (this.id === "neon-rooftop") {
      // Rain comes and goes; a neon sign buzzes now and then.
      set("rain", 0.022 + Math.random() * 0.02, 1.2);
      if (t >= this.wave) {
        this.crackle(t, 120, 240, 0.35, 0.05);
        this.wave = t + 4 + Math.random() * 4;
      }
    } else if (this.id === "sandstorm-canyon") {
      // A dry wind through the canyon; now and then a pebble skitters down.
      set("gale", 0.015 + Math.random() * 0.035, 1.3);
      set("sand", 0.004 + Math.random() * 0.01, 0.8);
      if (t >= this.wave) {
        const n = 2 + Math.floor(Math.random() * 3);
        for (let k = 0; k < n; k++)
          this.crackle(
            t + k * (0.08 + Math.random() * 0.1),
            1800,
            1200,
            0.07,
            0.03,
          );
        this.wave = t + 6 + Math.random() * 6;
      }
    } else if (this.id === "frostbite-lake") {
      // The wind gusts over the snow; now and then the lake's ice groans.
      set("wind", 0.018 + Math.random() * 0.04, 1.6);
      (
        L["wind-filter"] as BiquadFilterNode | undefined
      )?.frequency.setTargetAtTime(380 + Math.random() * 360, t, 1.6);
      if (t >= this.wave) {
        this.crackle(t, 160, 120, 0.3, 0.35, "lowpass");
        if (Math.random() < 0.4) this.crackle(t + 0.3, 2600, 1800, 0.08, 0.03);
        this.wave = t + 7 + Math.random() * 6;
      }
    } else if (this.id === "crystal-hollow") {
      // Water drips in the dark; now and then the crystals ring together.
      set("cave", 0.035 + Math.random() * 0.03, 1.4);
      if (t >= this.wave) {
        this.chime(t, 1900 + Math.random() * 900);
        if (Math.random() < 0.3) {
          const ring = [2637, 3136, 3520];
          ring.forEach((f, k) => this.chime(t + 0.5 + k * 0.16, f));
        }
        this.wave = t + 2 + Math.random() * 3.5;
      }
    }
  }

  /** The bamboo water clapper: a hollow wooden knock. */
  private knock(at: number) {
    this.crackle(at, 700, 200, 0.5, 0.09);
    this.crackle(at + 0.09, 900, 200, 0.2, 0.06);
  }
  /** A deep drum beat (filtered noise with a quick fall). */
  private drum(at: number) {
    this.crackle(at, 90, 40, 0.9, 0.5, "lowpass");
  }
  /** A cricket's trill: a handful of very short high chirps. */
  private trill(at: number) {
    const n = 4 + Math.floor(Math.random() * 4);
    for (let k = 0; k < n; k++)
      this.crackle(at + k * 0.045, 4300, 400, 0.05, 0.02);
  }
  /** One music-box note: a sine with a bright start and a long fade. */
  private chime(at: number, freq: number) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.05, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);
    o.connect(g).connect(this.out);
    o.start(at);
    o.stop(at + 1.2);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }

  /** A short burst of filtered noise: a crack, pop, knock or chirp. */
  private crackle(
    at: number,
    freq = 2200,
    spread = 2600,
    peak = 0.25,
    length = 0.04,
    type: BiquadFilterType = "bandpass",
  ) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq + Math.random() * spread;
    f.Q.value = 3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(
      peak * (0.8 + Math.random() * 0.4),
      at + 0.004,
    );
    g.gain.exponentialRampToValueAtTime(
      0.0001,
      at + length + Math.random() * length,
    );
    src.connect(f).connect(g).connect(this.out);
    src.start(
      at,
      Math.random() * Math.max(0, this.noise.duration - length * 2 - 0.1),
    );
    src.stop(at + length * 2 + 0.08);
    src.onended = () => {
      src.disconnect();
      f.disconnect();
      g.disconnect();
    };
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    const t = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0, t, 0.25);
    const sources = this.sources,
      nodes = this.nodes;
    // Let the fade finish before disconnecting.
    setTimeout(() => {
      for (const s of sources) {
        try {
          s.stop();
        } catch {
          // Already stopped.
        }
        s.disconnect();
      }
      for (const n of nodes) n.disconnect();
    }, 1200);
    this.sources = [];
    this.nodes = [];
    this.layers = {};
    this.id = null;
  }
}
