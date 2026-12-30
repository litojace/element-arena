import { bytes } from "./assets";

/** Where each sound starts in voltkit.mp3 and how long it lasts: the game's own sheet. */
const SHEET: Record<string, [number, number, number]> = {
  "dart-1": [0.09, 0.1281, -12.3],
  "dart-2": [0.3081, 0.1146, -12.3],
  "dart-3": [0.5127, 0.1391, -12.7],
  lance: [0.7418, 0.34, -9.7],
  "lance-hit-1": [1.1718, 0.3789, -9.4],
  "lance-hit-2": [1.6407, 0.3783, -10],
  "rod-zap-1": [4.405, 0.1844, -14],
  "rod-zap-2": [4.6794, 0.1606, -13.8],
  "storm-call": [8.1451, 0.4895, -6.9],
  "storm-open": [8.7247, 1.1099, -8.8],
  "bolt-1": [12.7546, 0.798, -10.3],
  "bolt-2": [13.6425, 0.8213, -12.7],
  "bolt-3": [14.5539, 1.0175, -9.4],
  "bolt-4": [15.6613, 1.0356, -11],
  "storm-away": [16.7869, 1.2285, -9],
  "lance-stand-1": [18.1055, 0.4622, -8],
};

/** Voltkit's sounds. Silent until the first touch, as phones ask. */
export class Sound {
  on = true;
  private context: AudioContext | null = null;
  private sheet: AudioBuffer | null = null;
  private recorded: Promise<ArrayBuffer | null>;

  constructor() {
    this.recorded = bytes("voltkit.mp3").catch((e) => {
      console.warn("sound: the trial plays silent,", e);
      return null;
    });
  }

  /** Call from a touch or a key. */
  async wake() {
    if (this.context) {
      if (this.context.state === "suspended") void this.context.resume();
      return;
    }
    this.context = new AudioContext();
    const raw = await this.recorded;
    if (raw) this.sheet = await this.context.decodeAudioData(raw.slice(0));
  }

  /** For a sound made on the spot rather than played from the sheet. */
  make(build: (context: AudioContext, out: AudioNode) => void) {
    if (this.on && this.context?.state === "running") build(this.context, this.context.destination);
  }

  play(name: string, volume = 1) {
    const clip = SHEET[name];
    if (!clip) throw new Error(`sound: no clip ${name}`);
    if (!this.on || !this.context || !this.sheet) return;
    const [at, length, db] = clip,
      now = this.context.currentTime,
      from = this.context.createBufferSource(),
      gain = this.context.createGain();
    from.buffer = this.sheet;
    // The sheet is levelled quiet: db is each clip's own loudness.
    const level = volume * 10 ** ((-8 - db) / 20) * 0.8;
    gain.gain.setValueAtTime(level, now);
    gain.gain.setValueAtTime(level, now + length * 0.85);
    gain.gain.linearRampToValueAtTime(0, now + length);
    from.connect(gain).connect(this.context.destination);
    from.start(now, at, length);
  }
}
