/**
 * Which scene each stop on a chapter's trail sits in (owner, 21 Dec: "mỗi
 * móc sẽ là map + khung cảnh khác nhau tương ứng với boss"): the trail is a
 * journey through the chapter's places, each stop in its own small scene
 * painted around it, and the Keeper's stop a big set piece at the end.
 *
 * Data only: a scene's painter is in its place's folder (trail/paint/vale/), and a new
 * chapter adds its stops here and, for a new place, a folder there. Keyed by stop
 * id (a stage's, or its comic's), so a stage the chapter drops simply
 * leaves its row unused. Kept on the client, not in the shared chapter
 * data: only the trail's painting reads it.
 *
 * Chapter 1's places are Stonewool Vale's (docs/story/03-chapter-1.md on
 * claude/story-design, "The region" and "Main quests"); chapter 4's are
 * Dozy Heights' (docs/story/chapter-4.md there), and chapter 5's Prism
 * Promenade's (docs/story/chapter-5.md there).
 */

/** A place a stop can sit in. */
export type TrailSceneId =
  /** Where the road begins: a signpost under the pines. */
  | "trailhead"
  /** A boulder across the road (Terradon, asleep). */
  | "boulder"
  /** Pillarfoot: stone cottages, the well, a windmill on the rise. */
  | "village"
  /** The Amber Dig: a tunnel mouth, its cart and rails, amber. */
  | "dig"
  /** The Old Columns: broken columns on the high ground. */
  | "columns"
  /** The Gladiators' Camp: striped tents, a dummy, the practice ring. */
  | "camp"
  /** The canyon path: red-rock walls and the rocks they drop. */
  | "canyon"
  /** The Coliseum Gate: the great gate, shut, its one pillar. */
  | "gate"
  /** The Keeper's lair: the Coliseum itself, the road climbing to it. */
  | "coliseum"
  /** Open grass, for a stop with no place of its own. */
  | "meadow"
  /** The dock at Pillow Port, the airship moored off it. */
  | "airDock"
  /** Pillow Port's street: round houses under pillow roofs. */
  | "pillowPort"
  /** A stone out between two rope bridges (Auralynx's perch by it). */
  | "bridgeStone"
  /** The Sheep Field: sheep clouds asleep inside their fence. */
  | "sheepField"
  /** The shepherds' houses at the field's far end. */
  | "shepherds"
  /** The Observatory, its telescope out through the dome. */
  | "observatory"
  /** Its garden: a gold star globe, amethysts. */
  | "starGarden"
  /** The Nest's foot: the marble steps, Astrabun's mortar. */
  | "nestFoot"
  /** The Keeper's lair: Snoozaku's nest on the Cloud Deck. */
  | "cloudNest"
  /** The West Arch, over the road into the Promenade. */
  | "westArch"
  /** The free sunglasses, and the lamp Lumoth can't pass. */
  | "sunStall"
  /** Glasshouse Row, every curtain shut. */
  | "glasshouseRow"
  /** The Mirror Garden: clipped hedges, mirrors on posts. */
  | "mirrorGarden"
  /** The Promenade itself: fountains, crystal statues, the photo spot. */
  | "runway"
  /** The Lancer's Court, sunk in the marble. */
  | "lancersCourt"
  /** The long colonnade before the doors. */
  | "longColonnade"
  /** Trinket's glasshouse, with a light on. */
  | "trinkets"
  /** The Keeper's lair: the Sun Atrium, its bronze doors ajar. */
  | "sunAtrium";

export const TRAIL_SCENES: Readonly<Record<string, TrailSceneId>> = {
  "ch1.opening": "trailhead",
  "c1-t1": "boulder",
  "c1-t2": "dig",
  "c1-t3": "columns",
  "c1-s1": "village",
  "c1-t4": "camp",
  "c1-s2": "camp",
  "c1-t5": "canyon",
  "c1-t6": "canyon",
  "c1-t7": "gate",
  "c1-t8": "coliseum",
  "ch4.opening": "airDock",
  "c4-t1": "pillowPort",
  "c4-t2": "bridgeStone",
  "c4-t4": "sheepField",
  "c4-s1": "shepherds",
  "c4-t5": "observatory",
  "c4-t6": "starGarden",
  "c4-t7": "nestFoot",
  "c4-t8": "cloudNest",
  "ch5.opening": "westArch",
  "c5-t1": "sunStall",
  "c5-t2": "glasshouseRow",
  "c5-t3": "mirrorGarden",
  "c5-t4": "runway",
  "c5-t5": "lancersCourt",
  "c5-t6": "longColonnade",
  "c5-s2": "trinkets",
  "c5-t8": "sunAtrium",
};

/** The scene a stop sits in. */
export const sceneOf = (stopId: string): TrailSceneId =>
  TRAIL_SCENES[stopId] ?? "meadow";
