import type { Hero } from "../hero/hero";
import type { Line } from "./lines";
import { type Beat, isVowel, spell } from "./spell";
import type { Voice } from "./voice";

/** How long his words stay up after the last. */
const STAYS = 1.3;

/** Voltkit says a line: his lips, his voice and the words beside him keep one time. */
export class Talk {
  private line: Line | null = null;
  private beats: Beat[] = [];
  private at = 0;
  private left = 0;
  private said = 0;

  constructor(
    private hero: Hero,
    private voice: Voice,
  ) {}

  /** The words, how many letters of them are out by now; null when he is silent. */
  get now() {
    return this.line && { words: this.line.words, said: this.said };
  }

  say(line: Line) {
    this.line = line;
    this.beats = spell(line.words);
    this.at = this.said = 0;
    this.left = 0;
    this.start();
    const lasts = this.beats.reduce((sum, b) => sum + b.seconds, 0);
    if (line.mood) this.hero.feel(line.mood, lasts + STAYS);
  }

  hush() {
    this.line = null;
    this.hero.say(null);
  }

  update(dt: number) {
    if (!this.line) return;
    this.left -= dt;
    while (this.left <= 0 && this.at <= this.beats.length) {
      this.at++;
      this.start();
    }
    if (this.at > this.beats.length) this.hush();
  }

  /** Begins the beat it has come to; after the last, a rest. */
  private start() {
    const beat = this.beats[this.at];
    if (!beat) {
      if (this.at === this.beats.length) this.left += STAYS;
      this.hero.say(null);
      return;
    }
    this.left += beat.seconds;
    this.said += beat.letters;
    this.hero.say(beat.sound);
    if (isVowel(beat.sound)) this.voice.chirp(beat.sound!, beat.seconds, this.tune());
  }

  /** His voice dances as he goes, and rises to a question. */
  private tune() {
    const words = this.line!.words,
      ends = words.slice(this.said).search(/[.!?]/),
      asks = ends >= 0 && words[this.said + ends] === "?";
    return 1 + 0.09 * Math.sin(this.said * 1.7) + (asks && ends < 8 ? 0.05 * (8 - ends) : 0) - (!asks && ends >= 0 && ends < 5 ? 0.08 : 0);
  }
}
