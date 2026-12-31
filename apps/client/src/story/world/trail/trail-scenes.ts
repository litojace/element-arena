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
 * claude/story-design, "The region" and "Main quests"); chapter 2's are
 * Pearlwater Shallows' (docs/story/chapter-2.md there), chapter 3's Inkwell
 * Gardens' (docs/story/chapter-3.md), chapter 4's Dozy Heights'
 * (docs/story/chapter-4.md), chapter 5's Prism Promenade's
 * (docs/story/chapter-5.md), chapter 6's Candlewax Peaks'
 * (docs/story/chapter-6.md), chapter 7's Coilworks'
 * (docs/story/chapter-7.md there), and the finale's the hall under the
 * Coliseum (docs/story/finale.md there).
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
  /** Driftdock: houses on stilts where the ladder comes down. */
  | "driftdock"
  /** The lily pans under the boardwalk (Tidefin). */
  | "lilyPans"
  /** The Flats at low tide, pearls left out on them. */
  | "pearlFlats"
  /** The Pearl Bakery, a rowboat on its roof. */
  | "bakery"
  /** The current at the turn of the tide. */
  | "current"
  /** The Wreck, and Glacelle's slide frozen beside it. */
  | "wreck"
  /** The Reed Marsh (Mossloth, asleep). */
  | "marsh"
  /** The frozen pool, the causeway's first ruins. */
  | "frostPool"
  /** The Keeper's lair: Tidelotl's idol on its steps, at the Lagoon. */
  | "idolSteps"
  /** The jetty Tidefin's boat lands at. */
  | "jetty"
  /** The first roofs over the quay (Duskveil). */
  | "quayRoofs"
  /** The hedge maze: cats' eyes, topiary cats. */
  | "maze"
  /** Teahouse Row: Wick the lamplighter's door, lanterns on their cords. */
  | "teahouseRow"
  /** The tall roofs, a copy of Inkpurr up on one. */
  | "highRoofs"
  /** The Lantern Workshop, its lanterns out to dry. */
  | "workshop"
  /** The teahouse by the lily pond and its bridge. */
  | "teahouse"
  /** The way up to the Yard: its wall, copies on it. */
  | "yardWall"
  /** The Keeper's lair: the Lantern Yard's gate, Inkpurr on its roof. */
  | "lanternYard"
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
  | "sunAtrium"
  /** Hearthhollow, its hearths out. */
  | "hearthhollow"
  /** Sandstorm Canyon's stacked pillars. */
  | "redCanyon"
  /** The same canyon under a rain of embers. */
  | "emberRain"
  /** The Wish Wall, hung with paper lanterns. */
  | "wishWall"
  /** The village square, its first hearth alight. */
  | "firstHearth"
  /** The chestnut grove, the count laid out in rows. */
  | "chestnutGrove"
  /** The festival's old fire ring on the High Steps. */
  | "brazierRing"
  /** The broad stair under the Terrace. */
  | "terraceStair"
  /** The Keeper's lair: the Sky Terrace, its three braziers cold. */
  | "skyTerrace"
  /** Coilworks' street: the washhouse, socks on their line. */
  | "coilworksStreet"
  /** The depot's roof, neon signs along its parapet. */
  | "neonRoof"
  /** The street after the surge, every light out. */
  | "darkStreet"
  /** The tram depot, its one tram back on the wire. */
  | "tramDepot"
  /** The works' floor: the band's stage, eight chairs. */
  | "worksFloor"
  /** The Magnet Yard's two horseshoes. */
  | "magnetYard"
  /** The yard's far gate under the Ring's wall, its lever. */
  | "yardGate"
  /** The great stair up the Ring, lamps on. */
  | "ringStair"
  /** The Keepers' lair: the Conductor Ring's deck, its coils live. */
  | "conductorRing"
  /** The road where chapter 1 began, by night. */
  | "nightRoad"
  /** The hunt's lamps along it, to Pangrove's hole. */
  | "hunt"
  /** The tunnel's end: a bed of moss between roots thick as doors. */
  | "tunnelEnd"
  /** The hall's paved floor, four stones standing on it. */
  | "stones"
  /** The same floor, open. */
  | "openFloor"
  /** The finale's last stop: under the Spire's foot. */
  | "spireFoot";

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
  "ch2.opening": "driftdock",
  "c2-t1": "lilyPans",
  "c2-t2": "pearlFlats",
  "c2-s2": "bakery",
  "c2-t3": "current",
  "c2-t4": "wreck",
  "c2-s1": "marsh",
  "c2-t5": "frostPool",
  "c2-t8": "idolSteps",
  "ch3.opening": "jetty",
  "c3-t1": "quayRoofs",
  "c3-t2": "maze",
  "c3-s1": "teahouseRow",
  "c3-t4": "highRoofs",
  "c3-s2": "workshop",
  "c3-t5": "teahouse",
  "c3-t7": "yardWall",
  "c3-t8": "lanternYard",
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
  "ch6.opening": "hearthhollow",
  "c6-t1": "redCanyon",
  "c6-t2": "emberRain",
  "c6-s1": "wishWall",
  "c6-t4": "firstHearth",
  "c6-s2": "chestnutGrove",
  "c6-t5": "brazierRing",
  "c6-t7": "terraceStair",
  "c6-t8": "skyTerrace",
  "ch7.opening": "coilworksStreet",
  "c7-t1": "neonRoof",
  "c7-t2": "darkStreet",
  "c7-t4": "tramDepot",
  "c7-s2": "worksFloor",
  "c7-t5": "magnetYard",
  "c7-t6": "yardGate",
  "c7-t7": "ringStair",
  "c7-t8": "conductorRing",
  "c8.opening": "nightRoad",
  "finale-t1": "hunt",
  "finale-t2": "tunnelEnd",
  "finale-t3": "stones",
  "finale-t4": "openFloor",
  "finale-t5": "spireFoot",
};

/** The scene a stop sits in. */
export const sceneOf = (stopId: string): TrailSceneId =>
  TRAIL_SCENES[stopId] ?? "meadow";
