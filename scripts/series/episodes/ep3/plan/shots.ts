/**
 * Episode 3's shots in order. A shot lasts as long as its lines and the quiet
 * round them; print-plan.mts reads the lines' real lengths. Places are the
 * ones of ../roof-map.ts.
 */
/** facing: from the front, at the parapet · along: past the right end, down
 *  the roof to the elevator · close: from the front, near. */
export type Camera = "facing" | "along" | "close" | "card";
export type Light =
  "neon" | "white-out" | "going-dark" | "flame" | "dawn" | "card";
/** What the Blender puppet works out before it is drawn. */
export type Pose =
  | "flies-backward"
  | "crawls"
  | "keyhole"
  | "hangs-on-tail"
  | "run-on-the-spot"
  | "huddle"
  | "sits-box-between"
  | "asleep-on-tail"
  | "gives-the-box"
  | "arm-palm-up"
  | "arms-round-pipe";
export interface Shot {
  part: string;
  /** A name for it, where the plan speaks of it: numbers move. */
  key?: string;
  from: Camera;
  /** A breath between two shots (../scenery/), numbered after the one before
   *  it (2b), so that the others keep their numbers. */
  scenery?: boolean;
  /** Put in before the next one (18a) or after the last (26b), for the same
   *  reason. */
  before?: boolean;
  after?: boolean;
  /** So many before it are out of the film, for the same reason. */
  skips?: number;
  /** What it stands before: the middle of the picture, along the roof. */
  at: number;
  /** How many units of the roof the picture is wide, at the subject. */
  wide: number;
  /** What happens, at a glance. */
  shows: string;
  /** Who is in the picture, and where in it. */
  frame: string;
  /** What the eye must find first. */
  subject: string;
  light: Light;
  sound: string;
  pose?: Pose;
  /** Files of episode-3/order-final.json, without folder and ending. */
  lines?: readonly string[];
  /** It says a line that another shot says too, as the script asks. */
  again?: boolean;
  /** Seconds without words: action, looks, breaths. */
  quiet: number;
}
const inPart = (
  part: string,
  light: Light,
  shots: readonly (Omit<Shot, "part" | "light"> & { light?: Light })[],
): Shot[] => shots.map((shot) => ({ part, light, ...shot }));

export const SHOTS: readonly Shot[] = [
  ...inPart("Cold open", "neon", [
    {
      ...{ key: "cold-open", from: "facing", at: -0.46, wide: 3.25 },
      shows:
        "The striped tail spins and a blue wire pulls Voltkit, hugging the box, backward onto it: THUNK. It pushes off with both feet, the coat stretches, and it is back. Coilemur comes up beside it, overjoyed",
      frame:
        "Whole from the first frame, the 8 on the box to us and readable at once: Voltkit left of the middle, Coilemur right before the tank, its tail toward Voltkit; the neon cat whole, over them on the left",
      subject: "Voltkit's open mouth",
      sound:
        "Rain; the neon hums, very faint, on the tune's last note, from here until it dies; the tail spins, the wire sings; THUNK in fur; the goggles click onto it; a smaller thunk as it is back",
      pose: "flies-backward",
      lines: ["ep3-01-coilemur"],
      quiet: 1.91,
    },
    {
      ...{ key: "name-card", from: "card", at: 0, wide: 0, light: "card" },
      shows: "Red stamp: DO NOT OPEN · EPISODE 3",
      ...{ frame: "The stamp alone", subject: "The stamp" },
      sound: "The stamp",
      quiet: 1,
    },
  ]),
  ...inPart("Forty floors", "neon", [
    {
      ...{ key: "forty-floors", from: "card", scenery: true, at: 0, wide: 0 },
      shows:
        "Up along the tower's stairwell in the rain: Voltkit climbs behind the lit windows with the box on its head, seen from the side, to the left, to the right, tired; on the third landing it stops, turns to the window, leans on the sill and breathes out for long",
      frame:
        "Three large stairwell windows, the top one under the neon's glow; Voltkit from the chest up, in profile while it climbs, a third of the picture wide; no glass elevator and no shaft",
      subject: "Voltkit's tired face under the box",
      sound:
        "Rain on a street, far traffic; its wet steps, heavier each floor; one long tired breath; the bang is the next shot's",
      quiet: 3.3,
    },
    {
      ...{ key: "whole-roof", from: "facing", at: -3.75, wide: 3.5 },
      shows:
        "The roof in the rain under the neon cat; the stairs' door bangs open, Voltkit leaps out, box 8 on its head, arms up; then it breathes hard and looks back for the others",
      frame:
        "Stairs' house left, cat and RAMEN above, tank at the right edge; Voltkit left of the middle",
      subject: "Voltkit in the lit doorway",
      sound: "Rain, city far below; the door bangs; the walking tune, tired",
      lines: ["ep3-n4-voltkit-made-it-1"],
      quiet: 1,
    },
    {
      ...{ key: "last-steps", from: "close", at: -4.72, wide: 1.95 },
      after: true,
      shows:
        "The open doorway is black and empty. Voltkit blinks, leans in. Then a hat's beak and two ears rise over the sill, sink, rise higher; one mitt slaps onto the sill, then the other; Pyranda's face comes up into the lamp's light, hangs there, and falls out over it",
      frame: "The doorway left and in the middle, Voltkit right, looking in",
      subject: "The black over the sill, then what rises there",
      sound:
        "The tune runs down over the empty doorway; steps and a wheeze from below, nearer",
      quiet: 4.9,
    },
    {
      ...{ from: "close", at: -4.42, wide: 2.8 },
      shows: "Pyranda crawls out flat on its belly, dragging the bag",
      frame:
        "Pyranda along the foot of the picture, whole; Voltkit's legs stay out: it bounces beside it, whole",
      subject: "Pyranda's face, tongue out",
      sound: "The bag drags, four pulls",
      pose: "crawls",
      lines: ["ep3-02-pyranda"],
      quiet: 0.32,
    },
    {
      ...{ key: "dark-stairs", from: "close", at: -5, wide: 2 },
      shows:
        "Past Pyranda's shoulder: the stairs' rail going down into black; far below, a drip",
      frame:
        "Pyranda from behind, right; the open doorway left, seen from the right",
      subject: "The black at the foot of the steps",
      sound:
        "The stairwell's hollow air; the walking tune loses its low string, then its last note; one drip cuts it",
      lines: ["ep3-n1-pyranda-follow"],
      quiet: 0.87,
    },
    {
      ...{ from: "close", at: -4.55, wide: 2.6 },
      shows: "Voltkit answers without turning round",
      frame: "Voltkit right, facing us; Pyranda left, on its knees",
      subject: "Voltkit's grin",
      sound: "Rain",
      lines: ["ep3-n2-voltkit-forty"],
      quiet: 0.14,
    },
    {
      ...{ from: "close", at: -4.95, wide: 1.9 },
      shows: "Pyranda looks at the stairs, at Voltkit, at its shaking legs",
      frame: "Pyranda in the middle, the dark doorway behind it",
      subject: "Pyranda's eyes",
      sound: "Nothing but rain before the line",
      lines: ["ep3-n3-pyranda-we-did"],
      quiet: 1.55,
    },
    {
      ...{ from: "close", at: -4.3, wide: 2.6 },
      shows:
        "Voltkit puts its hip to the open leaf, walks the door round, one last bump, the click; both breathe out, and Voltkit sees something over to the right",
      frame: "Voltkit before the door, Pyranda right",
      subject: "The hip on the door",
      sound: "The door swings, heavy, and clicks shut; two breaths",
      quiet: 3.4,
    },
    {
      ...{ key: "over-to-the-door", from: "close", at: 6.5, wide: 4.9 },
      after: true,
      shows:
        "The two walk along the roof to the right, and the other door, under its lamp, comes into the picture before them",
      frame: "Voltkit ahead, Pyranda after it; at the end the iron door, right",
      subject: "The door they walk to",
      sound: "Small steps in the wet",
      quiet: 2.2,
    },
    {
      ...{ key: "keyhole", from: "close", at: 8.42, wide: 2.4 },
      shows: "At the iron door: Voltkit leans to the keyhole, one eye shut",
      frame:
        "The door in the middle, Voltkit before its right half, facing left, box on its head; the bell on the wall, left",
      subject: "Voltkit's eye at the keyhole",
      sound: "The tune tries again; keyhole squeak",
      pose: "keyhole",
      lines: ["ep3-03-voltkit"],
      quiet: 0.3,
    },
    {
      ...{ key: "elevator-opens", from: "along", at: -7.6, wide: 3.6 },
      shows:
        "DING: both jump; the glass elevator opens, Mossloth stands in it, bone-dry, and takes one slow step",
      frame:
        "The lit elevator in the middle; Voltkit left and Pyranda right of it, from behind, off the ground",
      subject: "Mossloth in the light",
      sound: "Elevator bell and doors; the tune stops; one slow step",
      quiet: 3,
    },
    {
      ...{ from: "close", at: 7.66, wide: 2.6 },
      shows: "Pyranda, mitts in the air, dripping",
      frame: "Pyranda in the middle, Voltkit behind it",
      subject: "Pyranda's open mouth",
      sound: "Rain",
      lines: ["ep3-04-pyranda"],
      quiet: 0.4,
    },
    {
      ...{ from: "along", at: -7.3, wide: 1.9 },
      shows: "Mossloth blinks once",
      frame: "Mossloth in the middle, the glass behind it",
      subject: "Mossloth's face",
      sound: "Rain",
      lines: ["ep3-05-mossloth"],
      quiet: 0.32,
    },
  ]),
  ...inPart("Visitors!", "neon", [
    {
      ...{ from: "close", at: 7.84, wide: 3.5 },
      shows:
        "Voltkit taps the bell; crash, scurry; the iron door swings open, Coilemur bounces out, and its very long tail after it",
      frame:
        "Door right, Voltkit and Pyranda before it, Mossloth just arriving left",
      subject: "Coilemur in the warm doorway",
      sound:
        "Doorbell; clatter; feet; Coilemur's toy piano: too fast, too happy, a hair out of tune",
      quiet: 1.9,
    },
    {
      ...{ from: "close", at: 8.75, wide: 1.6 },
      shows:
        "Coilemur beams from foot to foot, its tail over its head wagging in long waves; one still beat on stays",
      frame: "Coilemur in the middle, its tail beside it",
      subject: "The huge shining eyes",
      sound: "The toy piano",
      lines: ["ep3-06-coilemur"],
      quiet: 0.05,
    },
    {
      ...{ key: "three-clinks", from: "close", at: 8.6, wide: 2.2 },
      shows:
        "Indoors, a spoon trembles, flies off the shelf by itself and clinks onto the tail; an umbrella; a bucket. The tail dips under each, more every time",
      frame:
        "From inside, over the shelf: Coilemur's back at the left, its tail in the middle; outside in the rain, three faces that follow each thing",
      subject: "What flies to the tail",
      sound:
        "Three clinks, each lower and louder: a spoon, an umbrella, a bucket",
      quiet: 2.4,
    },
    {
      ...{ from: "close", at: 7.5, wide: 2.5 },
      shows:
        "Pyranda looks at the bucket, at Coilemur, at the bucket, takes a step back into Mossloth, and swallows",
      frame: "Pyranda in the middle, Mossloth left, Voltkit right, all whole",
      subject: "Pyranda's worried eyes",
      sound: "The tune goes on, alone",
      lines: ["ep3-07-pyranda"],
      quiet: 0.39,
    },
    {
      ...{ from: "close", at: 8.75, wide: 1.8 },
      shows:
        "Coilemur tilts its head; the camera goes slowly in, 1.9 to 1.5 wide, and rests; the tip of its tail starts to turn, faster and faster",
      frame: "Coilemur right of the middle, all of its tail left of it",
      subject: "The sweet, blank smile",
      sound: "The tail begins to hum",
      lines: ["ep3-08-coilemur"],
      quiet: 0.25,
    },
    {
      ...{
        key: "iron-tells",
        from: "close",
        at: 7.5,
        wide: 1.05,
        before: true,
      },
      shows:
        "Voltkit is wearing iron: its goggles tremble and creep to the right, the nails of the box come up one after the other and lean out, its eyes go after them, and the box moves too",
      frame: "Voltkit's forehead and the box on it, nothing else",
      subject: "The goggles, then the nails",
      sound: "The spin goes on; the goggles rattle, four nails tick",
      quiet: 1.2,
    },
    {
      ...{ key: "electromagnet", from: "facing", at: 7.62, wide: 3.4 },
      shows:
        "The tail stands straight and spins: the box slides off Voltkit's head, Voltkit grabs it, turns away and digs its heels in; it slides all the same, two bright lines in the wet; the bell comes off the wall, clink; its feet leave the floor: THUNK",
      frame:
        "Coilemur right, its tail whole, Voltkit left of it, Pyranda at the left edge, watching",
      subject: "Voltkit, who loses",
      sound: "Spin, the bell's clunk, heels in the wet, THUNK; tune stops",
      pose: "hangs-on-tail",
      quiet: 2.2,
    },
    {
      ...{ from: "close", at: 7.9, wide: 2 },
      shows:
        "It pushes off with both feet, gets a mitt's length away, the tail bends after it, and it is back",
      frame:
        "From Voltkit to the right, until all of the tail behind it is in the picture, and whose it is",
      subject: "Voltkit's face",
      sound: "Rain",
      pose: "hangs-on-tail",
      lines: ["ep3-09-voltkit"],
      quiet: 0.35,
    },
    {
      ...{ from: "close", at: 8.2, wide: 2.7 },
      shows: "Coilemur lifts both mitts: empty",
      frame: "Coilemur right, Voltkit on the tail left",
      subject: "Two empty mitts",
      sound: "Half a second of nothing after the line",
      lines: ["ep3-10-coilemur"],
      quiet: 0.13,
    },
  ]),
  ...inPart("Stay forever", "neon", [
    {
      ...{ from: "close", at: 8.2, wide: 2.25 },
      shows: "The tail swings round with Voltkit on it; Coilemur reads the tag",
      frame: "Coilemur right, box and tag in the middle, Voltkit left",
      subject: "The tag",
      sound: "Rain",
      pose: "hangs-on-tail",
      lines: ["ep3-11-coilemur"],
      quiet: 0.35,
    },
    {
      ...{ from: "facing", at: 7.5, wide: 4 },
      shows: "Pyranda, both mitts up",
      frame:
        "Everybody: Mossloth, Pyranda before it, Voltkit on the tail, Coilemur right",
      subject: "Pyranda's mitts",
      sound: "Rain",
      lines: ["ep3-12-pyranda"],
      quiet: 0.35,
    },
    {
      ...{ from: "close", at: 8.75, wide: 1.45 },
      shows: "Coilemur thinks. One beat. Two. Its whole face lights up",
      frame: "Coilemur in the middle",
      subject: "Its eyes",
      sound:
        "Two beats of rain; on FOREVER the toy piano's last note stays on, and a half step joins it",
      lines: ["ep3-13-coilemur"],
      quiet: 1.2,
    },
    {
      ...{ from: "close", at: 7.76, wide: 3.3 },
      shows:
        "Voltkit and Pyranda look at each other; Voltkit whispers: Run. Pyranda nods, and both look at the stairs",
      frame: "Pyranda left, Voltkit right, on the tail",
      subject: "Voltkit's mouth",
      sound: "The two notes stop dead on: Run.",
      lines: ["ep3-n5-voltkit-run-1"],
      quiet: 0.92,
    },
  ]),
  ...inPart("Run, back. Run, back.", "neon", [
    {
      ...{ key: "run-1", from: "facing", at: 1.6, wide: 4.2 },
      shows:
        "Voltkit pops free and shoots off left; the wire snaps out by itself; the camera runs along past tank and cat",
      frame:
        "Voltkit whole, left of the middle, the wire behind it to the right; Pyranda and Mossloth are passed on the way",
      subject: "Voltkit, the box on its head",
      sound: "Theme at full speed; glide sparks; the wire pays out, higher",
      quiet: 1.7,
    },
    {
      ...{ key: "handle", from: "close", at: -4.5, wide: 1.9 },
      shows: "A hair from the handle, running on the spot; the wire is taut",
      frame: "The stairs' door left, Voltkit in the middle",
      subject: "The gap between mitt and handle",
      sound: "One note, climbing",
      pose: "run-on-the-spot",
      quiet: 1.2,
    },
    {
      ...{ key: "winds-in", from: "close", at: -0.24, wide: 1.35 },
      after: true,
      shows:
        "The tail alone, the taut wire at its tip: it turns, the stripes run, it winds the wire in. Its owner is surprised, and then smiles",
      frame:
        "The tail in the middle; half of Coilemur's face at the right edge",
      subject: "The tip of the tail",
      sound: "The tail spins, higher and higher",
      quiet: 0.9,
    },
    {
      ...{ key: "back-1", from: "facing", at: -0.23, wide: 2.8 },
      shows:
        "TWANG: backward past the cat; THUNK; Coilemur pats its head dry (the cold open's own end)",
      frame: "As in the cold open; Coilemur holds a towel",
      subject: "Voltkit's flat face, then Coilemur's joy",
      sound: "TWANG kills the theme; THUNK; towel",
      pose: "flies-backward",
      lines: ["ep3-01-coilemur"],
      again: true,
      quiet: 1.1,
    },
  ]),
  ...inPart("Short circuit", "neon", [
    {
      skips: 2,
      ...{ from: "close", at: 7, wide: 2.6 },
      shows:
        "Pyranda strews Hot Coals; Coilemur hops from foot to foot in tears of joy, and every hop shakes Voltkit on its tail",
      frame: "Coilemur in the middle, Voltkit on its tail left, Pyranda right",
      subject: "Coilemur's hopping feet and beaming face",
      sound: "Coals hiss; hops",
      lines: ["ep3-15-coilemur"],
      quiet: 0.25,
    },
    {
      ...{ key: "run-3", from: "facing", at: -0.6, wide: 3.8 },
      shows:
        "Off the tail: along the parapet under the cat; the rail glows blue underfoot; it skids, looks down",
      frame:
        "The cat above, the city behind; Voltkit whole on the rail, in the middle",
      subject: "Voltkit's feet on the blue rail",
      sound: "Theme, faster still; the rail hums",
      quiet: 1.3,
    },
    {
      ...{ key: "zap", from: "close", at: -0.6, wide: 2.2 },
      shows:
        "ZAP, one swell of blue light, no flicker: a round ball of fur; the box pops loose, off to the right",
      frame: "The puffball in the middle, the cat's ring above it",
      subject: "The puffball's two round eyes",
      sound: "ZAP; fur: poof",
      quiet: 1.1,
    },
    {
      ...{ from: "close", at: 7, wide: 2.2 },
      shows:
        "Clunk: the box on the tail; TWANG: the puffball beside it; Coilemur puts a birthday hat on top",
      frame: "Coilemur right, the puffball left, the box between on the tail",
      subject: "The striped hat",
      sound: "Clunk; TWANG; hat elastic",
      lines: ["ep3-14-coilemur"],
      quiet: 0.92,
    },
    {
      ...{ key: "lance", from: "facing", at: 3.2, wide: 6.6 },
      shows:
        "Voltkit fires Static Lance at the wire: it runs into the tail and up in one arc into the cat; one white glow swells and fades, once",
      frame: "The two at the right, the cat at the left, the arc between",
      subject: "The arc",
      light: "white-out",
      sound: "The bolt; the hum swells",
      quiet: 1.5,
    },
    {
      ...{ key: "blackout", from: "facing", at: -0.9, wide: 7 },
      shows:
        "The cat goes black; RAMEN; OPEN 24H; the lamps; the house across; row after row to the horizon; then only rain",
      frame:
        "The camera is dead still. Each sign's mirror on the wet floor dies in the same frame as the sign; the gaps between the rows grow longer toward the horizon. Signs in the upper half, the city behind; Voltkit's bead and Pyranda's tail flame at the foot: the bead goes dim, the flame shrinks to a bead; neither goes out",
      subject: "The edge of the dark, going away from us",
      light: "going-dark",
      sound:
        "No music. The neon hum slides down and dies; one clack a row, each farther and lower; then a whole second of rain alone, nearer than before",
      quiet: 2.3,
    },
    {
      ...{ from: "close", at: 7, wide: 1.8 },
      shows:
        "A dim blue shape, the hat slipping sideways; its bead comes back, faint",
      frame: "Voltkit in the middle; Coilemur an outline behind it",
      subject: "Two eyes in the dark",
      light: "going-dark",
      sound: "Rain alone",
      lines: ["ep3-16-voltkit"],
      quiet: 0.7,
    },
  ]),
  ...inPart("Five shadows", "flame", [
    {
      ...{ from: "facing", at: 6.1, wide: 3.4 },
      shows:
        "The bead at Pyranda's tail tip grows back into a flame, the one warm light; the four round it, Coilemur on the folded quilt, its chin and both mitts on the box before it",
      frame:
        "Left to right: Mossloth standing behind, Voltkit, Coilemur, Pyranda; Mossloth's back half to us, plainly bare: no leaves; the vent pipe is out of the picture",
      subject: "The small flame",
      sound: "Rain, closer; one low note; the ink tune's first bow, half heard",
      pose: "huddle",
      quiet: 1.9,
    },
    {
      ...{ key: "five-shadows", from: "facing", at: 5.75, wide: 4.9 },
      shows:
        "The wall alone: four big shadows sway; the fifth, high and apart at the left, does not",
      frame:
        "Bricks only, no pipe and no shadow of one; all five in the upper half; the fifth clear of everything for the whole shot, y 850 to 1248",
      subject: "The still one",
      sound:
        "The low note goes on; the ink tune's second bow; the rain a little thinner; NO accent on the fifth shadow",
      quiet: 2.3,
    },
    {
      ...{ key: "drop", from: "facing", at: 6.1, wide: 3.4 },
      shows:
        "Something wet slides along the rain pipe overhead and stops; one thick drop falls in a puddle; three look up",
      frame:
        "The four as before, Mossloth's bare back to us; the rain pipe at the top of the wall",
      subject: "The drop, then three lifted faces",
      sound:
        "The slither, much too slow, right to left; it stops, and the low note and the ink tune stop with it; 0.4 s of nothing; one thick drop",
      pose: "huddle",
      quiet: 1.7,
    },
    {
      ...{ from: "close", at: 6.5, wide: 1.7 },
      shows: "Coilemur looks only at the box; its tail lies limp",
      frame:
        "From 6 degrees above: Coilemur's chin over the box's lid, both flat mitts on it, both shoulders in sight, the limp tail a long line on the wet floor. Still camera",
      subject: "Coilemur's lowered eyes",
      sound: "Bare rain, no music",
      lines: ["ep3-17-coilemur"],
      quiet: 0.2,
    },
  ]),
  ...inPart("It said hi", "flame", [
    {
      // (41, the scratching, is in 42 now.)
      skips: 1,
      ...{ key: "sits-down", from: "facing", at: 6.1, wide: 3 },
      shows:
        "Nobody knows what to say: Voltkit scratches under its hat, its tail's tip on the floor with it. Mossloth goes by before it and sits down; Coilemur lifts its head only then, and pushes the box aside",
      frame: "Mossloth passes in front, then left of the box; y 850 to 1248",
      subject: "Mossloth settling",
      sound: "Slow steps; no music; the box pushed",
      pose: "sits-box-between",
      quiet: 2.2,
    },
    {
      ...{ key: "knock", from: "close", at: 6, wide: 1.7 },
      shows:
        "KNOCK. KNOCK-KNOCK: only the plank at Mossloth's side; the lid never moves",
      frame: "The box, 8 to us, between Mossloth left and Coilemur right",
      subject: "The plank",
      sound: "Half a second of nothing; the knocks; nothing",
      pose: "sits-box-between",
      quiet: 1.9,
    },
    {
      ...{ from: "close", at: 6.1, wide: 1.9 },
      shows:
        "Coilemur in awe, its ear on the wood, its tail's tip slowly round the box's foot; Mossloth pats the lid",
      frame: "Mossloth left, the box, Coilemur right",
      subject: "Coilemur's face, then Mossloth's",
      sound: "Rain, softer",
      lines: ["ep3-18-coilemur", "ep3-19-mossloth"],
      quiet: 0.01,
    },
    {
      ...{ from: "close", at: 6.7, wide: 2 },
      shows:
        "Pyranda weighs its biggest chestnut, draws it back a little, and holds it out in both mitts",
      frame: "Coilemur left, Pyranda right",
      subject: "The chestnut",
      sound: "Four warm plucked notes, in the rhythm of the knocks",
      quiet: 2,
    },
    {
      ...{ from: "facing", at: 6, wide: 3.2 },
      shows:
        "Coilemur asks, its tail quite still. Voltkit alone still stands, foot tapping; it looks at that tail, gives in, sits down; the tip comes along the floor and lies down on its feet",
      frame: "Voltkit left, whole; the three sitting, right",
      subject: "Coilemur, then Voltkit, then the tail's tip",
      sound: "The foot taps, stops",
      lines: ["ep3-n6-coilemur-stay-0", "ep3-n7-voltkit-fine-five-0"],
      quiet: 0.71,
    },
    {
      ...{ key: "asleep", from: "facing", at: 6.22, wide: 2.62 },
      shows:
        "SMASH CUT: all asleep under one blanket; Voltkit hugs the tail; Pyranda on guard, bolt upright, eyes shut",
      frame:
        "The box before them, left, below their chins. Left to right: Mossloth, Coilemur, Voltkit on the tail, Pyranda upright",
      subject: "Pyranda's bubble",
      sound: "Music box; two snores that answer each other; drips",
      pose: "asleep-on-tail",
      quiet: 2.1,
    },
  ]),
  ...inPart("Number seven", "dawn", [
    {
      ...{ key: "the-night-passes", from: "card", scenery: true },
      ...{ at: 0, wide: 0, light: "going-dark" },
      shows:
        "Up past the dark neon cat: the clouds go, the moon crosses the sky; that turns gray, then pink; the far houses' windows come back row by row, and the cat at last",
      frame: "Nobody; no box, no wall, no pipe; houses only along the bottom",
      subject: "The moon, then the windows, then the cat",
      sound:
        "The music box goes on, slower; the rain thins to nothing; a light wind; clack, nearer and nearer",
      quiet: 2.4,
    },
    {
      // (48, the rows coming back, is in 47b now.)
      skips: 1,
      ...{ key: "seven", from: "facing", at: 6.3, wide: 2.9 },
      shows:
        "The same picture by day, and on the box a 7. Pyranda's bubble pops; its eyes pass over the box, content, stop, and go back; it scurries behind the box and counts",
      frame: "As in 47: the box left, its 7 free all the time",
      subject: "The 7, then Pyranda who finds it",
      sound:
        "The bubble pops; the music box has wound down, its last note missing",
      quiet: 3.6,
    },
    {
      ...{ from: "close", at: 6.7, wide: 2 },
      shows:
        "Pyranda, both mitts out, that come together at ONCE; Mossloth opens one eye",
      frame: "Pyranda right, Mossloth left, the 7 between",
      subject: "Pyranda's face, then the one eye",
      sound: "Dawn",
      lines: ["ep3-21-pyranda", "ep3-22-mossloth"],
      quiet: 0.05,
    },
    {
      ...{ from: "facing", at: 7, wide: 3 },
      shows:
        "All up but Voltkit, asleep on the tail. Coilemur breathes in and shakes it once: bucket, umbrella, spoon, bell tumble down, and Voltkit on its seat; it asks with one eye open. Nobody answers",
      frame: "Coilemur right, Voltkit left, the box between",
      subject: "The falling things, then Voltkit",
      sound: "Four things clatter, a plop",
      lines: ["ep3-n8-voltkit-minutes-yet-0"],
      quiet: 0.61,
    },
    {
      ...{ from: "close", at: 7, wide: 2 },
      shows: "It hands the box back, smiling, eyes wet",
      frame: "Voltkit left, the box between, Coilemur right",
      subject: "Coilemur's wet eyes",
      sound: "The warm notes again",
      pose: "gives-the-box",
      lines: ["ep3-23-coilemur"],
      quiet: 0.1,
    },
    {
      ...{ from: "close", at: 6.7, wide: 1.9 },
      shows: "Voltkit looks at the crumpled hat, and puts it back on",
      frame: "Voltkit in the middle, the box beside it",
      subject: "The hat",
      sound: "Hat elastic",
      lines: ["ep3-n9-voltkit-ten-0"],
      quiet: 0.6,
    },
    {
      ...{ from: "close", at: 7.4, wide: 2.2 },
      shows:
        "The striped tail lifts, wave after wave, straight up like an exclamation point; its tip trembles",
      frame: "Coilemur in the middle, the whole tail over it",
      subject: "The tail",
      sound: "One bright note",
      quiet: 1.3,
    },
  ]),
  ...inPart("The second visitor", "dawn", [
    {
      ...{ from: "along", at: -7.6, wide: 3.4 },
      shows:
        "DING: Voltkit in the glass elevator with the 7 to us; all three wave; the cab sinks past the edge",
      frame:
        "The three in the glass from the front, the camera level; Coilemur from behind, right, waving. Cut to the badge before the cab has sunk 0.15 of a champion, the 7 held at least 0.8 s before that",
      subject: "The 7 behind the glass",
      sound: "Bell, doors, motor sinking; the goodbye phrase",
      quiet: 2.3,
    },
    {
      ...{ key: "badge", from: "close", at: 3.4, wide: 0.5 },
      shows: "Clink: a metal staff badge on the tail's tip: an eye, eight arms",
      frame: "The badge fills the picture",
      subject: "The badge",
      sound: "Clink; music dead",
      quiet: 1.4,
    },
    {
      ...{ key: "ink", from: "along", at: 0.9, wide: 2.2 },
      shows:
        "Coilemur turns; from the black under the tank purple-black ink creeps over the wet floor",
      frame:
        "Our eye at floor height at the tank's far side, the ink comes toward us. The tank on its legs at the left, a darker shape between them; Coilemur small, right",
      subject: "The ink's edge",
      sound:
        "Ink spreading; the ink tune, whole for the first time, 0.7 s a bow",
      quiet: 1.5,
    },
    {
      ...{ key: "palm-up", from: "along", at: 0.9, wide: 2.2 },
      shows:
        "One pink eye opens; one long arm slides out, turns palm up, and waits a whole second",
      frame:
        "As before, from floor height: the open palm close to us is the biggest thing in the picture, as wide as Coilemur is high, harmless and huge. The eye in the dark lump under the tank, the arm out of its dark",
      subject: "The open palm",
      sound:
        "The eye's sliding string as it opens, the ink tune's last bow; from the open palm on only drips",
      pose: "arm-palm-up",
      lines: ["ep3-25-shadopus"],
      quiet: 2.27,
    },
    {
      ...{ from: "close", at: 3.4, wide: 1.6 },
      shows:
        "Coilemur: the arm, the eye; then the same smile, and its tail goes up. Its tip begins to turn",
      frame: "Coilemur in the middle",
      subject: "The smile coming",
      sound: "Two beats; then the toy piano, much too loud",
      lines: ["ep3-26-coilemur"],
      quiet: 1.06,
    },
    {
      ...{ key: "keys", from: "along", at: 0.9, wide: 0.9 },
      after: true,
      shows:
        "The keys by the eye: they tremble, jingle, lift all at once and stand straight out to the right; the ring pulls tight. The eye goes down to them",
      frame: "The keys in the middle, the eye above them, left",
      subject: "The keys",
      sound: "A jingle",
      quiet: 1.5,
    },
    {
      ...{ key: "oh-no", from: "along", at: 2.6, wide: 3.1 },
      shows:
        "The tail spins, and the keys stand toward it on Shadopus's arm. The eye goes from them to the tail, to Coilemur: it understands. The heap is dragged along; seven arms close round the vent pipe; the pipe leans, creaks, holds",
      frame:
        "The pipe in the middle, before the tank; the heap's eye and the keys at its right; Coilemur and its tail right",
      subject: "The keys, then the wide pink eye",
      sound:
        "Spin; a high tight tone; seven wet slaps on iron; the bolts creak",
      pose: "arms-round-pipe",
      lines: ["ep3-n10-shadopus-keys-0", "ep3-27-shadopus"],
      quiet: 1.93,
    },
    {
      // (61, the cab going down, is out.)
      skips: 1,
      ...{ key: "freeze", from: "along", at: 2.65, wide: 3.1 },
      shows:
        "Wide freeze; one at a time: Did you see it? · Count again. · PART 4 →",
      frame:
        "As shot 60 ends: eight arms to be counted, seven on the pipe and one that has the keys; Coilemur beaming right",
      subject: "The words, above y 1248",
      sound: "The dark note; one hit a phrase; the last note hangs",
      pose: "arms-round-pipe",
      quiet: 8.03,
    },
  ]),
];
