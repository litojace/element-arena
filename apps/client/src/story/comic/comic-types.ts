/**
 * A story comic as data (docs/story/04-systems.md on claude/story-design,
 * "Comic and dialogue"): pages of panels, each panel a backdrop, the
 * game's own champions in their rig's poses, speech bubbles, lettered
 * sound and a caption. The screen (comic-screen.ts) draws whatever this
 * holds, so a chapter's words or framing change in its data file only.
 *
 * These types live in the client for now: the story's shared types are
 * being written in packages/shared by another step (step 3). When they
 * land, the parts both sides need move there and this file imports them.
 */
import type { AnimationState } from "../../animation/controller";
import type { Gaze } from "../../art/story-faces";
import type { AnyMood } from "../../creature-design";
import type { MessageKey } from "../../i18n";
import type { Act } from "./acting/acts";
import type { ComicBackdrop } from "./backdrops";
import type { LayerName } from "./backdrops/backdrop";
import type { ComicSpeaker } from "./cast";
import type { ComicCue } from "./cues";
import type { CueTuning } from "./cues/cue";
import type { PanelSound } from "./soundscapes/soundscape";
import type { WornPair } from "./scenery/worn-glasses-places";
import type { PictureTiming } from "./timed-picture";
import type { Wash } from "./figure-wash";
import type { WaterName } from "./water/water-sheets";

/**
 * Who stands in a panel: a champion or a guest (cast/), or "you" (your
 * champion, your skin).
 */
export type ComicCast = ComicSpeaker | "you";

/** Where a thing sits in its panel, in percent of the panel's box. */
export interface PanelSpot {
  /** Centre, from the panel's left edge. */
  x: number;
  /** Feet (or the thing's foot), up from the panel's bottom edge. */
  bottom: number;
  /** Height, of the panel's height. */
  height: number;
  /**
   * Moved right by this share of its own height: two who touch keep
   * touching in a panel of any shape (`x` is a share of its width).
   */
  aside?: number;
  /**
   * How wide it is drawn, in percent of the panel's width, if not as wide
   * as its picture's shape makes it: a thing held between two figures
   * reaches both at every panel shape (the Storm Twins' ribbon).
   */
  width?: number;
  /**
   * How far in from each end of `width` it stops, in percent of the panel's
   * height: with `width` the distance between the two that hold it, how far
   * their arms reach toward each other (spot-width.ts).
   */
  inset?: number;
}

/**
 * How the Storm Twins' ribbon is tied to the wires at their hems
 * (chapters/chapter-7-twins.ts works it out from where they stand).
 */
export interface RibbonTie {
  /** How much lower Crackle's end is than Fizz's, in its own rig units. */
  falls: number;
  /** Its rig unit's size in a twin's: its ends bob with the wires. */
  size: number;
}

/** Sunglasses on somebody's face (cast/sunglasses.ts). */
export interface WornGlasses {
  pair: WornPair;
  /** They fade in at this ms of the panel: just put on. Unset: worn already. */
  at?: number;
  /** How far they have slid down the nose, of their own height. */
  slipped?: number;
  /** How far askew they sit, in degrees clockwise. */
  crooked?: number;
}

/** Which way a figure looks (ComicActor.facing). */
export type Facing = "down" | "left" | "right" | "up";

/**
 * A stretch a figure goes while its panel plays, from wherever it was. It
 * stays where the last one takes it.
 */
export interface ActorLeg {
  /** When it sets off and how long it takes, ms from the panel's start. */
  at: number;
  ms: number;
  /** Where it gets to, from its spot, in percent of the panel (`up`: off
   *  the ground, its shadow staying on it). */
  to: { x?: number; up?: number };
  /** On the back of someone who walks: at their pace, in its own pose. */
  rides?: true;
  /** How it goes; none: in the pose it holds (it floats, it slides). */
  gait?: "walk" | "run";
  /** How high it leaps on the way, in percent of the panel. */
  leap?: number;
}

/** Terradon asleep, curled up in stone (cast/stone-coat): a boulder, to who
 *  doesn't know it. */
export interface WornStone {
  /** You poke it at this ms of the panel, and it crumbles off. Unset: it
   *  stays. */
  wakes?: number;
  /** It is off already: what is left lies round its feet. */
  off?: true;
  /** On a floor where none grows: without the grass at its foot. */
  noGrass?: true;
}

/** A painted picture a figure has with it (cast/thing-in-hand.ts). */
export interface ThingInHand {
  picture: string;
  /** Its middle, from where the figure's rig stands (a champion's chest, 22
   *  over its feet; a villager's feet) as it faces right, and its width, in
   *  rig units: a champion is about 85 tall. */
  x: number;
  up: number;
  width: number;
  /** Degrees. */
  tilt?: number;
  /** It points somewhere (a pen's nib): its picture turns with the figure's
   *  face. Without it, only its place and tilt do. */
  points?: true;
  /** Under its near arm, over its body (one with no arm: behind it). */
  tucked?: boolean;
  /** It swings as its figure walks, a step each way: this many degrees to
   *  each side, about this point (as `x` and `up`), a step every `every` ms. */
  swings?: { degrees: number; about: { x: number; up: number }; every: number };
  /** Both paws are round it: over its body, under its arms. Champions whose
   *  own look or `fillsHands` leaves both free, seen from the front or side. */
  hugged?: boolean;
  /** Grown on it: drawn only where the figure is. For a figure drawn as one
   *  (an Echo, one that comes or leaves), or it would cling to others too. */
  clings?: boolean;
  /** It grows out of its left foot as its figure changes (ComicActor.changes):
   *  a leaf that opens. */
  grows?: true;
  /**
   * It is handed over in the panel: in its hands only from, or until, this
   * many ms (none: all along). A still shows whose it is in the end.
   */
  from?: number;
  until?: number;
  /** It takes the hands of who has it: what a champion's own look holds is
   *  put away meanwhile, or that would lie over it. Not "you" (your skin). */
  fillsHands?: true;
}

/** Why a figure has no shadow on the ground under it. */
export type NoShadow =
  /** Its feet are out of the frame. */
  | "cut off"
  /** Up in the air, no ground under it in the picture. */
  | "in the air"
  | "in the water"
  /** In or behind a thing that hides its feet: a boat, a sill, a hammock. */
  | "behind a thing"
  /** What an old tussle left, where a shadow tells who is there. */
  | "an Echo"
  /** Inside a dream's bubble, or a vision. */
  | "in a dream"
  /** It hangs from something, or holds on up a wall. */
  | "hanging"
  /** A shadow lies flat, and what it stands on tips. */
  | "the ground tips"
  /** One of Inkpurr: its copies have none, and until its own is found (chapter
   *  3) nobody can tell which it is. */
  | "a copy"
  /** Your shadow has left you, and is up on a wall (chapter 3). */
  | "left behind"
  /** The backdrop or a prop paints its shadow already. */
  | "painted"
  /** So much light that nothing has one (chapter 5's Atrium, all white). */
  | "all light";

/** A backdrop layer someone can stand in (ComicActor.layer). */
export type SceneryLayer = LayerName;

export interface ComicActor {
  who: ComicCast;
  /** The rig's own move (rig.ts), held still `at` seconds into it. */
  pose: AnimationState;
  at?: number;
  /** Which way it looks: at the camera ("down"), to a side, or away ("up":
   *  seen from behind, over its shoulder). */
  facing?: Facing;
  /** It turns, each from `at` ms on. The still looks the last way. */
  turns?: { at: number; facing: Facing }[];
  /** Terradon pulled into its shell: only the shell shows (a boulder). */
  shell?: boolean;
  /** Terradon in the stone it sleeps in: sitting, looking left. */
  stone?: WornStone;
  /**
   * Without the piece it holds or the light round it: Duskveil while its
   * lantern hangs on a post. A champion in its own look, never "you" (whose
   * skin may hold anything).
   */
  emptyHands?: true;
  /** Its yuzu is somebody else's for now: Sunbara's head, bare. */
  bareHead?: true;
  /** In an old picture's colours: somebody of a layer, long ago. */
  faded?: true;
  /** Only its shape, dark: a shadow on a wall that moves by itself, or with
   *  `haze` a crowd in the night (somebody of a layer). */
  silhouette?: boolean;
  /** How much night air lies before a silhouette: 0 (dark, little) to 1. */
  haze?: number;
  /**
   * A stripe burned across the yuzu on its head (cast/singed-yuzu.ts):
   * Sunbara in its own look, after a prism lance went by.
   */
  singed?: true;
  /**
   * Side on, its arms hang and what it holds points at the ground: at rest, a blade in the paw points ahead, and in a close-up that reads as
   * an attack. Champions only, "you" too, whatever the skin holds.
   */
  armsLow?: true;
  /**
   * How brightly its own lights burn (Cragmuff's horns), from 0, gone out,
   * to 1, blazing; 0.5 is its everyday look. Only guests with lights.
   */
  light?: number;
  /** A skin of the Shop's it wears (a costume parade). Never "you". */
  wears?: string;
  /**
   * Far off and small: a dark edge round it, so it isn't lost in a sky of
   * its own colours. Lumiwick only (cast/lumiwick-rig.ts).
   */
  edged?: true;
  /** Tied by its ends to two who bob (the Storm Twins' ribbon). */
  tied?: RibbonTie;
  /** What it holds or has under its arm. */
  has?: ThingInHand;
  spot: PanelSpot;
  /**
   * Asleep on its feet, its eyes closed; nodding off in the panel, from `at`
   * ms on. Champions and pets (cast/closed-eyes.ts), and
   * Fawnfare.
   */
  asleep?: true | { at: number };
  /**
   * It belongs to the scenery: it stands in this layer's picture, its spot
   * in percent of that picture (its first one), so it keeps its place in
   * the scene (on a street, on a crate) at every panel shape and moves
   * with it. It keeps its still pose and only breathes: someone far off,
   * or asleep on their feet.
   */
  layer?: SceneryLayer;
  /**
   * Turned about its own middle, in degrees clockwise: lying down (90),
   * upside down (180), leaning in the air; one on its feet has `lean`. Its spot is then the
   * turned figure's: its lowest point, and its height as it lies. Champions
   * and pets.
   */
  tilt?: number;
  /** Upside down on its head, it rocks on it from `at` ms on (0: at once):
   *  `by` degrees to each side at first, and less each time, `times` there
   *  and back, `every` ms each. */
  rocks?: { at?: number; by: number; every: number; times: number };
  /** Its picture left for right: what it holds is in its other hand. Its `gaze`
   *  and `headLean` go the way they say, as anyone's. Champions. */
  mirrored?: boolean;
  /** Sunglasses it wears: champions and pets. */
  glasses?: WornGlasses;
  /** It sees stars: they go round over its head (cast/seeing-stars.ts). Champions. */
  stars?: true;
  /** The small tag under "you" ("You"), so a player finds themselves. */
  tag?: boolean;
  /**
   * Motion while its panel plays (comic-live.ts), in ms from the panel's
   * start: moves the rig plays at those times (a flinch, a wave), and an
   * entrance (walking in from `walkIn` percent of the panel to the side,
   * or rising out of the ground). With Reduce motion the still pose
   * stands from the start.
   */
  beats?: { at: number; pose: AnimationState }[];
  /**
   * The pose it holds instead from `at` ms on (it sits down, it stands up
   * and waves): only moves the rig holds (comic-actors.ts HELD). The still
   * shows the last.
   */
  holds?: { at: number; pose: AnimationState }[];
  /**
   * Its face, if not the one its pose brings (the rig's, or one of the
   * story's: art/story-faces.ts), and how it changes in the panel: each from
   * `at` ms on, behind a blink. The still shows the last.
   */
  mood?: AnyMood;
  moods?: { at: number; mood: AnyMood }[];
  /**
   * Where its eyes look, on the reader's screen (at who speaks, or at what
   * is spoken of), if not ahead, or down as its face does; and where they
   * turn in the panel: each from `at` ms on. The still shows the last.
   */
  gaze?: Gaze;
  gazes?: { at: number; gaze?: Gaze }[];
  /** It rises and sinks slowly, as PropPlace.afloat does: who sits on a floating thing. */
  afloat?: boolean;
  /**
   * What it does with its body as it talks or listens, each a gesture by name
   * (acting/gestures.ts) from `at` ms on: arms, head, ears, tail and face in
   * its own character. It stands still for it. The still and Reduce motion
   * show the last that goes on. Champions, in any skin.
   */
  acts?: readonly Act[];
  /**
   * What grows on its head leans `lean` radians (over 0: to the viewer's
   * right), and tugs further that way at each of `tugs` ms (Pangrove's
   * sprout, pointing). Champions only. `bent`: over double, pointing
   * straight down (Pangrove's, seen from the front).
   */
  crest?: { lean: number; tugs?: number[]; bent?: true };
  /** Its tail is held by something, and doesn't sway: this many degrees over
   *  where it rests. Champions. */
  tailHeld?: number;
  /** Its tail is a magnet, and pulls from `at` to `until` (ms), or `holds` what
   *  hangs on it all page long: it glows, less while it only holds
   *  (Coilemur; animation/tail-charge.ts). */
  charged?: { at: number; until: number } | "holds";
  /** Its head bowed, brow first: degrees, side on. A villager's only. */
  nod?: number;
  /**
   * It holds out what is in its near paw: that arm swings `by` radians from
   * `at` ms on, and back by `until`; without one it stays out, in the still
   * and with Reduce motion too. `free`: the other arm, whose paw holds
   * nothing of its own. Champions, seen from the front.
   */
  reach?: { by: number; at: number; until?: number; free?: boolean };
  /**
   * It brings its mallet down at each of these ms: up beside its head, down
   * hard to its side, and a hop with it. Astrabun, seen from the front.
   */
  pounds?: readonly number[];
  /**
   * It bears something up: its forehead to the ground, straining, shaking
   * with what shakes under it (Cragmuff). It looks up at each of `lifts`,
   * for that long, and goes back down. Only guests drawn for it.
   */
  bears?: { lifts?: { at: number; ms: number }[] };
  /**
   * What it is up on, or that it is in the air, if its feet are meant to be
   * off the floor's line: "the step", "the bench", "the air". Everyone else
   * in a row stands on one line (tests/visual/comic-feet.ts).
   */
  on?: string;
  /**
   * How wide the top of that thing is, in the figure's heights, if it is
   * narrower than the figure (a post): the shadow stays on it.
   */
  onWide?: number;
  /** With `on`: that thing's top is as deep as a floor (a crate's lid, grass
   *  far off): the shadow lies round about the feet, not in a bench's narrow strip. */
  onDeep?: true;
  /** With `on`: how high the back edge of that thing's top is, in percent of
   *  the panel: the shadow ends there. Only for what the backdrop's list does
   *  not hold (a rock that is a picture of the panel's own): the rest have it
   *  there (backdrop.ts, `surface`). */
  onBack?: number;
  /** Why no shadow lies under it: everyone else has one (figure-shade.ts). */
  noShadow?: NoShadow | true;
  /** Only the soft shadow under it, where the place's light throws everybody's
   *  shape (Backdrop.throws): another chapter's page, in chapter 3's street. */
  onlySoft?: true;
  /**
   * Its thrown shape (Backdrop.throws) is put on crooked: it falls this many
   * degrees nearer toward us than everybody else's.
   */
  crooked?: number;
  /**
   * It floats this high over the ground (percent of the panel) at its spot:
   * its shadow lies that far under it, smaller and paler.
   */
  floats?: number;
  /**
   * Coming in from `from` percent of the panel to the side, `ms` long from
   * `at` (0: at once): on foot, at a run, or `pulled` in the pose it holds
   * (dragged by a tail).
   */
  walkIn?: {
    from: number;
    ms: number;
    at?: number;
    how?: "walk" | "run" | "pulled";
  };
  rise?: { at: number; ms: number };
  /** Dropping in from over the panel, faster and faster, landing at `at + ms`. */
  fall?: { at: number; ms: number };
  /**
   * It holds its move all through the panel (a headbutt that landed)
   * instead of playing it once. Only guests with one to hold.
   */
  stays?: boolean;
  /**
   * Leaning, in degrees (its head to the right: over 0), as it stands: a
   * villager's feet stay flat on the floor.
   */
  lean?: number;
  /**
   * Its head leans on its neck, in degrees (clockwise: over 0), and its body
   * stays as it is: how one who sits looks up or rests its head on somebody.
   * (`tilt` and `lean` turn all of it, and would lift its seat off the floor.)
   * Champions.
   */
  headLean?: number;
  /**
   * Its `sit` is in the air, legs hanging: Auralynx meditating. Without it,
   * it sits on the ground as the others do (owner, 31 Dec).
   */
  meditates?: true;
  /**
   * It stands upright until `at`, then leans over `ms`, giving way round
   * the height `about` of its own (0 its feet, 1 its top): where another
   * touches it (comic-touch.ts fills it in).
   */
  leans?: { at: number; ms: number; about?: number };
  /**
   * It changes into its next look, from `at` on over `ms` (Fawnfare's coat,
   * newborn to tuned). The still shows it changed. Only guests with one, and
   * somebody whose thing grows (ThingInHand.grows).
   */
  changes?: { at: number; ms: number };
  /**
   * Gone in a blink where it stands, as Astrabun's Moon Hop takes off in a
   * fight (panel-blink.ts): its words then point at the stars it left.
   * With Reduce motion it stays, and there are none.
   */
  blinkOff?: { at: number };
  /**
   * It goes about the panel: off its spot to begin with, if `begins` says
   * so, then each leg in turn (it leaps in; it walks off and comes back).
   * With Reduce motion, and as a still, it stands at its spot throughout, or
   * from when it gets there if it begins where nobody sees it.
   */
  begins?: { x?: number; up?: number };
  legs?: ActorLeg[];
  /**
   * It sways on its feet to a song: `by` degrees to each side, `every` ms from
   * one side to the other, from `at` on, its feet where they are. With Reduce
   * motion, and in a still, it stands.
   */
  sways?: { at: number; every: number; by: number };
  /**
   * It walks away from us down a road, on the ground its spot is on, for
   * `ms`: `pace` of its own heights a second, a step every `stepMs`. How much
   * smaller and higher up that makes it is the place's perspective (`eye`:
   * its floor's eye line; comic-timing.ts farAt), and its feet tread just that
   * ground. `x`: where the road has it in the end. With Reduce motion, and in
   * a still, it stands at its spot.
   */
  goesFar?: {
    at: number;
    ms: number;
    pace: number;
    stepMs: number;
    x: number;
    eye: number;
  };
  /**
   * It goes down into the ground there: from `at` ms on (0), what of it is
   * lower than `bottom` (percent of the panel, the hole's near lip) isn't
   * seen. The still is cut there too.
   */
  into?: { bottom: number; at?: number };
  /**
   * Somebody of a layer, `from` times its size (about a point of the layer's
   * picture, percent) until `at`, then down to its own over `ms`: how tall a
   * crowd looks to someone small and scared. Still: at its size.
   */
  looms?: {
    from: number;
    about: { x: number; y: number };
    at: number;
    ms: number;
  };
  /**
   * Turned over by this many degrees about its own middle, as one figure,
   * whatever it does: washed up on its head, or (180) its own reflection.
   */
  turned?: number;
  /**
   * It fades in, or away, at `at` for `ms`. A still has it if it stays: the
   * page fades out with its stills, where one who had gone would be back. It
   * comes when it should in every setting, as one who rises or falls in does
   * (comic-timing.ts fadeInStills).
   */
  comes?: { at: number; ms: number };
  /**
   * When it shows where nobody walks (Low graphics, Reduce motion), if not as
   * its figure `comes`, or gets to its spot from outside the picture: with its
   * first line, or once what carries it is there. `lowOnly`: what brings it
   * moves on Low (a boat, the camera) and is at rest with Reduce motion, where
   * it stands there from the start too (or as it `comes`).
   */
  stillComes?: { at: number; ms: number; lowOnly?: true };
  leaves?: {
    at: number;
    ms: number;
    /**
     * A line speaks of it while it is there, or another `comes` in its
     * place, so on Low graphics, where the cast are stills, its still is
     * there too until it leaves. For one that stands at its spot till then;
     * one that runs off first says when its still goes, before it would be
     * seen standing where it no longer is.
     */
    inStills?: true | { at: number; ms: number };
  };
  /**
   * An Echo: see-through, as one figure, in the violet it has in a fight
   * (figure-wash.ts). "dense": less see-through, before a wall whose lines
   * would cross its face.
   */
  echo?: boolean | "dense";
  /**
   * Somebody's copy of it that is no Echo (Inkpurr's, chapter 3):
   * see-through, in its own colours.
   */
  copy?: boolean;
}

/**
 * How a line is said, shown by its bubble (bubbles/voices.ts): plain speech,
 * a shout's burst, a whisper's broken line, a small voice (shy, shaky, a
 * sigh) in a thinner one, or a Keeper's double line.
 */
export type BubbleVoice = "speech" | "shout" | "whisper" | "small" | "grand";

/** A side of the panel. */
export type PanelEdge = "top" | "bottom" | "left" | "right";

export interface ComicBubble {
  /** Who speaks. */
  who: ComicSpeaker;
  /**
   * Which of the panel's actors it is, by its place in their list, where
   * several are the same one (Inkpurr's copies, a word each). Without it
   * the real one speaks, not an Echo of them.
   */
  from?: number;
  /** Who says it with them, in one breath: the bubble has a tail to each. */
  with?: ComicSpeaker;
  /** The line, in every language (i18n areas: story, or quips for a † line). */
  line: MessageKey;
  /** How it is said. Without it: speech, or grand for a Keeper. */
  voice?: BubbleVoice;
  /**
   * Its letters are a size smaller, where the page is short of room: a bubble
   * gives way, never a champion's size (CLAUDE.md, "Comics").
   */
  tight?: true;
  /**
   * Its speaker is outside the panel, past this edge: its tail leaves by it.
   * (Without it, someone who isn't in the panel is past the nearer side.)
   */
  offstage?: PanelEdge;
  /**
   * About where it goes: left and right edges and top, in percent of the
   * panel. A wish, not a box: the bubble is shaped round its words and
   * placed near here where it covers no face, its tail at its speaker
   * (bubbles/placement.ts). One speaker's second in a row is joined to the
   * first wherever that is.
   */
  left: number;
  right: number;
  top: number;
  /** When it pops in, ms from the panel's start (with motion). */
  at?: number;
  /** When it goes again, ms, while its panel plays on. */
  until?: number;
}

/**
 * Lettered sound: the same letters in every language (03-chapter-1.md),
 * or `{ line }` for the few written in each (a sung note's name, a sign).
 * A long one breaks where its line has a "\n", centred.
 */
export type SoundSize = "loud" | "soft" | "sung";
export interface ComicSound {
  text: string | { line: MessageKey };
  /** Left and bottom, percent of the panel. */
  x: number;
  bottom: number;
  /** Degrees. */
  tilt: number;
  /**
   * "soft" for a snore or a hum, "loud" for a crash. "sung" is the eighth
   * note's alone: the largest, green, landing slowly and long to fade.
   */
  size: SoundSize;
  /** A sung note's name, by its place on the scale (0 is DO): it takes its
   *  Keeper's colour (octave/note-colours.ts). */
  note?: number;
  /** When it lands, ms from the panel's start. */
  at?: number;
  /** In the scene's element colour (a sleeper's lilac Zs); else cream. */
  tinted?: boolean;
  /** It drifts up and fades after landing (a hum, a snore), once; or down,
   *  smaller and smaller (a hum into a well). */
  drift?: boolean | "down";
  /** When it fades out, ms from the panel's start (a stamp, gone before the words). */
  until?: number;
  /** At `until` it only dims, and trembles there: a word that never finishes. */
  lingers?: boolean;
  /** The room already lettered it when the comic opens out of a fight. */
  carried?: boolean;
  /**
   * It belongs to the scenery: placed in percent of this layer's picture
   * (its first one), so it stays by whoever sleeps there at every size.
   */
  layer?: SceneryLayer;
}

interface PropPlace {
  spot: PanelSpot;
  tilt?: number;
  /** Out of focus, behind a close-up. */
  soft?: boolean;
  /** It floats: it rises and sinks slowly by a set part of the panel, so whoever sits on it, afloat too, keeps their seat. */
  afloat?: boolean;
}

export type PanelCueData = {
  at: number;
  cue: ComicCue;
  volume?: number;
  /** The sound of something on its way: silent when nothing moves. */
  ofMotion?: true;
  /** The room already plays it when the comic opens out of a fight. */
  carried?: boolean;
} & CueTuning;

/** A thing painted as a picture of its own (scenery/painted/<picture>.webp). */
export interface PictureProp extends PropPlace, PictureTiming {
  picture: string;
  /** In front of the cast (a bucket hanging near the eye). */
  front?: boolean;
  /** Part of the scenery, its spot in that layer's picture (ComicActor.layer). */
  layer?: SceneryLayer;
  /** What the words are about: the bubbles keep off it (ScenePiece.keepClear). */
  keepClear?: true;
  /** As much background as the houses behind it: the bubbles may lie over it. */
  background?: true;
  /**
   * Water, running: a second picture in the same box that fades in and out
   * over it. `beat`: where in its rhythm it starts, ms, so no two agree.
   */
  runs?: { picture: string; beat: number; breathes?: boolean };
  /**
   * It moves from `at` ms on, once or a few times, then rests: a dummy
   * wobbles on its post, a pillar shivers when it is struck, a bubble bobs
   * on the water, a bucket swings on its rope, pebbles hop on ground that
   * hums, a column tips over to its `tilt`, a sleeper stirs, a sleep bubble
   * at a nose swells and shrinks with its breath, a tram arrives from the
   * right, a whirl lying flat turns, a lost dream sinks (and one pops),
   * sparks fade out, a far light brightens and stays, a jet of water dips
   * low and rises again, falling water thins out and runs again, a pencil
   * writes by itself, rings on water widen and fade for as long as they are
   * seen, a dry leaf falls from side to side (story-scenery.css). `to`, for "eaten": the mouth it is taken to, in
   * its own widths and heights from where it lies, `via` the trunk (or paw)
   * that takes it.
   */
  motion?: {
    kind:
      | "wobble"
      | "shiver"
      | "bob"
      | "swing"
      | "hop"
      | "tip"
      | "stir"
      | "snooze"
      | "arrive"
      | "whirl"
      | "sink"
      | "seep"
      | "fade"
      | "eaten"
      | "brighten"
      | "dip"
      | "falter"
      | "write"
      | "widen"
      | "flutter";
    at: number;
    to?: { x: number; y: number };
    via?: { x: number; y: number };
    /** For "falter": how much of it is left at its faintest (0.12). */
    low?: number;
  };
  /**
   * What is struck in it gives way at each of `at` ms, and comes back: this
   * picture, in the same box, lies over the prop and goes for a moment
   * (the round heap of mochi over the dented one), then swells back from
   * its `foot`, percent down the picture.
   */
  struck?: { picture: string; at: readonly number[]; foot: number };
  /**
   * Words lettered on it in the player's language (a scroll): the box they
   * fill, in percent of the picture, and when they fade in.
   */
  words?: {
    line: MessageKey;
    at: number;
    left: number;
    top: number;
    width: number;
    height: number;
  };
}

export type ComicProp = PictureProp;

/**
 * Something drawn moment by moment: a wave that runs in and breaks, a swell
 * that rises and stands, its water climbing all the while, a fire that burns,
 * the steam over a pot. It may come, slide and go as a picture does.
 */
export interface MovingWater extends PictureTiming {
  of: WaterName;
  /** Its own moment 0, ms: a wave lands, a swell stands at its full height. */
  lands: number;
  /** It stops as it is at this ms of the panel (it freezes). */
  stops?: number;
  /** Its spot, percent of the panel: where a wave lands, the middle of a
   *  swell's foot. */
  x: number;
  bottom: number;
  /** Of the size it is drawn at. */
  size?: number;
  /** In front of the cast, all of it: if not, as its sheet says (a wave
   *  behind till it lands, its splash in front). */
  front?: true;
  /** The hour's colour over it: its sheet is in daylight. */
  wash?: Wash;
  /** Part of the scenery, its spot in that layer's picture (ComicActor.layer):
   *  what stands nearer hides it. */
  layer?: SceneryLayer;
}

/** A soft puff of steam or dust, there and gone. */
export interface ComicPuff {
  /** `spray`: water off heels that skid (wet-spray.ts); its `blow` under 0
   *  for a skid to the left. `charge`: a magnet's light behind who pulls, for
   *  the pictures of Low graphics, whose tails don't glow (`charged`).
   *  `hold`: that of one who only holds, weaker and all page long. */
  of: "steam" | "dust" | "spray" | "charge" | "hold";
  /** Its middle, percent of the panel's width; its foot, of its height. */
  x: number;
  bottom: number;
  /** Its height at its fullest, percent of the panel's. */
  size: number;
  /** When it starts and how long it lives, ms. */
  at: number;
  ms: number;
  /** How far it blows sideways, in percent of its own width (left: under 0). */
  blow?: number;
  /** In front of the cast. */
  front?: boolean;
}

/** Where the camera looks: a pan in percent of the panel, and a zoom. */
export interface CameraShot {
  x: number;
  y: number;
  zoom: number;
}

export interface ComicPanel {
  /** What is drawn behind its cast (backdrops/), tinted by the comic's element. */
  backdrop: ComicBackdrop;
  /** The element that tints it instead (the card for the next chapter). */
  element?: string;
  /**
   * The camera's slow move while the panel plays: from one shot to another
   * over `ms` (a push in, a drift), from `at` ms on (0: at once); it holds
   * its first shot until then. The farther layers of the backdrop move less
   * (parallax). Still with Reduce motion.
   */
  camera?: { from: CameraShot; to: CameraShot; ms: number; at?: number };
  /**
   * A still of a panel read before (previously.ts): cooler and a little
   * darker than it was, fading in, its figures standing as they ended.
   */
  memory?: boolean;
  /**
   * A photograph somebody took: it comes up out of the white in its paper
   * edge, everyone as the shutter caught them, and its caption is written
   * along the foot of the paper.
   */
  photo?: boolean;
  /** How long its motion plays, ms; then it waits for a tap. */
  ms: number;
  /**
   * Its sound cues (cues/), each at `at` ms, `volume` of its own
   * (a faint snore), or tuned (comic-sounds.ts). `ofMotion`: the sound of
   * something on its way (oars), silent when Reduce motion shows it there
   * already. The screen adds a swish as it comes in and a pop per bubble.
   */
  cues?: PanelCueData[];
  /**
   * What is heard behind it, when not just its backdrop's place
   * (soundscapes/). Chapters 1 to 3 have theirs in a sheet beside them,
   * which fills this in (soundscapes/index.ts, `withSounds`).
   */
  sound?: PanelSound;
  /**
   * A jolt of the camera (never the words) when something lands. `fly`:
   * the near layer is thrown past the camera with it (the burst's clods of
   * dirt); without it the near layer stays where it is.
   */
  shake?: { at: number; strength: "light" | "strong"; fly?: boolean };
  /**
   * Rings going out from a point (percent of the panel, up from its
   * bottom), one in each Keeper's colour, then coming back as one,
   * green; the panel's frame turns the same green (story-last-note.css).
   * The first goes out at `at` ms, as the note sounds: a panel that opens
   * out of its fight, where the note began, opens there.
   */
  rings?: { x: number; bottom: number; at: number };
  /**
   * Two of its cast touch: `from`, facing left, reaches `on`, facing right,
   * `deep` into its outline (percent of the panel's height), with the part
   * of itself between two heights (`reach`, shares of its own: its brow).
   * Both name the same `spot.x`: they meet there, measured from how each is
   * painted (comic-touch.ts), so no champion's shape needs a number here.
   * They meet at `at` ms: what comes before is the way there, which a panel
   * that holds still, or opens out of its fight, leaves out
   * (comic-timing.ts opensAt).
   */
  touch?: {
    at?: number;
    from: ComicCast;
    on: ComicCast;
    deep: number;
    reach: readonly [number, number];
    /**
     * `on` strikes it in this pose, `at` seconds into it: measured so, with
     * what it holds, down to a spear's tip. It steps in `steps` percent of
     * the panel from its spot to do so (its `legs`), and back again. Unset:
     * they touch as they stand, body to body.
     */
    strikes?: { pose: AnimationState; at: number; steps: number };
  };
  /** Water, fire or steam that moves by itself, drawn moment by moment
   *  (water/); the first is the farthest. */
  waters?: readonly MovingWater[];
  /**
   * How brightly the one light of a dark place burns (Backdrop.lamp), from
   * 0, gone out, to 1; it fades to `to`, from `at` on over `ms`. The still
   * shows the last.
   */
  lamp?: { from: number; to?: number; at?: number; ms?: number };
  /** From `at` ms on a dream closes over the eye: its glass, all round the frame. */
  engulf?: { at: number };
  /** Its share of the page's width (CSS fr). */
  width: number;
  props?: ComicProp[];
  puffs?: ComicPuff[];
  actors: ComicActor[];
  sounds?: ComicSound[];
  bubbles?: ComicBubble[];
  /**
   * A narrator's line: always cream with an ink edge, in the middle of the
   * panel's top (owner, 25 Dec). The panel leaves it that band: no face, hat,
   * bubble, name or sound there (tests/visual/story-captions.spec.ts).
   */
  caption?: MessageKey;
  /**
   * In a caption's place, the chapter that comes next (its number): "Next:
   * Chapter 3 · …" once the player can open it, "… · Coming soon" until
   * then (comic-caption.ts, next-chapter.ts).
   */
  nextChapter?: number;
  /** A title in the panel's middle, large: what the whole story was. */
  heading?: { line: MessageKey; at: number };
  /** When the caption fades in, ms from the panel's start (0: at once). */
  captionAt?: number;
  /** More lines under it, two at most, and when each fades in. */
  captionThen?: readonly { line: MessageKey; at: number }[];
}

export interface ComicReply {
  id: string;
  line: MessageKey;
}

export interface ComicPage {
  id: string;
  panels: ComicPanel[];
  /** Shown once its panels are, instead of Next: the player picks one. */
  replies?: ComicReply[];
  /** Only read after this reply was picked (its id). */
  after?: string;
}

/**
 * Where a comic plays on its chapter's trail (world/world-model.ts,
 * trailStops): right before a stage, or right after one is won (before the
 * side stages it opens). Two at one place play in the registry's order.
 */
export type ComicPlace = { before: string } | { after: string };

export interface Comic {
  id: string;
  place: ComicPlace;
  /** The element that colours its panels and name tags (lowercase). */
  element: string;
  /** "Chapter 1" and the chapter's name, over the page. */
  kicker: MessageKey;
  title: MessageKey;
  pages: ComicPage[];
  /** It tells a secret: what comes after it on the trail waits, unsaid,
   *  until it is read (world/world-model.ts, TrailStop.toldBy). */
  reveals?: true;
}
