/** The drawings of a mouth, in the order of the sheet's cells. */
/** From the fifth on only a sheet of four rows has them; elsewhere he smiles. */
export const MOUTHS = { smile: 0, shout: 1, teeth: 2, oh: 3, rest: 4, ajar: 5, glad: 6, firm: 7 } as const;
export type Mouth = keyof typeof MOUTHS;

/** Drawn with the lips together: nothing to open. */
const SHUT = new Set<Mouth>(["rest", "firm", "teeth"]);
const NEARLY_SHUT = 0.12;
/** How fast a mouth closes and opens, per second. */
const CLOSING = 16,
  OPENING = 11;

/** A mouth that closes before it changes its shape, and opens into the next. */
export class MouthMoves {
  readonly drawn = { value: MOUTHS.smile as number };
  /** How far open the drawn mouth is, 0..1. */
  readonly gape = { value: 1 };
  private now: Mouth = "smile";
  private next: Mouth = "smile";

  /** all: the sheet has every mouth; else those it lacks are smiles. */
  constructor(private all: boolean) {}

  to(mouth: Mouth) {
    this.next = this.all || MOUTHS[mouth] < 4 ? mouth : "smile";
  }

  update(dt: number) {
    if (this.now !== this.next) {
      if (!SHUT.has(this.now)) this.gape.value -= dt * CLOSING;
      if (!SHUT.has(this.now) && this.gape.value > NEARLY_SHUT) return;
      this.now = this.next;
      this.drawn.value = MOUTHS[this.now];
      this.gape.value = SHUT.has(this.now) ? 1 : NEARLY_SHUT;
    }
    this.gape.value = Math.min(1, Math.max(NEARLY_SHUT, this.gape.value + dt * OPENING));
  }
}
