/** Episode 2's shots in order. A shot lasts as long as its lines and the quiet
 *  round them; print-plan.mts reads the lines' real lengths. */
export type Camera = "A" | "B" | "C" | "outside" | "card" | "wall";
export interface Shot {
  part: string;
  /** A name for it, where the plan speaks of it: numbers move. */
  key?: string;
  from: Camera;
  /** What one sees at a glance. */
  shows: string;
  /** Files of episode-2/order-final.json, without their folder and ending. */
  lines?: readonly string[];
  /** Seconds without words: action, looks, breaths. */
  quiet: number;
}
const inPart = (part: string, shots: readonly Omit<Shot, "part">[]) =>
  shots.map((shot) => ({ part, ...shot }));

export const SHOTS: readonly Shot[] = [
  ...inPart("Cold open", [
    {
      from: "A",
      shows:
        "Low over the flour: the box shoots left to the red glow, Voltkit hanging on behind, two heel tracks",
      lines: ["ep2-01-voltkit"],
      quiet: 0.75,
    },
    { from: "card", shows: "Red stamp: DO NOT OPEN · EPISODE 2", quiet: 1 },
  ]),
  ...inPart("After closing", [
    {
      from: "outside",
      shows:
        "Evening, the bakery with the cake on its roof, CLOSED on the door; Voltkit pushes it open, one ring",
      quiet: 2.2,
    },
    {
      from: "A",
      shows:
        "Wide: the giant kitchen; three tiny ones tiptoe in from the door, left",
      quiet: 2.2,
    },
    {
      from: "A",
      shows: "Voltkit, box 9 on its head, sweeps one arm out",
      lines: ["ep2-02-voltkit"],
      quiet: 0.4,
    },
    {
      from: "A",
      key: "lamps-go",
      shows:
        "Behind them the lamp by the door fades, then the next; only Pyranda looks, ears down",
      quiet: 1.7,
    },
    {
      from: "A",
      shows: "Pyranda close to Voltkit, holding its tail",
      lines: ["ep2-03-pyranda"],
      quiet: 0.2,
    },
    {
      from: "A",
      shows: "The two walking",
      lines: ["ep2-04-voltkit", "ep2-05-pyranda"],
      quiet: 0.4,
    },
    {
      from: "A",
      shows: "Voltkit stops mid-step; eyes left, right, up; stiff grin",
      lines: ["ep2-06-voltkit"],
      quiet: 1.6,
    },
  ]),
  ...inPart("The shadow", [
    {
      from: "A",
      key: "shadow",
      shows:
        "Chop. Chop. Chop. The horned shadow grows up the wall; three paws link",
      quiet: 3.6,
    },
    {
      from: "A",
      shows: "The three, close; Pyranda whispers",
      lines: ["ep2-07-pyranda"],
      quiet: 0.2,
    },
    {
      from: "A",
      shows: "Mossloth squints and tilts its head",
      lines: ["ep2-08-mossloth"],
      quiet: 0.7,
    },
    {
      from: "A",
      shows:
        "The shadow shrinks; Cindrake marches out from behind the cake, half as tall, up on the bench",
      quiet: 1.9,
    },
    {
      from: "A",
      shows: "Cindrake waves the spoon",
      lines: ["ep2-09-cindrake"],
      quiet: 0.2,
    },
  ]),
  ...inPart("Last door on the left", [
    {
      from: "A",
      shows: "Voltkit, star eyes, chest out",
      lines: ["ep2-10-voltkit"],
      quiet: 0.4,
    },
    {
      from: "A",
      shows: "Cindrake jabs the spoon down the row without looking",
      lines: ["ep2-11-cindrake"],
      quiet: 0.2,
    },
    {
      from: "A",
      shows:
        "The box goes on the bench's edge; Mossloth shuffles up, turns to the dark lamps, its back to the box",
      quiet: 1.6,
    },
    {
      from: "B",
      shows:
        "Over their shoulders: Pyranda's paw counts down the row to the roaring oven",
      quiet: 2.2,
    },
    {
      from: "A",
      shows: "Pyranda, ears flat, a sweat drop",
      lines: ["ep2-12-pyranda"],
      quiet: 0.2,
    },
    {
      from: "A",
      shows: "Cindrake, spoon wide",
      lines: ["ep2-13-cindrake"],
      quiet: 0.1,
    },
    {
      from: "A",
      shows: "It leans in, both arms on the box's end; music dead",
      quiet: 1,
    },
    {
      from: "A",
      key: "first-knock",
      shows: "KNOCK ×4: only the plank at Mossloth's back; all four freeze",
      quiet: 2.7,
    },
    {
      from: "A",
      shows: "Cindrake's face sinks to the box",
      lines: ["ep2-14-cindrake"],
      quiet: 0.9,
    },
  ]),
  ...inPart("The chase and the clue", [
    {
      from: "A",
      shows: "Cindrake snatches the box and bolts left along the bench",
      lines: ["into-the-oven"],
      quiet: 0.2,
    },
    {
      from: "A",
      shows: "Voltkit lunges after it",
      lines: ["not-butter"],
      quiet: 0.2,
    },
    {
      from: "A",
      shows:
        "Pyranda's bag drops on the bench; one chestnut rolls to rest near Mossloth; Pyranda takes one and runs right",
      quiet: 1.6,
    },
    {
      from: "A",
      key: "spark-dart",
      shows:
        "Spark Dart; Cindrake ducks; the flour sack behind it takes it: BOOM",
      quiet: 1.3,
    },
    { from: "A", shows: "All white", quiet: 1.8 },
    {
      from: "A",
      shows:
        "Above: Voltkit white all over, two eyes, sneezes. Below, near: a dent, tiny prints to Mossloth's heel",
      lines: ["choo"],
      quiet: 0.9,
    },
  ]),
  ...inPart("Toward the oven", [
    {
      from: "A",
      shows:
        "Magma Leap from the floor to the bench's middle; it shoves the box left",
      quiet: 1.5,
    },
    {
      from: "A",
      key: "toward-oven",
      shows:
        "Voltkit on the box's back end, heels plowing; the pan whips past Mossloth, one step on",
      lines: ["ep2-15-voltkit"],
      quiet: 0.5,
    },
    {
      from: "A",
      shows: "Mossloth looks left at the box, right at the cake box, and back",
      lines: ["ep2-16-mossloth"],
      quiet: 1.4,
    },
    {
      from: "A",
      shows: "Voltkit, shrill; the glow on its face",
      lines: ["ep2-17-voltkit"],
      quiet: 0.1,
    },
    { from: "A", shows: "Mossloth's arm starts up, far too late", quiet: 0.8 },
    {
      from: "A",
      shows:
        "Pyranda alone at the right end, one chestnut; looks, shuts its eyes, winds up",
      lines: ["sorry"],
      quiet: 1.2,
    },
    {
      from: "A",
      shows:
        "The burning chestnut arcs over everyone; we fly after it, turning until the oven is straight ahead",
      quiet: 1,
    },
    {
      from: "B",
      shows:
        "It bursts before the oven; the air rushes back in and the iron door SLAMS; dark",
      quiet: 1.5,
    },
    {
      from: "B",
      key: "spoon-sticks",
      shows:
        "Looking up: the spoon spins into a ceiling beam and sticks, thunk",
      quiet: 0.6,
    },
    {
      from: "B",
      shows:
        "Voltkit lands in a flour drift; the box turns twice and drops into Pyranda's arms",
      quiet: 1.9,
    },
  ]),
  ...inPart("Still counts", [
    {
      from: "B",
      shows: "Pyranda opens one eye, then the other; its tail glows",
      lines: ["ep2-18-pyranda"],
      quiet: 1.2,
    },
    {
      from: "B",
      key: "last-step",
      shows: "Mossloth takes its last step up beside it and nods",
      lines: ["ep2-19-mossloth"],
      quiet: 0.8,
    },
    {
      from: "B",
      shows:
        "Only now its arm is up; above, the spoon wobbles loose from the beam: Sloth Time catches it",
      quiet: 1.6,
    },
    { from: "B", shows: "Four heads sink with the spoon: clonk", quiet: 2.9 },
  ]),
  ...inPart("Where's the butter?", [
    {
      from: "B",
      shows:
        "Cindrake snatches the spoon, storms up, flame twice as tall; then sniffs",
      lines: ["my-oven"],
      quiet: 0.7,
    },
    {
      from: "B",
      shows:
        "It nibbles the scorched piece, star eyes, sets it on the bare cake like a cherry",
      quiet: 2.3,
    },
    {
      from: "B",
      shows: "Cindrake beams",
      lines: ["ep2-20-cindrake"],
      quiet: 0.2,
    },
    {
      from: "B",
      shows: "Voltkit pats off flour and asks",
      lines: ["ep2-21-voltkit"],
      quiet: 0.2,
    },
    {
      from: "B",
      shows: "Cindrake answers, spoon up",
      lines: ["ep2-22-cindrake"],
      quiet: 0.2,
    },
    {
      from: "B",
      shows: "Voltkit's head turns to Pyranda, very slowly: the sandwich glare",
      lines: ["did-you-eat"],
      quiet: 1.1,
    },
    {
      from: "B",
      shows: "Pyranda lifts the box and sinks behind it: only flat ears",
      lines: ["ep2-23-pyranda"],
      quiet: 0.9,
    },
    {
      from: "B",
      shows:
        "It sets the box on the bench's end beside Mossloth, number to us, and fetches its bag",
      quiet: 2.7,
    },
    {
      from: "B",
      shows: "Cindrake munches",
      lines: ["ep2-24-cindrake"],
      quiet: 0.2,
    },
    {
      from: "B",
      shows: "The music droops; Pyranda, small",
      lines: ["ep2-25-pyranda"],
      quiet: 0.5,
    },
    { from: "B", shows: "Cindrake, chewing", lines: ["polite"], quiet: 0.2 },
  ]),
  ...inPart("Eight ink trails", [
    {
      from: "B",
      shows: "The spoon points past us; three heads turn",
      quiet: 1.3,
    },
    {
      from: "wall",
      shows:
        "Past their backs: eight ink trails down the floured wall, one ends beside the box",
      quiet: 2.8,
    },
    {
      from: "wall",
      shows: "The lamps fade one by one, the last right over them",
      quiet: 2.2,
    },
    {
      from: "B",
      shows:
        "Dark: four pairs of eyes, all three flames (Cindrake's two, Pyranda's tail) down to dull beads that light nothing",
      lines: ["nobody-move", "wasnt-going"],
      quiet: 0.9,
    },
    {
      from: "B",
      shows: "scritch… scritch… a little chalk dust; then nothing",
      quiet: 2.8,
    },
    {
      from: "B",
      shows: "All three flames come back tiny; slowly in on the box: 8",
      quiet: 2.3,
    },
    {
      from: "B",
      shows: "Pyranda stares at the number",
      lines: ["number-eight"],
      quiet: 0.5,
    },
    {
      from: "B",
      shows: "Cindrake, its flame a flicker",
      lines: ["ep2-26-cindrake"],
      quiet: 0.3,
    },
    {
      from: "B",
      shows:
        "Slowly back: the wet smear along the bench to the shut oven; a little in as one pale eye opens in its glass, then back: eye, 8, four backs",
      quiet: 3.6,
    },
    {
      from: "B",
      key: "the-end",
      shows: "Still. Did you see it? → Not the ink. → PART 3 →",
      quiet: 4.2,
    },
  ]),
];

/** Where in the film a named shot is, counted from 1. */
export function numberOf(key: string) {
  const i = SHOTS.findIndex((shot) => shot.key === key);
  if (i < 0) throw new Error(`Episode 2: no shot is called "${key}"`);
  return i + 1;
}
