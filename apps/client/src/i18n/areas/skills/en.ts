/**
 * Fighters' skills (packages/shared: CHARACTERS, COMBOS, PASSIVES),
 * translated by id where they show: the roster and a fighter's page
 * (screens/roster-view.ts), the skill window (skills-window.ts), Settings →
 * Your skills, the battle HUD's titles and touch buttons, and the ultimate's
 * name over its caster (main.ts). Keys start with "skills.".
 * docs/localization.md: the voice of each language.
 *
 * - `skills.role.<fighter>` and `skills.bio.<fighter>`: a fighter's role
 *   and its blurb.
 * - `skills.name.<ability>` and `skills.text.<ability>`: each basic attack
 *   and skill, by the ability's id. Fighter names stay names.
 * - `skills.combo.<fighter>` (the mark's name) and `.text`.
 * - `skills.passive.<id>` and `.text`.
 *
 * Each line is the data's English word for word
 * (tests/unit/i18n-skills.test.ts): when the data changes, the test says
 * which translations need a look. Pyranda's "fire fox" takes curly quotes
 * here, since a line has no straight ones.
 *
 * The English names stay the internal ids of the skill icons
 * (ability-icons.ts, skill-art.ts): only what is shown is translated
 * (skill-words.ts).
 */
export const skills = {
  // Voltkit
  "skills.role.voltkit": "Ranged speedster",
  "skills.bio.voltkit":
    "A sugar-glider kit packing static in its antennae. Glides over trouble, shockingly deadly at range.",
  "skills.name.spark-dart": "Spark Dart",
  "skills.text.spark-dart": "A fast electric bolt.",
  "skills.name.static-lance": "Static Lance",
  "skills.text.static-lance": "A fast bolt toward your aim. Briefly paralyzes.",
  "skills.name.lightning-rod": "Lightning Rod",
  "skills.text.lightning-rod":
    "Plant a rod at your aim for 3 seconds: enemies crossing the line from you to it are hit and paralyzed. Walls cut the line.",
  "skills.name.static-glide": "Static Glide",
  "skills.text.static-glide":
    "A pop shoves and slows nearby enemies, then you glide: airborne and 30% faster.",
  "skills.name.thunderstorm": "Thunderstorm",
  "skills.text.thunderstorm":
    "Four bolts strike the enemy nearest your aim, anywhere on the court. Each paralyzes.",
  "skills.combo.voltkit": "Charged",
  "skills.combo.voltkit.text":
    "Static Glide charges Voltkit. A Static Lance thrown while Charged stuns instead of paralyzing.",

  // Cindrake
  "skills.role.cindrake": "Burst damage fighter",
  "skills.bio.cindrake":
    "A stout magma newt with a living flame crest. Layers burns, hits hardest up close. Small but spicy.",
  "skills.name.cinder-snap": "Cinder Snap",
  "skills.text.cinder-snap": "A short burst of fire in front of you.",
  "skills.name.crest-flare": "Crest Flare",
  "skills.text.crest-flare": "A short cone of fire for half a second. Burns.",
  "skills.name.magma-leap": "Magma Leap",
  "skills.text.magma-leap":
    "Leap toward your aim, over ground attacks, and erupt where you land. Burns.",
  "skills.name.heat-cracks": "Heat Cracks",
  "skills.text.heat-cracks":
    "Your cracks split open for 2.5 seconds, scorching enemies close by.",
  "skills.name.sunfire-pillar": "Sunfire Pillar",
  "skills.text.sunfire-pillar":
    "A pillar of fire that follows your aim for 3 seconds. Burns.",
  "skills.combo.cindrake": "Scorched",
  "skills.combo.cindrake.text":
    "Crest Flare scorches. Magma Leap lands 35% harder on Scorched targets and burns twice as long.",

  // Tidefin
  "skills.role.tidefin": "Agile assassin",
  "skills.bio.tidefin":
    "An axolotl duelist in a river sash. Fastest one here: pokes, slips away, regrows, then finishes you.",
  "skills.name.tide-needle": "Tide Needle",
  "skills.text.tide-needle": "A fast water bolt.",
  "skills.name.gill-siphon": "Gill Siphon",
  "skills.text.gill-siphon":
    "Tether the enemy nearest your aim for 2 seconds, draining it: you heal half the damage.",
  "skills.name.river-dash": "River Dash",
  "skills.text.river-dash":
    "Dash along your aim, straight through enemies. Pass through one and the cooldown drops to 3 seconds.",
  "skills.name.tide-double": "Tide Double",
  "skills.text.tide-double":
    "Leave a double that blocks one shot, then dart away faster, healing a little.",
  "skills.name.riptide-wave": "Riptide Wave",
  "skills.text.riptide-wave":
    "Two walls of water roll across the court along your aim, over walls, carrying enemies. Carried into a wall, they're stunned.",
  "skills.combo.tidefin": "Soaked",
  "skills.combo.tidefin.text":
    "River Dash soaks enemies it goes through. Riptide Wave deals 30% more to Soaked targets.",

  // Auralynx
  "skills.role.auralynx": "Counter specialist",
  "skills.bio.auralynx":
    "A crystal-fisted lynx monk. Durable, patient, brutal on careless attacks. Swing wild, get bonked.",
  "skills.name.prism-jab": "Prism Jab",
  "skills.text.prism-jab": "A close-range energy punch.",
  "skills.name.prism-shot": "Prism Shot",
  "skills.text.prism-shot": "Fling a crystal shard that slows.",
  "skills.name.shatter-paw": "Shatter Paw",
  "skills.text.shatter-paw": "A paw smash: big knockback and a brief stun.",
  "skills.name.facet-guard": "Facet Guard",
  "skills.text.facet-guard":
    "Vault toward your aim. For 1.6 seconds, shots deal half damage and 35% bounces back; hits up close deal 30% less.",
  "skills.name.crystal-cage": "Crystal Cage",
  "skills.text.crystal-cage":
    "A ring of crystal rises around you for 2.5 seconds: nothing crosses it. Enemies inside take damage and are drawn in.",
  "skills.combo.auralynx": "Primed",
  "skills.combo.auralynx.text":
    "Refract a shot with Facet Guard to prime Shatter Paw: 40% more damage and a longer stun.",

  // Lumoth
  "skills.role.lumoth": "Versatile fighter",
  "skills.bio.lumoth":
    "A fluffy moth that sheds glowing dust. Balanced at every range; pop Kindle and every fight becomes a race.",
  "skills.name.glint": "Glint",
  "skills.text.glint": "A glowing little star bolt.",
  "skills.name.wing-dust": "Wing Dust",
  "skills.text.wing-dust": "Five motes of wing dust in a spread.",
  "skills.name.eyespot-flash": "Eyespot Flash",
  "skills.text.eyespot-flash":
    "Hit enemies close by; those aiming at you are stunned.",
  "skills.name.kindle": "Kindle",
  "skills.text.kindle":
    "For 5 seconds, deal 25% more damage and attack 30% faster.",
  "skills.name.radiant-flare": "Radiant Flare",
  "skills.text.radiant-flare":
    "A flare at your aim draws nearby enemies in for 2 seconds, then bursts and stuns.",
  "skills.combo.lumoth": "Kindled",
  "skills.combo.lumoth.text":
    "Radiant Flare cast while Kindled draws in and bursts 25% wider.",

  // Mystowl
  "skills.role.mystowl": "High-power duelist",
  "skills.bio.mystowl":
    "A floating three-eyed owl that sees it all coming. Slow, heavy attacks; owns space with its third-eye ray, a silencing hush and its wing cloak.",
  "skills.name.mind-dart": "Mind Dart",
  "skills.text.mind-dart": "A psychic bolt.",
  "skills.name.third-eye-ray": "Third-Eye Ray",
  "skills.text.third-eye-ray":
    "An instant beam toward your aim. Slows. Walls block it.",
  "skills.name.hush": "Hush",
  "skills.text.hush":
    "Push back nearby enemies and Silence them: no skills for 1.2 seconds. Shh.",
  "skills.name.wing-cloak": "Wing Cloak",
  "skills.text.wing-cloak": "Block 60% of damage for 3 seconds.",
  "skills.name.mind-maze": "Mind Maze",
  "skills.text.mind-maze":
    "A maze at your aim: enemies caught take damage and are Confused, their movement reversed.",
  "skills.combo.mystowl": "Dazed",
  "skills.combo.mystowl.text":
    "Hush dazes. Mind Maze deals 40% more to Dazed targets.",

  // Terradon
  "skills.role.terradon": "Defensive tank",
  "skills.bio.terradon":
    "A sleepy boulder tortoise who moves the ground itself. Ricochets off walls in its shell, shakes the court, then wakes up as a walking mountain.",
  "skills.name.boulder-swipe": "Boulder Swipe",
  "skills.text.boulder-swipe": "A wide swing in front of you.",
  "skills.name.shell-ricochet": "Shell Ricochet",
  "skills.text.shell-ricochet":
    "Shoot along your aim in your shell, bouncing off up to 2 walls and knocking enemies aside.",
  "skills.name.shell-up": "Shell Up",
  "skills.text.shell-up":
    "Shell up for 1.5 seconds (you can't move): take 45% less damage, bounce 40% of shots back and heal, then burst out, shoving enemies away.",
  "skills.name.aftershock": "Aftershock",
  "skills.text.aftershock":
    "The ground around you shakes for 3 seconds: enemies who move are hit and slowed; a dash or jump stuns them.",
  "skills.name.mountain-wake": "Mountain Wake",
  "skills.text.mountain-wake":
    "Become a mountain for 4 seconds: 40% faster, bigger and unstoppable. Enemies you walk into are thrown aside.",
  "skills.combo.terradon": "Shaken",
  "skills.combo.terradon.text":
    "Aftershock shakes enemies. Shell Ricochet hits a Shaken enemy 30% harder and stuns it for 0.8 seconds.",

  // Duskveil
  "skills.role.duskveil": "Trickster / area control",
  "skills.bio.duskveil":
    "A hooded lantern wisp, spooky but sweet. Hangs its haunted lantern to hold ground, then strikes from the shadows at anything its ghostfire lights up.",
  "skills.name.lantern-wisp": "Lantern Wisp",
  "skills.text.lantern-wisp": "A ghostly bolt.",
  "skills.name.shade-crawl": "Shade Crawl",
  "skills.text.shade-crawl":
    "Your shadow binds the first enemy it reaches: damage and a short Root (no moving or dashing).",
  "skills.name.ghostfire": "Ghostfire",
  "skills.text.ghostfire":
    "Three ghost flames that burn and light the target up (Lit).",
  "skills.name.haunted-lantern": "Haunted Lantern",
  "skills.text.haunted-lantern":
    "Hang your lantern at your aim: for 4 seconds it shoots the nearest enemy in its light.",
  "skills.name.wraith-hunt": "Wraith Hunt",
  "skills.text.wraith-hunt":
    "A wraith hunts the nearest enemy for 3 seconds, through walls. It knocks out an enemy under 20% health.",
  "skills.combo.duskveil": "Lit",
  "skills.combo.duskveil.text":
    "Ghostfire lights enemies up. Shade Crawl deals 25% more to Lit targets and roots them for 0.9 seconds.",

  // Coilemur
  "skills.role.coilemur": "Grappler",
  "skills.bio.coilemur":
    "A ring-tailed lemur whose tail is a living electromagnet. Yanks runners back in and won't let go. Clingy.",
  "skills.name.coil-swipe": "Coil Swipe",
  "skills.text.coil-swipe": "A quick crackling swipe in front of you.",
  "skills.name.magnet-lash": "Magnet Lash",
  "skills.text.magnet-lash":
    "Crack your tail toward your aim: the first enemy hit is dragged to you.",
  "skills.name.static-clamp": "Static Clamp",
  "skills.text.static-clamp":
    "Clamp a charge on the enemy in front. It goes off a moment later, paralyzing and arcing to enemies nearby.",
  "skills.name.live-wire": "Live Wire",
  "skills.text.live-wire":
    "Run 30% faster and wire the enemy nearest your aim for 2.5 seconds. If it gets too far, the wire yanks it back and paralyzes it.",
  "skills.name.electromagnet": "Electromagnet",
  "skills.text.electromagnet":
    "For 2 seconds, drag every nearby enemy toward you and shock them.",
  "skills.combo.coilemur": "Magnetised",
  "skills.combo.coilemur.text":
    "Magnet Lash magnetises. Static Clamp on a Magnetised target goes off at once, deals 35% more and stuns.",

  // Pyranda
  "skills.role.pyranda": "Artillery",
  "skills.bio.pyranda":
    "A shy red panda, the “fire fox”, with a flame at the tip of its tail. Lobs burning chestnuts from the back line and hides in its fluffy tail when caught.",
  "skills.name.ember-lob": "Ember Lob",
  "skills.text.ember-lob":
    "A long-range ember. Knocks back enemies it hits up close.",
  "skills.name.chestnut-mortar": "Chestnut Mortar",
  "skills.text.chestnut-mortar":
    "Lob a burning chestnut over walls to your aim. Burns.",
  "skills.name.hot-coals": "Hot Coals",
  "skills.text.hot-coals":
    "Scatter hot coals for 4 seconds that burn anyone standing in them.",
  "skills.name.ember-curtain": "Ember Curtain",
  "skills.text.ember-curtain":
    "A curtain of embers across your aim for 3 seconds: it burns up enemy shots, and burns and knocks back enemies on it.",
  "skills.name.chestnut-storm": "Chestnut Storm",
  "skills.text.chestnut-storm":
    "Five chestnut blasts creep along your aim, over walls: damage, a burn and a shove.",
  "skills.combo.pyranda": "Toasted",
  "skills.combo.pyranda.text":
    "Hot Coals toast enemies. Chestnut Mortar deals 30% more to Toasted targets.",

  // Glacelle
  "skills.role.glacelle": "Frost controller",
  "skills.bio.glacelle":
    "A floating sea angel from the ice shelf, cute and very cold. Slows, then freezes you solid; the only champion with true Freeze.",
  "skills.name.rime-shard": "Rime Shard",
  "skills.text.rime-shard": "A small shard of ice.",
  "skills.name.black-ice": "Black Ice",
  "skills.text.black-ice":
    "Black ice at your aim for 2 seconds: enemies on it slide about and take damage.",
  "skills.name.frost-bloom": "Frost Bloom",
  "skills.text.frost-bloom":
    "Frost blooms at your aim and, after a moment, freezes everyone inside.",
  "skills.name.frost-breath": "Frost Breath",
  "skills.text.frost-breath":
    "A freezing cone for 1 second that slows. Four breaths in a row freeze an enemy solid.",
  "skills.name.whiteout": "Whiteout",
  "skills.text.whiteout":
    "A blizzard at your aim for 2.6 seconds: the first gust freezes, the rest sting.",
  "skills.combo.glacelle": "Chilled",
  "skills.combo.glacelle.text":
    "Black Ice chills. Frost Bloom hits Chilled targets 30% harder and freezes them longer.",

  // Halcyra
  "skills.role.halcyra": "Marksman",
  "skills.bio.halcyra":
    "A kingfisher focusing aura through a crystal beak. Longest reach in the arena, frailest body. Pure sniper.",
  "skills.name.aura-quill": "Aura Quill",
  "skills.text.aura-quill":
    "A fast, long-range feather: up to 50% more damage the farther it flies.",
  "skills.name.pinning-quill": "Pinning Quill",
  "skills.text.pinning-quill":
    "A heavy quill that leashes its target for 1.4 seconds: it can't stray far from where it was hit.",
  "skills.name.focus-shot": "Focus Shot",
  "skills.text.focus-shot":
    "Aim a moment, then fire an instant beam across the court: more damage at long range. Walls block it.",
  "skills.name.halcyon-rewind": "Halcyon Rewind",
  "skills.text.halcyon-rewind":
    "Dive back to where you were 2 seconds ago and win back some of the health lost since.",
  "skills.name.skyline-lance": "Skyline Lance",
  "skills.text.skyline-lance":
    "After a long charge, a lance of aura across the whole court. Walls and decoys stop it.",
  "skills.combo.halcyra": "Pinned",
  "skills.combo.halcyra.text":
    "Pinning Quill pins its target on a leash. Focus Shot deals 35% more to a Pinned target.",

  // Sunbara
  "skills.role.sunbara": "Support",
  "skills.bio.sunbara":
    "A capybara who sunbathes with a glowing yuzu on its head. Everyone's bestie; heals the team from afar.",
  "skills.name.sunseed": "Sunseed",
  "skills.text.sunseed": "A warm seed of light.",
  "skills.name.yuzu-toss": "Yuzu Toss",
  "skills.text.yuzu-toss":
    "A bursting yuzu: you heal a fifth of the damage it deals.",
  "skills.name.warm-spring": "Warm Spring",
  "skills.text.warm-spring":
    "Open a warm spring at your aim for 3.5 seconds: it heals allies inside, and you for half. So cozy.",
  "skills.name.daybreak": "Daybreak",
  "skills.text.daybreak": "A flash of light around you that briefly stuns.",
  "skills.name.sunlink": "Sunlink",
  "skills.text.sunlink":
    "Link the ally nearest your aim with sunlight, healing them for 4 seconds. With no ally in reach, you heal yourself (less).",
  "skills.combo.sunbara": "Zested",
  "skills.combo.sunbara.text":
    "Yuzu Toss zests enemies. Daybreak stuns Zested targets almost twice as long.",

  // Astrabun
  "skills.role.astrabun": "Blink duelist",
  "skills.bio.astrabun":
    "A moon rabbit with a mochi mallet. Hops through space to land right on top of you.",
  "skills.name.mallet-bop": "Mallet Bop",
  "skills.text.mallet-bop": "A bonk with the mochi mallet.",
  "skills.name.moon-hop": "Moon Hop",
  "skills.text.moon-hop":
    "Teleport toward your aim (not through walls), with a small burst where you land.",
  "skills.name.mochi-pound": "Mochi Pound",
  "skills.text.mochi-pound":
    "Three mallet pounds: cast again within 1.4 seconds for the next. The third stuns and knocks back.",
  "skills.name.sticky-mochi": "Sticky Mochi",
  "skills.text.sticky-mochi":
    "Sticky mochi: the first enemy hit is Grounded for 0.9 seconds (no dash or jump).",
  "skills.name.full-moon": "Full Moon",
  "skills.text.full-moon":
    "Rise, then crash down at your aim in a big shockwave.",
  "skills.combo.astrabun": "Moonlit",
  "skills.combo.astrabun.text":
    "The first Mochi Pound within 2 seconds of a Moon Hop deals 35% more.",

  // Wombolder
  "skills.role.wombolder": "Charger",
  "skills.bio.wombolder":
    "A wombat with a boulder of a rump. Bulldozes in, blocks with it (yes, really), never stops digging.",
  "skills.name.rump-bump": "Rump Bump",
  "skills.text.rump-bump": "A wide shove of the mighty rump.",
  "skills.name.burrow-rush": "Burrow Rush",
  "skills.text.burrow-rush":
    "Charge toward your aim: the first enemy hit is knocked back and stunned, harder into a wall.",
  "skills.name.bush-boomerang": "Bush Boomerang",
  "skills.text.bush-boomerang":
    "A boomerang that hits enemies on the way out and again on the way back.",
  "skills.name.grudge-thump": "Grudge Thump",
  "skills.text.grudge-thump":
    "Taunt nearby enemies for 1.1 seconds: they must walk at you. You're Braced: no knockback or pulls.",
  "skills.name.landslide": "Landslide",
  "skills.text.landslide":
    "A long, unstoppable charge that erupts on impact. More damage into a wall.",
  "skills.combo.wombolder": "Pelted",
  "skills.combo.wombolder.text":
    "Bush Boomerang pelts. Burrow Rush hits Pelted targets 30% harder and stuns longer.",

  // Shadopus
  "skills.role.shadopus": "Stealth assassin",
  "skills.bio.shadopus":
    "A midnight octopus that vanishes in its own ink. Fragile, fast, and gone before you turn around.",
  "skills.name.tentacle-lash": "Tentacle Lash",
  "skills.text.tentacle-lash": "A quick lash of tentacles.",
  "skills.name.ink-jet": "Ink Jet",
  "skills.text.ink-jet":
    "Ink in their eyes: Blinded for 0.7 seconds, their basic attacks miss.",
  "skills.name.ink-strike": "Ink Strike",
  "skills.text.ink-strike": "A sharp eight-armed strike in front of you.",
  "skills.name.ink-cloud": "Ink Cloud",
  "skills.text.ink-cloud":
    "Vanish for 2.5 seconds with a burst of speed. Casting or taking damage reveals you; your first hit after deals 30% more.",
  "skills.name.kraken-grasp": "Kraken Grasp",
  "skills.text.kraken-grasp":
    "Seize the enemy in front and hurl it toward your aim. More damage into a wall; enemies where it lands take half.",
  "skills.combo.shadopus": "Inked",
  "skills.combo.shadopus.text":
    "Ink Jet inks (and blinds) enemies. Ink Strike deals 40% more to Inked targets.",

  // Pangrove
  "skills.role.pangrove": "Armored burrower",
  "skills.bio.pangrove":
    "A pangolin whose scales are living leaves. Three armour plates soak up hits; it grapples in with its tongue, tunnels under the court to burst up beneath you, sheds its plates as blades, and whips them into a storm.",
  "skills.name.scale-swipe": "Scale Swipe",
  "skills.text.scale-swipe": "A swipe of leafy scales in front of you.",
  "skills.name.tongue-grapple": "Tongue Grapple",
  "skills.text.tongue-grapple":
    "A sticky tongue: the first enemy hit is slowed and you zip to it. Hit a wall and you zip to the wall.",
  "skills.name.scale-shrapnel": "Scale Shrapnel",
  "skills.text.scale-shrapnel":
    "Shed two armour plates as a fan of blades: more blades the more plates you have. They grow back.",
  "skills.name.tunnel": "Tunnel",
  "skills.text.tunnel":
    "Dig underground for up to 1 second (cast again to come up): nothing can hit you. Coming up flings nearby enemies and regrows a plate.",
  "skills.name.leaf-storm": "Leaf Storm",
  "skills.text.leaf-storm":
    "Three leaf blades circle you for 2.5 seconds, slowing and shoving enemies, then burst. Nothing knocks you back.",
  "skills.combo.pangrove": "Latched",
  "skills.combo.pangrove.text":
    "Tongue Grapple latches Pangrove on. Scale Shrapnel within 2.5 seconds deals 35% more.",

  // Mossloth
  "skills.role.mossloth": "Time gardener",
  "skills.bio.mossloth":
    "A three-toed sloth with a moss garden on its back. Moss grows while it stands still; it plants seeds that grow, slows time itself, and swaps places. Lazily, of course.",
  "skills.name.seed-spit": "Seed Spit",
  "skills.text.seed-spit": "Spit a hard seed.",
  "skills.name.seedling": "Seedling",
  "skills.text.seedling":
    "Plant a seed at your aim (up to 3). The first enemy to step on it is hit and Rooted, harder the more it has grown.",
  "skills.name.sloth-time": "Sloth Time",
  "skills.text.sloth-time":
    "A bubble at your aim for 3 seconds: enemies and their shots inside move at a third of their speed.",
  "skills.name.lazy-swap": "Lazy Swap",
  "skills.text.lazy-swap":
    "Swap places with the enemy or seedling of yours nearest your aim. A swapped enemy is slowed.",
  "skills.name.overgrowth": "Overgrowth",
  "skills.text.overgrowth":
    "A wild garden at your aim for 2.5 seconds slows enemies on it and roots whoever is still there at the end. Your seedlings bloom.",
  "skills.combo.mossloth": "Timelocked",
  "skills.combo.mossloth.text":
    "A seedling set off by an enemy with a harmful status (in Sloth Time, slowed by a swap, rooted) deals 40% more.",

  // Passives
  "skills.passive.plates": "Armour Plates",
  "skills.passive.plates.text":
    "Three leaf plates on your back. A hit of 10 damage or more breaks one, and only 40% of it gets through. After 2.5 seconds without taking damage they grow back, one every 2 seconds. Scale Shrapnel spends them; coming up from Tunnel grows one back.",
  "skills.passive.moss": "Moss",
  "skills.passive.moss.text":
    "Standing still grows moss: a stack every 0.5 seconds, up to 5. Each stack takes 5% off damage and heals 0.6 health a second; moving sheds it. Overgrowth grows it full.",
  // PvP rites: name, then what it changes.
  "skills.rite.voltkit-quick-lance": "Quick Lance",
  "skills.rite.voltkit-quick-lance.text": "Static Lance cooldown 8s → 6.5s.",
  "skills.rite.voltkit-tall-rod": "Tall Rod",
  "skills.rite.voltkit-tall-rod.text": "Lightning Rod stands 4s instead of 3s.",
  "skills.rite.voltkit-long-glide": "Long Glide",
  "skills.rite.voltkit-long-glide.text":
    "Static Glide lasts 2s instead of 1.4s.",
  "skills.rite.voltkit-hot-darts": "Hot Darts",
  "skills.rite.voltkit-hot-darts.text":
    "Spark Dart deals 7 damage instead of 6.",
  "skills.rite.voltkit-tailwind": "Tailwind",
  "skills.rite.voltkit-tailwind.text": "Static Glide cooldown 12s → 8s.",
  "skills.rite.voltkit-high-voltage": "High Voltage",
  "skills.rite.voltkit-high-voltage.text":
    "Lightning Rod's line hits for 11 instead of 8.",
  "skills.rite.cindrake-long-breath": "Long Breath",
  "skills.rite.cindrake-long-breath.text":
    "Crest Flare lasts 0.7s instead of 0.5s.",
  "skills.rite.cindrake-wide-eruption": "Wide Eruption",
  "skills.rite.cindrake-wide-eruption.text":
    "Magma Leap's eruption is 30% wider.",
  "skills.rite.cindrake-deep-cracks": "Deep Cracks",
  "skills.rite.cindrake-deep-cracks.text":
    "Heat Cracks lasts 3.5s instead of 2.5s.",
  "skills.rite.cindrake-searing-snap": "Searing Snap",
  "skills.rite.cindrake-searing-snap.text":
    "Cinder Snap deals 18 damage instead of 14.",
  "skills.rite.cindrake-solar-pillar": "Solar Pillar",
  "skills.rite.cindrake-solar-pillar.text":
    "Sunfire Pillar erupts instantly and is 25% wider.",
  "skills.rite.cindrake-burning-cracks": "Burning Cracks",
  "skills.rite.cindrake-burning-cracks.text":
    "Heat Cracks sets enemies on fire.",
  "skills.rite.tidefin-deep-siphon": "Deep Siphon",
  "skills.rite.tidefin-deep-siphon.text":
    "Gill Siphon lasts 3s instead of 2.1s.",
  "skills.rite.tidefin-long-dash": "Long Dash",
  "skills.rite.tidefin-long-dash.text": "River Dash goes 25% farther.",
  "skills.rite.tidefin-slipstream": "Slipstream",
  "skills.rite.tidefin-slipstream.text":
    "Tide Double's speed burst lasts 3s instead of 2s.",
  "skills.rite.tidefin-long-needle": "Long Needle",
  "skills.rite.tidefin-long-needle.text": "Tide Needle flies 25% further.",
  "skills.rite.tidefin-whitewater": "Whitewater",
  "skills.rite.tidefin-whitewater.text":
    "River Dash throws the enemies it goes through aside (a strong knockback) and deals 26 instead of 20.",
  "skills.rite.tidefin-thirsty-gills": "Thirsty Gills",
  "skills.rite.tidefin-thirsty-gills.text":
    "Gill Siphon drinks back all the damage it deals instead of half.",
  "skills.rite.auralynx-swift-prism": "Swift Prism",
  "skills.rite.auralynx-swift-prism.text": "Prism Shot flies 35% faster.",
  "skills.rite.auralynx-long-paw": "Long Paw",
  "skills.rite.auralynx-long-paw.text": "Shatter Paw reaches 20% further.",
  "skills.rite.auralynx-steady-guard": "Steady Guard",
  "skills.rite.auralynx-steady-guard.text":
    "Facet Guard lasts 2.2s instead of 1.6s.",
  "skills.rite.auralynx-hard-jab": "Hard Jab",
  "skills.rite.auralynx-hard-jab.text":
    "Prism Jab deals 14 damage instead of 12.",
  "skills.rite.auralynx-prism-burst": "Prism Burst",
  "skills.rite.auralynx-prism-burst.text":
    "Prism Shot explodes on impact, hitting everyone nearby.",
  "skills.rite.auralynx-long-cage": "Long Cage",
  "skills.rite.auralynx-long-cage.text":
    "Crystal Cage stands for 4s instead of 2.5s and deals 28 instead of 20.",
  "skills.rite.lumoth-dust-storm": "Dust Storm",
  "skills.rite.lumoth-dust-storm.text":
    "Wing Dust throws 7 motes of 7 damage instead of 5 of 8.",
  "skills.rite.lumoth-wide-wings": "Wide Wings",
  "skills.rite.lumoth-wide-wings.text": "Eyespot Flash reaches 20% further.",
  "skills.rite.lumoth-long-kindle": "Long Kindle",
  "skills.rite.lumoth-long-kindle.text": "Kindle lasts 6.5s instead of 5s.",
  "skills.rite.lumoth-bright-glint": "Bright Glint",
  "skills.rite.lumoth-bright-glint.text": "Glint deals 7 damage instead of 6.",
  "skills.rite.lumoth-quick-flare": "Quick Flare",
  "skills.rite.lumoth-quick-flare.text":
    "Radiant Flare charges in 0.15s instead of 0.35s.",
  "skills.rite.lumoth-dazzle": "Dazzle",
  "skills.rite.lumoth-dazzle.text":
    "Eyespot Flash stuns for 0.9s instead of 0.5s.",
  "skills.rite.mystowl-far-sight": "Far Sight",
  "skills.rite.mystowl-far-sight.text": "Third-Eye Ray reaches 20% further.",
  "skills.rite.mystowl-deep-hush": "Deep Hush",
  "skills.rite.mystowl-deep-hush.text": "Hush is 20% wider.",
  "skills.rite.mystowl-long-cloak": "Long Cloak",
  "skills.rite.mystowl-long-cloak.text": "Wing Cloak lasts 4s instead of 3s.",
  "skills.rite.mystowl-heavy-dart": "Heavy Dart",
  "skills.rite.mystowl-heavy-dart.text":
    "Mind Dart deals 10 damage instead of 8.",
  "skills.rite.mystowl-mind-lock": "Mind Lock",
  "skills.rite.mystowl-mind-lock.text":
    "Third-Eye Ray stuns for 0.5s instead of slowing.",
  "skills.rite.mystowl-deep-maze": "Deep Maze",
  "skills.rite.mystowl-deep-maze.text": "Mind Maze is 35% wider.",
  "skills.rite.terradon-long-roll": "Long Roll",
  "skills.rite.terradon-long-roll.text":
    "Shell Ricochet rolls 19 m instead of 15 m.",
  "skills.rite.terradon-thick-moss": "Thick Moss",
  "skills.rite.terradon-thick-moss.text":
    "Shell Up regrows 27 HP instead of 21.",
  "skills.rite.terradon-wide-quake": "Wide Quake",
  "skills.rite.terradon-wide-quake.text": "Aftershock reaches 20% further.",
  "skills.rite.terradon-heavy-swipe": "Heavy Swipe",
  "skills.rite.terradon-heavy-swipe.text":
    "Boulder Swipe deals 18 damage instead of 15.",
  "skills.rite.terradon-old-mountain": "Old Mountain",
  "skills.rite.terradon-old-mountain.text":
    "Mountain Wake lasts 5.5s instead of 4s.",
  "skills.rite.terradon-deep-fault": "Deep Fault",
  "skills.rite.terradon-deep-fault.text":
    "Aftershock hits movers for 8 instead of 6.",
  "skills.rite.duskveil-deep-crawl": "Deep Crawl",
  "skills.rite.duskveil-deep-crawl.text":
    "Shade Crawl roots for 0.7 seconds instead of 0.4.",
  "skills.rite.duskveil-five-flames": "Five Flames",
  "skills.rite.duskveil-five-flames.text":
    "Ghostfire throws 5 flames instead of 3.",
  "skills.rite.duskveil-long-watch": "Long Watch",
  "skills.rite.duskveil-long-watch.text":
    "Haunted Lantern lasts 5.5s instead of 4s.",
  "skills.rite.duskveil-bright-wisp": "Bright Wisp",
  "skills.rite.duskveil-bright-wisp.text":
    "Lantern Wisp deals 11 damage instead of 9.",
  "skills.rite.duskveil-bright-lantern": "Bright Lantern",
  "skills.rite.duskveil-bright-lantern.text":
    "Haunted Lantern shoots twice as often.",
  "skills.rite.duskveil-long-hunt": "Long Hunt",
  "skills.rite.duskveil-long-hunt.text":
    "The wraith hunts for 4.5 seconds instead of 3.",
  "skills.rite.coilemur-long-lash": "Long Lash",
  "skills.rite.coilemur-long-lash.text": "Magnet Lash reaches 20% further.",
  "skills.rite.coilemur-tight-clamp": "Tight Clamp",
  "skills.rite.coilemur-tight-clamp.text":
    "Static Clamp deals 32 damage instead of 28.",
  "skills.rite.coilemur-long-wire": "Long Wire",
  "skills.rite.coilemur-long-wire.text":
    "Live Wire holds for 3.5s instead of 2.5s.",
  "skills.rite.coilemur-hot-coil": "Hot Coil",
  "skills.rite.coilemur-hot-coil.text":
    "Coil Swipe deals 14 damage instead of 12.",
  "skills.rite.coilemur-quick-lash": "Quick Lash",
  "skills.rite.coilemur-quick-lash.text": "Magnet Lash cooldown 12s → 9s.",
  "skills.rite.coilemur-superconductor": "Superconductor",
  "skills.rite.coilemur-superconductor.text":
    "Electromagnet is 25% wider and pulls harder.",
  "skills.rite.pyranda-big-chestnut": "Big Chestnut",
  "skills.rite.pyranda-big-chestnut.text":
    "Chestnut Mortar's blast is 25% wider.",
  "skills.rite.pyranda-slow-burn": "Slow Burn",
  "skills.rite.pyranda-slow-burn.text": "Hot Coals last 5.5s instead of 4s.",
  "skills.rite.pyranda-long-curtain": "Long Curtain",
  "skills.rite.pyranda-long-curtain.text":
    "Ember Curtain stands for 4.5s instead of 3s.",
  "skills.rite.pyranda-hot-lob": "Hot Lob",
  "skills.rite.pyranda-hot-lob.text":
    "Ember Lob deals 12 damage instead of 10.",
  "skills.rite.pyranda-rapid-fire": "Rapid Fire",
  "skills.rite.pyranda-rapid-fire.text": "Chestnut Mortar cooldown 8s → 5.5s.",
  "skills.rite.pyranda-harvest-storm": "Harvest Storm",
  "skills.rite.pyranda-harvest-storm.text":
    "Chestnut Storm's blasts are 30% wider.",
  "skills.rite.glacelle-wide-ice": "Wide Ice",
  "skills.rite.glacelle-wide-ice.text": "Black Ice is 25% wider.",
  "skills.rite.glacelle-wide-bloom": "Wide Bloom",
  "skills.rite.glacelle-wide-bloom.text": "Frost Bloom is 20% wider.",
  "skills.rite.glacelle-long-breath": "Long Breath",
  "skills.rite.glacelle-long-breath.text":
    "Frost Breath lasts 1.4s instead of 1s.",
  "skills.rite.glacelle-sharp-rime": "Sharp Rime",
  "skills.rite.glacelle-sharp-rime.text":
    "Rime Shard deals 9 damage instead of 8.",
  "skills.rite.glacelle-glacier": "Glacier",
  "skills.rite.glacelle-glacier.text": "Black Ice lasts 3.5s instead of 2s.",
  "skills.rite.glacelle-permafrost": "Permafrost",
  "skills.rite.glacelle-permafrost.text":
    "Whiteout lasts 3.6s and is 15% wider.",
  "skills.rite.halcyra-heavy-quill": "Heavy Quill",
  "skills.rite.halcyra-heavy-quill.text":
    "Pinning Quill pins for 2.2s instead of 1.4s.",
  "skills.rite.halcyra-steady-aim": "Steady Aim",
  "skills.rite.halcyra-steady-aim.text":
    "Focus Shot charges in 0.25s instead of 0.4s.",
  "skills.rite.halcyra-quick-rewind": "Quick Rewind",
  "skills.rite.halcyra-quick-rewind.text": "Halcyon Rewind cooldown 17s → 12s.",
  "skills.rite.halcyra-keen-quill": "Keen Quill",
  "skills.rite.halcyra-keen-quill.text":
    "Aura Quill deals 9 damage instead of 8.",
  "skills.rite.halcyra-rapid-focus": "Rapid Focus",
  "skills.rite.halcyra-rapid-focus.text": "Focus Shot cooldown 12s → 8s.",
  "skills.rite.halcyra-stunning-lance": "Stunning Lance",
  "skills.rite.halcyra-stunning-lance.text":
    "Skyline Lance also stuns for 0.6s.",
  "skills.rite.sunbara-deep-spring": "Deep Spring",
  "skills.rite.sunbara-deep-spring.text": "Warm Spring is 25% wider.",
  "skills.rite.sunbara-big-yuzu": "Big Yuzu",
  "skills.rite.sunbara-big-yuzu.text": "Yuzu Toss's burst is 30% wider.",
  "skills.rite.sunbara-wide-dawn": "Wide Dawn",
  "skills.rite.sunbara-wide-dawn.text": "Daybreak is 20% wider.",
  "skills.rite.sunbara-bright-seed": "Bright Seed",
  "skills.rite.sunbara-bright-seed.text":
    "Sunseed deals 8 damage instead of 7.",
  "skills.rite.sunbara-hot-spring": "Hot Spring",
  "skills.rite.sunbara-hot-spring.text":
    "Warm Spring heals allies 7 per tick instead of 5.",
  "skills.rite.sunbara-long-summer": "Long Summer",
  "skills.rite.sunbara-long-summer.text": "Sunlink lasts 5.5s instead of 4s.",
  "skills.rite.astrabun-far-hop": "Far Hop",
  "skills.rite.astrabun-far-hop.text": "Moon Hop reaches 7.6 m instead of 6 m.",
  "skills.rite.astrabun-sticky-mochi": "Sticky Mochi",
  "skills.rite.astrabun-sticky-mochi.text":
    "Mochi Pound stuns for 0.7s instead of 0.45s.",
  "skills.rite.astrabun-gooey-mochi": "Gooey Mochi",
  "skills.rite.astrabun-gooey-mochi.text":
    "Sticky Mochi grounds for 1.5 seconds instead of 0.9.",
  "skills.rite.astrabun-big-bop": "Big Bop",
  "skills.rite.astrabun-big-bop.text":
    "Mallet Bop deals 16 damage instead of 14.",
  "skills.rite.astrabun-double-hop": "Double Hop",
  "skills.rite.astrabun-double-hop.text": "Moon Hop cooldown 7s → 5s.",
  "skills.rite.astrabun-harvest-moon": "Harvest Moon",
  "skills.rite.astrabun-harvest-moon.text":
    "Full Moon lands instantly and is 20% wider.",
  "skills.rite.wombolder-long-burrow": "Long Burrow",
  "skills.rite.wombolder-long-burrow.text": "Burrow Rush travels 20% further.",
  "skills.rite.wombolder-heavy-boomerang": "Heavy Boomerang",
  "skills.rite.wombolder-heavy-boomerang.text":
    "Bush Boomerang deals 14 damage a pass instead of 11.",
  "skills.rite.wombolder-long-grudge": "Long Grudge",
  "skills.rite.wombolder-long-grudge.text":
    "Grudge Thump taunts for 1.6s instead of 1.1s.",
  "skills.rite.wombolder-big-bump": "Big Bump",
  "skills.rite.wombolder-big-bump.text":
    "Rump Bump deals 18 damage instead of 16.",
  "skills.rite.wombolder-quick-burrow": "Quick Burrow",
  "skills.rite.wombolder-quick-burrow.text": "Burrow Rush cooldown 9s → 6.5s.",
  "skills.rite.wombolder-avalanche": "Avalanche",
  "skills.rite.wombolder-avalanche.text": "Landslide's eruption is 35% wider.",
  "skills.rite.shadopus-thick-ink": "Thick Ink",
  "skills.rite.shadopus-thick-ink.text":
    "Ink Jet blinds for 1.1s instead of 0.7s.",
  "skills.rite.shadopus-sharp-ink": "Sharp Ink",
  "skills.rite.shadopus-sharp-ink.text":
    "Ink Strike deals 28 damage instead of 24.",
  "skills.rite.shadopus-deep-ink": "Deep Ink",
  "skills.rite.shadopus-deep-ink.text":
    "Ink Cloud's stealth lasts 3.5s instead of 2.5s.",
  "skills.rite.shadopus-long-arms": "Long Arms",
  "skills.rite.shadopus-long-arms.text": "Tentacle Lash reaches 20% further.",
  "skills.rite.shadopus-vanishing-act": "Vanishing Act",
  "skills.rite.shadopus-vanishing-act.text": "Ink Cloud cooldown 15s → 10s.",
  "skills.rite.shadopus-leviathan": "Leviathan",
  "skills.rite.shadopus-leviathan.text": "Kraken Grasp reaches 25% further.",
  "skills.rite.pangrove-long-tongue": "Long Tongue",
  "skills.rite.pangrove-long-tongue.text":
    "Tongue Grapple reaches 25% further.",
  "skills.rite.pangrove-sharp-plates": "Sharp Plates",
  "skills.rite.pangrove-sharp-plates.text":
    "Scale Shrapnel blades deal 7 damage instead of 6.",
  "skills.rite.pangrove-deep-tunnel": "Deep Tunnel",
  "skills.rite.pangrove-deep-tunnel.text":
    "Tunnel lasts up to 1.4s instead of 1s.",
  "skills.rite.pangrove-sharp-scales": "Sharp Scales",
  "skills.rite.pangrove-sharp-scales.text":
    "Scale Swipe deals 17 damage instead of 15.",
  "skills.rite.pangrove-upheaval": "Upheaval",
  "skills.rite.pangrove-upheaval.text":
    "Coming up from Tunnel reaches 3 m instead of 2.2 m.",
  "skills.rite.pangrove-gale-force": "Gale Force",
  "skills.rite.pangrove-gale-force.text":
    "Leaf Storm whirls 4 blades instead of 3.",
  "skills.rite.mossloth-thicket": "Thicket",
  "skills.rite.mossloth-thicket.text":
    "Up to 4 seedlings at once instead of 3.",
  "skills.rite.mossloth-wide-bubble": "Wide Bubble",
  "skills.rite.mossloth-wide-bubble.text": "Sloth Time's bubble is 20% wider.",
  "skills.rite.mossloth-lazier": "Lazier",
  "skills.rite.mossloth-lazier.text": "Lazy Swap cooldown 12s → 9s.",
  "skills.rite.mossloth-hard-seed": "Hard Seed",
  "skills.rite.mossloth-hard-seed.text":
    "Seed Spit deals 10 damage instead of 9.",
  "skills.rite.mossloth-deep-roots": "Deep Roots",
  "skills.rite.mossloth-deep-roots.text": "Seedlings root 50% longer.",
  "skills.rite.mossloth-long-nap": "Long Nap",
  "skills.rite.mossloth-long-nap.text": "Sloth Time lasts 4.5s instead of 3s.",
};
