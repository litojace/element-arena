import type { CharacterId } from "@arena/shared";

/**
 * How each skill still on its synthesized cast could sound in parts, for the
 * owner to weigh before any is made (docs/audio/skill-timing.md prints
 * them). Built on the identities and motifs in docs/audio/skill-sounds.md.
 * A champion leaves this list when its recordings are in
 * apps/client/src/skill-audio/kits/ (tests/unit/skill-timing.test.ts).
 */

/** OpenGameArt pages whose only licence is CC0, read on 22 Dec 2026. */
export const RECORDING_PAGES = {
  bangs: { page: "25-cc0-bang-firework-sfx", author: "rubberduck" },
  bells: { page: "bell-dingschimes", author: "PWL" },
  birds: { page: "ambient-bird-sounds", author: "isaiah658" },
  breaking: { page: "75-cc0-breaking-falling-hit-sfx", author: "rubberduck" },
  buzz: { page: "electric-buzz", author: "themightyglider" },
  creatures: { page: "80-cc0-creature-sfx", author: "rubberduck" },
  earth: { page: "earth-element-magic-spell", author: "qubodup" },
  electricity: { page: "electricity-game-sound-pack", author: "faxcorp" },
  fire: { page: "fire-crackling", author: "AntumDeluge" },
  flame: { page: "catching-fire", author: "themightyglider" },
  freeze: { page: "freeze-spell-0", author: "artisticdude" },
  ghostBreath: { page: "ghost-breath", author: "qubodup" },
  ice: { page: "ice-breakingshattering", author: "IgnasD" },
  panFlute: { page: "wip-raw-pan-flute-audio", author: "pattingthestar" },
  pops: { page: "pop-sounds", author: "cogitollc" },
  rpg: { page: "80-cc0-rpg-sfx", author: "rubberduck" },
  rumble: { page: "muffled-distant-explosion", author: "NenadSimic" },
  rustles: { page: "20-rustles-dry-leaves", author: "qubodup" },
  sfx: { page: "100-cc0-sfx", author: "rubberduck" },
  sfx2: { page: "100-cc0-sfx-2", author: "rubberduck" },
  snow: { page: "4-dry-snow-steps", author: "qubodup" },
  sparks: { page: "electricity-sound-effects-0", author: "BMacZero" },
  swishes: { page: "swishes-sound-pack", author: "artisticdude" },
  theremin: { page: "theremin-sci-fi-sparkles", author: "Zane Little Music" },
  water: { page: "40-cc0-water-splash-slime-sfx", author: "rubberduck" },
  wind: { page: "wind-whoosh-loop", author: "SketchMan3" },
  wings: { page: "dragon-flap-0", author: "VishwaJai" },
  woodMetal: { page: "100-cc0-metal-and-wood-sfx", author: "rubberduck" },
} as const satisfies Record<string, { page: string; author: string }>;
export type RecordingPage = keyof typeof RECORDING_PAGES;

export interface SoundIdea {
  /** Its material, then how it starts, holds, repeats and ends. */
  idea: string;
  /** The recordings it would be cut from; the rest is synthesized. */
  from: readonly RecordingPage[];
}
const idea = (text: string, ...from: RecordingPage[]): SoundIdea => ({
  idea: text,
  from,
});

export const SOUND_IDEAS: Partial<
  Record<CharacterId, Readonly<Record<string, SoundIdea>>>
> = {
  cindrake: {
    "cinder-snap": idea(
      "Hot snap: a dry crack with a spit of sparks. Three takes.",
      "fire",
      "bangs",
    ),
    "crest-flare": idea(
      'Flame: "FWASH" and the motif on the press; a short roar holds with the breath, a puff on each burn, and it sucks shut.',
      "rpg",
      "flame",
    ),
    "magma-leap": idea(
      'Lava: a springy "hup" and a rush of air for the leap; "SPLORCH", two blorps and a sizzle where it lands.',
      "water",
      "rpg",
      "swishes",
    ),
    "heat-cracks": idea(
      "Splitting rock: a crack on the press; a low simmer holds; each strike is another crack with a small blorp; it cools with a tick.",
      "breaking",
      "fire",
      "water",
    ),
    "sunfire-pillar": idea(
      'Roaring fire: an inhale while it winds up; "FWOOOM" and the motif; the roar holds while the pillar burns, a thump on each strike; it gutters out.',
      "flame",
      "rpg",
      "rumble",
    ),
  },
  tidefin: {
    "tide-needle": idea("Water: a quick squirt. Three takes.", "water"),
    "gill-siphon": idea(
      "A straw in a drink: a slurp latches on; a gurgle holds with the link; a bubble pops up the line on each drain, a little higher each time; a wet pop lets go.",
      "water",
      "pops",
    ),
    "river-dash": idea(
      "Splash: a swoosh of spray as long as the dash; a slap of water if it hits.",
      "water",
      "swishes",
    ),
    "tide-double": idea(
      'Bubbles: "bloop-bloop" (the motif) as the double pops out; a very soft bubbling holds while it stands; one pop when it bursts.',
      "water",
      "pops",
    ),
    "riptide-wave": idea(
      "A big wave: a swell pulls back while it winds up; the crash and the motif; rushing water holds while the waves roll; a slap on each hit; it drains away.",
      "water",
      "sfx2",
    ),
  },
  auralynx: {
    "prism-jab": idea(
      "Crystal: a knuckle knocks on glass. Three takes.",
      "sfx",
    ),
    "prism-shot": idea(
      "Crystal: a struck shard rings and flies off, thinning as it goes.",
      "sfx",
      "bells",
    ),
    "shatter-paw": idea(
      "A heavy paw on crystal: thud and crack together, shards tinkling down.",
      "breaking",
      "sfx2",
    ),
    "facet-guard": idea(
      'Facets: a vault, then "shing"; a calm glass hum holds as long as the guard; the gong\'s fifth answers a hit it turns; it folds with a click.',
      "sfx",
      "bells",
      "rpg",
    ),
    "crystal-cage": idea(
      "Temple gong: crystals creak up while it winds up; the gong and a snap shut; a low ring holds with the cage; it breaks into shards.",
      "sfx",
      "breaking",
    ),
  },
  lumoth: {
    glint: idea("Glitter: one small star twinkles. Three takes.", "bells"),
    "wing-dust": idea(
      "Soft wings: one flap, then a sparkle for each of the motes, climbing.",
      "wings",
      "bells",
    ),
    "eyespot-flash": idea(
      'Light: a flutter snaps open, "pwing!", and a quick shimmer.',
      "wings",
      "theremin",
    ),
    kindle: idea(
      "Warm light: the wings speed up and the motif lights; a faint warm flutter holds while it is lit; it dims with one falling twinkle.",
      "wings",
      "bells",
    ),
    "radiant-flare": idea(
      "A lamp: a flutter while it winds up; a glow opens; a pulsing hum holds and quickens towards the flash; a bright bloom with the motif, dust settling.",
      "wings",
      "bells",
      "bangs",
    ),
  },
  mystowl: {
    "mind-dart": idea(
      "Mind: a soft warble, a small ripple in the air. Three takes.",
      "theremin",
    ),
    "third-eye-ray": idea(
      "Mind: the eye blinks open with a click, and a held eerie fifth bends away.",
      "theremin",
      "woodMetal",
    ),
    hush: idea(
      'Breath: a push of air, then "shhh" closing down to quiet.',
      "creatures",
      "swishes",
    ),
    "wing-cloak": idea(
      "Big soft wings: two flaps fold shut; a glassy hum holds with the shield; a tap when it stops a hit; one flap opens it.",
      "wings",
      "sfx",
    ),
    "mind-maze": idea(
      "Hoots and mind: a breath in while it winds up; two hoots and two chords swirling apart; they snap together as the maze shuts.",
      "panFlute",
      "theremin",
    ),
  },
  terradon: {
    "boulder-swipe": idea(
      "Rock: a dull thud and a pinch of gravel. Three takes.",
      "breaking",
      "rpg",
    ),
    "shell-ricochet": idea(
      'Shell: "tok", then stone rolling for as long as it slides; a second "tok" and a grunt of rock on a hit.',
      "breaking",
      "woodMetal",
    ),
    "shell-up": idea(
      'Shell: a snug "clunk"; a sleepy snore holds while it is tucked in; "tok" and a dusty puff as it bursts out.',
      "creatures",
      "woodMetal",
      "breaking",
    ),
    aftershock: idea(
      "Ground: a crack on the press; a low grumble holds; each shock is a thud with stones hopping; pebbles settle.",
      "earth",
      "breaking",
      "rumble",
    ),
    "mountain-wake": idea(
      'A mountain: a yawn, then "bom-bom" and a roar of rock; a slow stone breath holds while it is huge; it sits down with a long sigh and gravel.',
      "creatures",
      "earth",
      "rumble",
    ),
  },
  duskveil: {
    "lantern-wisp": idea(
      "Ghost: a small puff with an airy tail. Three takes.",
      "ghostBreath",
      "flame",
    ),
    "shade-crawl": idea(
      "Shadow: a whisper slithers out and a soft snap closes it.",
      "ghostBreath",
      "swishes",
    ),
    ghostfire: idea(
      "Ghost flames: three little flickers one after another, each a step higher.",
      "flame",
      "ghostBreath",
    ),
    "haunted-lantern": idea(
      'An old lantern: it creaks onto its hook; a faint flame holds; each pulse is a clink and a ghost\'s "oo"; the flame is blown out.',
      "woodMetal",
      "fire",
      "rpg",
    ),
    "wraith-hunt": idea(
      'A sweet wraith: a cold breath while it winds up; "oo-OO"; an airy moan holds and follows it round the court; a swipe on each strike; it fades with a sigh.',
      "ghostBreath",
      "creatures",
      "swishes",
    ),
  },
  coilemur: {
    "coil-swipe": idea(
      "Metal and current: a buzzy swipe. Three takes.",
      "swishes",
      "buzz",
    ),
    "magnet-lash": idea(
      'Magnet: a coil winds tight; a tail crack; a "zhoop" that falls with the shot.',
      "electricity",
      "swishes",
    ),
    "static-clamp": idea(
      'Metal: "clank" as it bites; a charge climbs for as long as it holds; it goes off with a "POK" and a spark.',
      "woodMetal",
      "electricity",
      "sparks",
    ),
    "live-wire": idea(
      "A tense wire: a hook of current while it winds up; a zap and the motif; a thin buzz holds while the wire is on; a tick of current on each jolt; the wire twangs off.",
      "buzz",
      "sparks",
      "woodMetal",
    ),
    electromagnet: idea(
      "A big magnet: a switch thrown and a deep hum that holds; loose metal rattles on each pull; it powers down.",
      "electricity",
      "woodMetal",
      "sfx",
    ),
  },
  glacelle: {
    "rime-shard": idea('Ice: a crystal "tink". Three takes.', "sfx", "ice"),
    "black-ice": idea(
      "A frozen lake: a creak while it winds up; ice races out with a glassy slide; a faint creaking holds; a tick of frost on each pulse; it cracks up.",
      "ice",
      "snow",
      "freeze",
    ),
    "frost-bloom": idea(
      'Frost: petals crackle open while it grows; it freezes with a crack and "ting-ting".',
      "freeze",
      "ice",
      "sfx",
    ),
    "frost-breath": idea(
      "Cold breath: an airy blow holds exactly as long as she breathes, a sprinkle of ice on each chill; it stops short if she is stopped.",
      "wind",
      "ice",
    ),
    whiteout: idea(
      "Blizzard: a breath in while it winds up; the first gust and a crack; a soft howl holds with the storm; a gust of ice on each pulse; snow settles, the motif far off.",
      "wind",
      "freeze",
      "ice",
    ),
  },
  halcyra: {
    "aura-quill": idea(
      "A feather: a thin whistle past the ear. Three takes.",
      "swishes",
    ),
    "pinning-quill": idea(
      'A heavy quill: "thwip", then a woody "thwack" and a ringing leash where it pins someone.',
      "swishes",
      "woodMetal",
    ),
    "focus-shot": idea(
      "Crystal and light: a tone narrows while she aims; a crack and a zing; the wind-up is cut off if she is stopped.",
      "sfx",
      "bangs",
    ),
    "halcyon-rewind": idea(
      'Time: a shimmer played backwards, then "kee-kee" where she lands.',
      "bells",
      "swishes",
    ),
    "skyline-lance": idea(
      '"Kee-kee": a tone draws tight for the whole wind-up, then a pause of nothing, and a piercing crack that rolls away over the court.',
      "birds",
      "bangs",
      "sfx",
    ),
  },
  sunbara: {
    sunseed: idea("Warm pop, like a cork. Three takes.", "pops"),
    "yuzu-toss": idea(
      'Fruit: a juicy "boing" on the throw, a splash of yuzu where it lands.',
      "water",
      "sfx",
    ),
    "warm-spring": idea(
      "A hot spring: a plop and the motif; cosy bubbling holds as long as the spring; one round bubble on each heal; a last sigh of steam.",
      "water",
      "creatures",
    ),
    daybreak: idea(
      "Dawn: a warm chord swells quickly into a bright, soft burst.",
      "bells",
      "bangs",
    ),
    sunlink: idea(
      "Sunlight: the motif as the link catches; a warm chord holds with it, glitter drifting; it lets go with a falling third, or at once if it is broken.",
      "bells",
      "theremin",
    ),
  },
  astrabun: {
    "mallet-bop": idea('Mallet: a hollow "bonk". Three takes.', "woodMetal"),
    "moon-hop": idea(
      'Spring: "boing" up, a sparkle, soft feet down.',
      "sfx",
      "bells",
    ),
    "mochi-pound": idea(
      "Mochi: a squishy pound for each of the three hits, the last one the biggest.",
      "water",
      "woodMetal",
    ),
    "sticky-mochi": idea(
      "Mochi: a gloopy throw, and a splat with a stretch where it sticks.",
      "water",
    ),
    "full-moon": idea(
      'The moon: a spring coils while it winds up; the octave "boing" and a giant soft crash, sparkles raining.',
      "sfx",
      "rumble",
      "bells",
    ),
  },
  wombolder: {
    "rump-bump": idea('A fluffy "bwump". Three takes.', "breaking", "sfx"),
    "burrow-rush": idea(
      "Dirt: digging for as long as the charge, then a solid bump on whoever it meets.",
      "rpg",
      "breaking",
    ),
    "bush-boomerang": idea(
      "A bush: leaves whir out, louder again on the way back, and a rustly catch; the whir follows the shot.",
      "rustles",
      "swishes",
    ),
    "grudge-thump": idea(
      'A stomp: "dun-dun" and a "hmph"; a low grumble holds while it braces; a snort as it lets go.',
      "breaking",
      "creatures",
    ),
    landslide: idea(
      'Rockfall: the ground grumbles while it winds up; "dun-dun" and boulders rolling for the whole rush; a crash on a hit; stones settle.',
      "breaking",
      "earth",
      "rumble",
    ),
  },
  shadopus: {
    "tentacle-lash": idea('A wet "thwap". Three takes.', "water", "swishes"),
    "ink-jet": idea("Ink: a squirt with a gloop behind it.", "water"),
    "ink-strike": idea("A swish and a sneaky, wet stab.", "swishes", "water"),
    "ink-cloud": idea(
      'Ink: "poof", the motif sliding away; a quiet underwater hush holds for you alone while hidden, so it never gives you away; a drip as you show again.',
      "water",
      "swishes",
    ),
    "kraken-grasp": idea(
      "Tentacles: a squelch gathers while it winds up; a grab; a stretch holds while they are held; a hurl and a slam where they land.",
      "water",
      "swishes",
      "rumble",
    ),
  },
  pangrove: {
    "scale-swipe": idea(
      "Leaves and wood: a rustly swipe and a knock of scales. Three takes.",
      "rustles",
      "woodMetal",
    ),
    "tongue-grapple": idea(
      'Tongue: a sticky "thwip!", and a zip as long as the pull.',
      "water",
      "swishes",
    ),
    "scale-shrapnel": idea(
      "Scales: the motif's two knocks, then one burst of wood chips for all twelve, spraying to both sides.",
      "woodMetal",
      "swishes",
    ),
    tunnel: idea(
      "Dirt: a dive; muffled digging holds while it is under; it bursts up in soil and leaves.",
      "rpg",
      "rustles",
      "breaking",
    ),
    "leaf-storm": idea(
      "A whirl of leaves: the motif and a rush; the whirl holds and turns with the blades; a slice of leaves on each hit; one last big gust throws them out.",
      "rustles",
      "wind",
      "swishes",
    ),
  },
};
