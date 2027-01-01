/** Episode 2's shots in order. A shot lasts as long as its lines and the quiet
 *  round them; print-plan.mts reads the lines' real lengths. */
export type Camera = "A" | "B" | "C" | "outside" | "card" | "wall";
export interface Shot {
  part: string;
  /** A name for it, where the plan speaks of it: numbers move. */
  key?: string;
  /** Put in later: "43b" after 43, so that no other number moves. */
  between?: true;
  from: Camera;
  /** What one sees at a glance. */
  shows: string;
  /** Whole in the picture and seen first, above y 1248 (apps write below). */
  about: string;
  /** Files of episode-2/order-final.json, without their folder and ending. */
  lines?: readonly string[];
  /** Seconds without words: action, looks, breaths. Below 0 where a shot ends
   *  in the quiet at the end of its last file. */
  quiet: number;
  /** So many of them before the first word; the rest comes after the last. */
  opens?: number;
  /** So many of them between its two lines. */
  gap?: number;
}
const inPart = (part: string, shots: readonly Omit<Shot, "part">[]) =>
  shots.map((shot) => ({ part, ...shot }));

export const SHOTS: readonly Shot[] = [
  ...inPart("Cold open", [
    {
      from: "A",
      shows:
        "Low over the flour: Cindrake's two arms push the box left to the red glow; Voltkit, its back to the fire, pushes against it and slides, two heel tracks",
      about: "the box, and Voltkit pushing against it",
      lines: ["ep2-01-voltkit"],
      quiet: 0.42,
    },
    {
      from: "card",
      shows: "Red stamp: DO NOT OPEN · EPISODE 2",
      about: "the stamped words",
      quiet: 1,
    },
  ]),
  ...inPart("After closing", [
    {
      from: "outside",
      shows:
        "Evening, the bakery with the cake on its roof, CLOSED on the door; Voltkit pushes it open, one ring",
      about: "the three with the box at the bakery's door",
      quiet: 2,
    },
    {
      from: "A",
      shows:
        "Wide: the giant kitchen; three tiny ones tiptoe in from the door, left",
      about: "three tiny figures in a giant kitchen",
      quiet: 2,
    },
    {
      from: "A",
      shows:
        "From knee height, near: Voltkit, box 9 on its head, sweeps one arm out",
      about: "Voltkit and the 9 on its head",
      lines: ["ep2-02-voltkit"],
      quiet: 0.23,
    },
    {
      from: "A",
      key: "lamps-go",
      shows:
        "Behind them the lamp by the door fades, then the next; only Pyranda looks, ears down",
      about: "the lamps going out, and Pyranda who sees it",
      quiet: 1.7,
    },
    {
      from: "A",
      shows:
        "Pyranda alone, very near; of Voltkit only the end of its tail, in Pyranda’s paw",
      about: "Pyranda's face, its paw on Voltkit's tail",
      lines: ["ep2-03-pyranda"],
      quiet: 0.37,
      opens: 0.3,
    },
    {
      from: "A",
      shows:
        "The two walking, and we with them: the doors go by; Pyranda stops, Voltkit goes on",
      about: "Voltkit and Pyranda, both whole",
      lines: ["ep2-04-voltkit", "ep2-05-pyranda"],
      quiet: 0.47,
      gap: 0.28,
    },
    {
      from: "A",
      shows: "Voltkit stops mid-step; eyes left, right, up; stiff grin",
      about: "Voltkit's stiff grin",
      lines: ["ep2-06-voltkit"],
      quiet: 1.26,
      opens: 1,
    },
  ]),
  ...inPart("The shadow", [
    {
      from: "A",
      key: "shadow",
      shows:
        "Chop. Chop. Chop. The horned shadow grows up the wall; three hold on to each other: a paw round Voltkit's tail, a paw in a paw",
      about: "the horned shadow over the three",
      quiet: 3.3,
    },
    {
      from: "A",
      shows: "The three, close; Pyranda whispers",
      about: "Pyranda's frightened face",
      lines: ["ep2-07-pyranda"],
      quiet: 0.41,
    },
    {
      from: "A",
      shows: "Mossloth squints and tilts its head",
      about: "Mossloth's squint",
      lines: ["ep2-08-mossloth"],
      quiet: 0.78,
      opens: 0.6,
    },
    {
      from: "A",
      shows:
        "The shadow shrinks; Cindrake marches out from behind the cake, half as tall, up on the bench",
      about: "small Cindrake beside the big cake",
      quiet: 1.4,
    },
    {
      from: "A",
      shows: "Cindrake waves the spoon",
      about: "Cindrake and its spoon",
      lines: ["ep2-09-cindrake"],
      quiet: 0.18,
    },
  ]),
  ...inPart("Last door on the left", [
    {
      from: "A",
      shows: "Voltkit, star eyes, chest out",
      about: "Voltkit's star eyes",
      lines: ["ep2-10-voltkit"],
      quiet: 0.12,
    },
    {
      from: "A",
      shows: "Cindrake jabs the spoon down the row without looking",
      about: "the spoon pointing along the row",
      lines: ["ep2-11-cindrake"],
      quiet: 0.08,
    },
    {
      from: "A",
      shows:
        "The box goes on the bench's edge; Mossloth shuffles up, turns to the dark lamps, its back to the box",
      about: "the box against Mossloth's back",
      quiet: 1.3,
    },
    {
      from: "B",
      shows:
        "Over their shoulders: Pyranda's paw counts down the row to the roaring oven",
      about: "the oven at the end of the row, Pyranda's paw",
      quiet: 1.7,
    },
    {
      from: "A",
      shows: "Pyranda, ears flat, a sweat drop",
      about: "Pyranda's sweat drop",
      lines: ["ep2-12-pyranda"],
      quiet: 0.24,
    },
    {
      from: "A",
      shows: "Cindrake, spoon wide",
      about: "Cindrake, spoon wide",
      lines: ["ep2-13-cindrake"],
      quiet: 0.1,
    },
    {
      from: "A",
      shows: "It leans in, both arms on the box's end; music dead",
      about: "Cindrake's arms round the box's end",
      quiet: 1,
    },
    {
      from: "A",
      key: "first-knock",
      shows:
        "KNOCK KNOCK knock knock, each word on the plank smaller than the last: only the plank at Mossloth's back; all four freeze",
      about: "the knocking plank",
      quiet: 2.7,
    },
    {
      from: "A",
      shows: "Cindrake's face sinks to the box",
      about: "Cindrake's face an inch from the 9",
      lines: ["ep2-14-cindrake"],
      quiet: 0.49,
      opens: 0.5,
    },
  ]),
  ...inPart("The chase and the clue", [
    {
      from: "A",
      shows: "Cindrake grabs the box and pushes it off left along the bench",
      about: "Cindrake with the box and its 9; Voltkit too late",
      lines: ["into-the-oven"],
      quiet: 0.02,
      opens: 0.05,
    },
    {
      from: "A",
      shows: "Voltkit lunges after it; Cindrake's back to it",
      about: "Voltkit's lunge",
      lines: ["not-butter"],
      quiet: -0.07,
      opens: 0,
    },
    {
      ...{ from: "A", between: true },
      shows:
        "Near, running on: Cindrake never looks round; one eye goes to the lid, brows down; it answers the box and raps the lid once with its spoon",
      about: "Cindrake's eye on the lid, and its spoon",
      lines: ["butter-would-say"],
      quiet: 0.21,
    },
    {
      from: "A",
      shows:
        "Pyranda's bag drops on the bench; one chestnut rolls to rest near Mossloth, who rocks back a finger, one eye wider: the box it leaned on is gone; Pyranda, afraid, backs away to the right, its eyes on the chase, one chestnut held to its chest",
      about: "the one chestnut that rolls away",
      quiet: 1.3,
    },
    {
      from: "A",
      key: "spark-dart",
      shows:
        "The box catches on a joint: Cindrake puts its head down behind it, eyes shut, and so misses the Spark Dart; the flour sack takes it: BOOM",
      about: "Voltkit's spark on its way to the flour sack",
      quiet: 2.4,
    },
    {
      from: "A",
      shows: "All white; then two eyes open in it, alone, and blink once",
      about: "two eyes in the white",
      quiet: 2.1,
    },
    {
      from: "A",
      shows:
        "Upper third: Voltkit white all over, two eyes, sneezes. Under it, between y 850 and 1248, held 1.2 s: a dent, tiny prints right to Mossloth's heel; Mossloth whole, as white as Voltkit, its two leaves fresh green",
      about: "the dent and the tiny prints; Voltkit white behind",
      lines: ["choo"],
      quiet: 0.96,
      opens: 0.6,
    },
    {
      ...{ from: "A", between: true },
      shows:
        "Low, on the floor before the bench: Cindrake's flame pops out of a flour drift, then its white head; it looks over its white kitchen, then at the box on the bench's edge: the culprit. No prints in this picture",
      about: "Cindrake's eyes, white all over, and the box above it",
      lines: ["very-angry-butter"],
      quiet: 0.69,
      opens: 0.5,
    },
  ]),
  ...inPart("Toward the oven", [
    {
      from: "A",
      shows:
        "Magma Leap from the floor to the bench's middle, flour flying off it; it shoves the box left",
      about: "Cindrake in its leap",
      quiet: 1.1,
    },
    {
      from: "A",
      key: "toward-oven",
      shows:
        'Voltkit glides round to the box\'s left end and holds against it, heels plowing; the box nearly stops. On "Stop the box!" Cindrake opens one eye, scowls at the lid, shuts it and pushes harder',
      about: "Voltkit's heels plowing behind the box",
      lines: ["ep2-15-voltkit"],
      quiet: 0.63,
      opens: 0.6,
    },
    {
      from: "A",
      shows: "Mossloth looks left at the box, right at the cake box, and back",
      about: "Mossloth's eyes between two boxes",
      lines: ["ep2-16-mossloth"],
      quiet: 1.1,
      opens: 1.2,
    },
    {
      from: "A",
      shows:
        "Voltkit's heels meet the bench's end, the fire at its back, shrill; two more shoves, the second with a snort of sparks at the lid",
      about: "Voltkit's shriek, red with the glow",
      lines: ["ep2-17-voltkit"],
      quiet: 0.17,
    },
    {
      from: "A",
      shows:
        "Mossloth, now level with the chestnut bag; its arm starts up, far too late",
      about: "Mossloth's arm, a hand's width up",
      quiet: 0.8,
    },
    {
      from: "A",
      shows:
        'Pyranda alone at the right end, one chestnut; looks, shuts its eyes; its arm goes further back with each "sorry", and lets go on the third',
      about: "Pyranda alone, its last chestnut",
      lines: ["sorry"],
      quiet: 1.22,
      opens: 0.9,
    },
    {
      from: "A",
      shows:
        "The burning chestnut arcs over everyone toward the oven: Voltkit in its mouth, the box, Cindrake's bent back",
      about: "the burning chestnut in the air",
      quiet: 1.1,
    },
    {
      from: "B",
      shows:
        "The box half in the oven's mouth, Voltkit at it; the chestnut bursts and throws both up; the air rushes back in and the iron door SLAMS; dark",
      about: "the blast and the door that slams; Cindrake blown back",
      quiet: 1.4,
    },
    {
      from: "B",
      key: "spoon-sticks",
      shows:
        "Looking up: the spoon spins into a ceiling beam and sticks, thunk",
      about: "the spoon stuck in the beam",
      quiet: 0.8,
    },
    {
      from: "B",
      shows:
        "Voltkit lands in a flour drift; the box turns twice and drops into Pyranda's arms; Mossloth one step behind",
      about: "the box in Pyranda's arms",
      quiet: 1.4,
    },
  ]),
  ...inPart("Still counts", [
    {
      from: "B",
      shows:
        "Pyranda opens one eye, then the other; its tail glows; Mossloth still one step off",
      about: "Pyranda's one open eye",
      lines: ["ep2-18-pyranda"],
      quiet: 0.83,
      opens: 0.8,
    },
    {
      from: "B",
      key: "last-step",
      shows:
        "Mossloth takes its last step up beside it, well past the bag, and nods; Cindrake sits by the sacks, its eyes on its spoon up there",
      about: "Mossloth's nod",
      lines: ["ep2-19-mossloth"],
      quiet: 0.47,
      opens: 0.4,
    },
    {
      from: "B",
      shows:
        "Up at the beam: the spoon rocks twice, slides out and falls out of the picture; a dark, splintered hole stays",
      about: "the spoon that comes out of its hole",
      quiet: 0.9,
    },
    {
      ...{ from: "B", between: true },
      shows:
        "Wide: only now Mossloth's arms are up; a small amber bubble swells from its paws round the falling spoon, which nearly stops: Sloth Time",
      about: "the spoon in the amber bubble, over Mossloth's paws",
      quiet: 1.1,
    },
    {
      from: "B",
      shows:
        "The bubble sinks with the spoon in it, four heads with it; it goes a hand's width over the floor: clonk; Cindrake gets up and sets off to it, and Voltkit makes room",
      about: "the spoon in its bubble before four faces",
      quiet: 2.5,
    },
    {
      ...{ from: "outside", between: true },
      shows:
        "The bakery's roof from the street, later, nobody there; its chimney hiccups one round puff of flour, that sinks over the tiles",
      about: "the puff over the chimney",
      quiet: 1,
    },
  ]),
  ...inPart("Where's the butter?", [
    {
      from: "B",
      shows:
        "Cindrake snatches the spoon, storms up, flame twice as tall; then sniffs",
      about: "Cindrake's tall flame",
      lines: ["my-oven"],
      quiet: 0.74,
    },
    {
      from: "B",
      shows:
        "It nibbles the scorched piece, star eyes, sets it on the bare cake like a cherry",
      about: "the piece of chestnut on the cake",
      quiet: 4.1,
    },
    {
      from: "B",
      shows:
        "Cindrake beams; far behind it, soft, one thin dark line creeps down the white wall",
      about: "Cindrake's beaming face",
      lines: ["ep2-20-cindrake"],
      quiet: 0.25,
    },
    {
      from: "B",
      shows: "Voltkit pats off flour and asks",
      about: "Voltkit's question, half white",
      lines: ["ep2-21-voltkit"],
      quiet: 0.16,
    },
    {
      from: "B",
      shows: "Cindrake answers, spoon up; the line behind it is longer",
      about: "Cindrake, spoon up",
      lines: ["ep2-22-cindrake"],
      quiet: 0.07,
    },
    {
      from: "B",
      shows: "Voltkit's head turns to Pyranda, very slowly: the sandwich glare",
      about: "Voltkit's glare",
      lines: ["did-you-eat"],
      quiet: 0.85,
      opens: 0.9,
    },
    {
      from: "B",
      shows: "Pyranda lifts the box and sinks behind it: only flat ears",
      about: "two flat ears over the box",
      lines: ["ep2-23-pyranda"],
      quiet: 0.51,
      opens: 0.38,
    },
    {
      from: "B",
      shows:
        "It sets the box on the bench's end beside Mossloth, number to us, and fetches its bag",
      about: "the 9 beside Mossloth's back",
      quiet: 2.1,
    },
    {
      from: "B",
      shows:
        "Cindrake's spoon comes from the small cake, a bite, and it munches; behind it there are two lines now",
      about: "Cindrake munching",
      lines: ["ep2-24-cindrake"],
      quiet: 0.46,
      opens: 0.7,
    },
    {
      from: "B",
      shows: "The music droops; Pyranda, small",
      about: "Pyranda, small",
      lines: ["ep2-25-pyranda"],
      quiet: 0.51,
      opens: 0.3,
    },
    {
      from: "B",
      shows: "Cindrake, chewing",
      about: "Cindrake, chewing",
      lines: ["polite"],
      quiet: 1.89,
    },
  ]),
  ...inPart("Eight ink trails", [
    {
      from: "B",
      shows:
        "Cindrake stares up past us, a cheek full; one after the other three heads turn",
      about: "Cindrake's stare",
      quiet: 1.75,
    },
    {
      from: "wall",
      shows:
        "Past their backs: eight ink trails down the floured wall, the one that ends beside the box still running",
      about: "the ink on the white wall",
      quiet: 2.6,
    },
    {
      from: "wall",
      shows: "The lamps fade one by one, the last right over them",
      about: "the last lamp",
      quiet: 2.9,
    },
    {
      from: "B",
      shows:
        "Dark: four pairs of eyes, all three flames (Cindrake's two, Pyranda's tail) down to dull beads that light nothing",
      about: "four pairs of eyes",
      lines: ["nobody-move", "wasnt-going"],
      quiet: 2.6,
      opens: 1.55,
      gap: 0.6,
    },
    {
      from: "B",
      shows:
        "scritch… low, by the box: three pairs of eyes slide toward it, Mossloth's stay. scritch… the three look at each other: not you? Then nothing",
      about: "three pairs of eyes on one spot",
      quiet: 3.1,
    },
    {
      from: "B",
      shows:
        "The three flames come back tiny, then the lamp over the box, and only that one: 8; slowly in",
      about: "the 8",
      quiet: 2.4,
    },
    {
      from: "B",
      shows: "Pyranda stares at the number",
      about: "Pyranda's eyes on the 8",
      lines: ["number-eight"],
      quiet: 0.63,
      opens: 0.4,
    },
    {
      from: "B",
      shows: "Cindrake, its flame a flicker",
      about: "Cindrake's tiny flame",
      lines: ["ep2-26-cindrake"],
      quiet: 0.37,
      opens: 0.3,
    },
    {
      from: "B",
      shows:
        "Slowly back; lamp after lamp comes on away from us, each shows more of the wet smear; the last, over the oven, stays dead. A little in as one pink eye opens in its glass, then back: eye, 8, four backs",
      about: "the eye in the oven's glass, and the 8",
      quiet: 4.3,
    },
    {
      from: "B",
      key: "the-end",
      shows: "Still. Did you see it? → Not the ink. → PART 3 →",
      about: "the eye and the 8",
      quiet: 7.98,
    },
  ]),
];

/** Each shot's number, counted from 1; one put in between is half a number on:
 *  43.5 is "43b". */
export const NUMBERS: readonly number[] = SHOTS.reduce<number[]>(
  (all, { between }) => {
    const last = Math.floor(all.at(-1) ?? 0);
    return [...all, last + (between ? 0.5 : 1)];
  },
  [],
);
/** As it is written, and read again. */
export const labelOf = (number: number) =>
  Number.isInteger(number) ? `${number}` : `${Math.floor(number)}b`;
export const numberFrom = (label: string) =>
  label.endsWith("b") ? Number(label.slice(0, -1)) + 0.5 : Number(label);
/** The number of a named shot. */
export function numberOf(key: string) {
  const i = SHOTS.findIndex((shot) => shot.key === key);
  if (i < 0) throw new Error(`Episode 2: no shot is called "${key}"`);
  return NUMBERS[i];
}
