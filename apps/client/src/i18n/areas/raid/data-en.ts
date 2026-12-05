/**
 * Raid data from packages/shared, translated by id and shown through
 * `translated()` (raid-words.ts), its English the data's own:
 * - `raid.attack.<id>` (.summary, .tip): every boss attack (RAID_ATTACKS);
 * - `raid.info.<boss>.*`: each boss's epithet, how to win and blurb;
 * - `raid.chapter.<boss>.<n>` (.objective, .detail), and the Ascendant
 *   forms' under `raid.chapter.ascendant.<boss>.<n>`;
 * - `raid.perk.<boss>.<fighter>`: a fighter's trick against a boss, its
 *   skill's name under `raid.skill.<name as a slug>`;
 * - `raid.reward.<id>` (.description, .goal): the rewards; a goal most
 *   bosses share ("5 clears") is `raid.goal.*` in ui-en.ts;
 * - `raid.trait.<id>` and `raid.rite.<id>` (.text).
 * tests/unit/i18n-raid.test.ts holds each line to its data.
 */
export const raidData = {
  "raid.attack.prism-lance": "Prism Lance",
  "raid.attack.prism-lance.summary": "A locked straight beam. Step sideways.",
  "raid.attack.prism-lance.tip": "Sidestep the thin red lane after it locks.",
  "raid.attack.fan-display": "Fan Display",
  "raid.attack.fan-display.summary":
    "Six numbered cones appear; only the crest's matching color fires.",
  "raid.attack.fan-display.tip":
    "The numbered color on the crest is the only cone that fires. Leave that cone.",
  "raid.attack.glare": "Glare",
  "raid.attack.glare.summary":
    "Turn away before the white crest flashes to avoid 1.5 seconds of blindness.",
  "raid.attack.glare.tip":
    "Aim away from the boss when the eye warning fills. On touch, hold Look away. Mystowl's Wing Cloak shelters allies inside.",
  "raid.attack.refraction": "Refraction",
  "raid.attack.refraction.summary": "Leave both marked beam segments.",
  "raid.attack.refraction.tip":
    "Lances bounce off mirror posts. Both segments are marked before they fire.",
  "raid.attack.halo-crush": "Halo Crush",
  "raid.attack.halo-crush.summary": "A closing halo has one marked safe gap.",
  "raid.attack.halo-crush.tip":
    "The ring closes around the marked point. Move through the teal gap or dash clear.",
  "raid.attack.light-relay": "Light Relay",
  "raid.attack.light-relay.summary":
    "Connect skylight → raider → mirrors → heart. Hit a mirror to turn its arrow.",
  "raid.attack.light-relay.tip":
    "Stand between the skylight and a mirror. Hit mirrors to rotate them 45°. Chain light into the heart. Hold a connected chain for 1.2 seconds (solo 1 second, 2 in the final phase); in the final phase teams need both paths within 3 seconds. Mirrors that carried the light flash and turn after each exposure.",
  "raid.attack.dive-bomb": "Dive Bomb",
  "raid.attack.dive-bomb.summary":
    "A locked lane marks the dive. Step sideways; avoid the burning trail.",
  "raid.attack.dive-bomb.tip":
    "Sidestep the locked lane. The dive leaves a burning trail for 4 seconds. Auralynx can reflect it with Facet Guard.",
  "raid.attack.ember-rain": "Ember Rain",
  "raid.attack.ember-rain.summary":
    "Embers rain down on staggered circles. Step between them.",
  "raid.attack.ember-rain.tip":
    "Keep moving between the small marked circles. Each ember lands separately.",
  "raid.attack.wing-gust": "Hot Gust",
  "raid.attack.wing-gust.summary":
    "The cone pushes you away. Dash toward the boss as it lands.",
  "raid.attack.wing-gust.tip":
    "Leave the arrow cone or dash into the gust to resist its push. Avoid being pushed into fire.",
  "raid.attack.flame-ring": "Flame Ring",
  "raid.attack.flame-ring.summary": "Jump over the expanding ring of fire.",
  "raid.attack.flame-ring.tip":
    "Jump as the expanding edge reaches you. Standing inside the ring after it passes is safe.",
  "raid.attack.scorched-earth": "Scorched Earth",
  "raid.attack.scorched-earth.summary":
    "Fire patches grow over time. Ground the boss to shrink them.",
  "raid.attack.scorched-earth.tip":
    "Avoid growing fire patches. Grounding Lumiwick shrinks all fire; Tidefin's Undertow puts out the patches along its current.",
  "raid.attack.heat-mark": "Heat Mark",
  "raid.attack.heat-mark.summary":
    "A blast follows you for 3 seconds. Spread out, then stay clear of other marked raiders.",
  "raid.attack.heat-mark.tip":
    "Spread out from marked allies before the 3-second timer expires. Each marked raider takes their own hit; standing in another blast adds damage.",
  "raid.attack.brazier-lighting": "Brazier Lighting",
  "raid.attack.brazier-lighting.summary":
    "Run the triangle and light all three braziers before the first goes out.",
  "raid.attack.brazier-lighting.tip":
    "Stand inside a brazier ring for 2 seconds. Light all three together to ground Lumiwick. Solo flames last 11 seconds. Fireproof halves the lighting time.",
  "raid.attack.link-beam": "Link Beam",
  "raid.attack.link-beam.summary":
    "The ribbon brightens, then sweeps. Jump across it or stay clear.",
  "raid.attack.link-beam.tip":
    "Jump across the bright ribbon or leave its path. From phase 2 copper posts bend it. Facet Guard reflects it into a twin.",
  "raid.attack.chain-lightning": "Chain Lightning",
  "raid.attack.chain-lightning.summary":
    "A marked raider starts a chain. Spread out so it can't jump.",
  "raid.attack.chain-lightning.tip":
    "Spread more than 4 m apart. The strike jumps up to three raiders. Voltkit absorbs it for 15 ultimate charge; Grounded prevents it jumping from you.",
  "raid.attack.static-field": "Static Field",
  "raid.attack.static-field.summary":
    "A static field remains on the floor. Jump while crossing it.",
  "raid.attack.static-field.tip":
    "Avoid the crackling circle or jump across it. Standing inside hurts and slows you.",
  "raid.attack.twin-rush": "Twin Rush",
  "raid.attack.twin-rush.summary":
    "Two lanes cross. Sidestep before both twins dash.",
  "raid.attack.twin-rush.tip":
    "Leave both locked lanes before the twins rush through. The crossing point is dangerous.",
  "raid.attack.polarity": "Polarity",
  "raid.attack.polarity.summary":
    "Pair with an opposite sign. Solo: reach the matching floor pad.",
  "raid.attack.polarity.tip":
    "Stand within 2.5 m of an opposite sign before the 4-second timer ends. Same signs together take double damage. Solo: enter your opposite-sign floor pad. Terradon's Shell Up blocks the blast.",
  "raid.attack.thunderclap": "Thunderclap",
  "raid.attack.thunderclap.summary":
    "A ring fills around the weaker twin. Jump or leave it.",
  "raid.attack.thunderclap.tip":
    "The twin with less health marks a circle. Jump as it fills or step outside.",
  "raid.attack.charge": "Mountain Charge",
  "raid.attack.charge.summary":
    "A lane locks onto you, then the boss rushes down it.",
  "raid.attack.charge.tip":
    "When you're targeted, stand so a pillar is between you and the boss, then step aside as the lane locks.",
  "raid.attack.slam": "Ground Slam",
  "raid.attack.slam.summary": "A ring fills around the boss. Jump or leave it.",
  "raid.attack.slam.tip":
    "Jump just as the ring fills, or walk out of the circle. From phase 2 a second slam follows.",
  "raid.attack.debris": "Falling Debris",
  "raid.attack.debris.summary":
    "Rocks fall on everyone's position. Keep moving.",
  "raid.attack.debris.tip":
    "Keep moving: debris lands where you were standing.",
  "raid.attack.volley": "Rock Volley",
  "raid.attack.volley.summary":
    "A cone of stones. Leave it or hide behind a pillar.",
  "raid.attack.volley.tip":
    "Get out of the cone or put a pillar between you and the boss. Auralynx's Facet Guard blocks it.",
  "raid.attack.eruption": "Chasing Eruption",
  "raid.attack.eruption.summary":
    "Eruptions chase you three times. Keep running.",
  "raid.attack.eruption.tip":
    "The eruptions follow one raider: keep running in one direction and don't drag them through your team.",
  "raid.attack.avalanche": "Avalanche Charge",
  "raid.attack.avalanche.summary":
    "A locked charge that splits the floor. Leave the lane, then keep off the magma line.",
  "raid.attack.avalanche.tip":
    "Its lane locks at once: step out of it, then stay off it. The floor it ran over erupts a moment later. A pillar in the lane still stops it.",
  "raid.attack.fissure": "Magma Fissure",
  "raid.attack.fissure.summary":
    "The charge's lane erupts. Wait for it before you cross.",
  "raid.attack.fissure.tip":
    "The glowing line an Avalanche Charge leaves erupts after a second. Don't cross it to reach the boss until it has.",
  "raid.attack.twin-slam": "Twin Slam",
  "raid.attack.twin-slam.summary":
    "Ring 1 round the boss, then ring 2 near you. Jump each in turn.",
  "raid.attack.twin-slam.tip":
    "Two rings: one round the boss, then a second toward you. Jump each as it fills, or walk out of both. One dot marks the first ring, two dots the second.",
  "raid.attack.breaker": "Breaker Wall",
  "raid.attack.breaker.summary":
    "A wall of water with calm lanes. Stand in a lane or on an island.",
  "raid.attack.breaker.tip":
    "A towering wave sweeps the whole court: it can't be jumped. Stand in a lane of calm water (the bracketed gaps) or on an island as it passes.",
  "raid.attack.geyser": "Geyser Line",
  "raid.attack.geyser.summary":
    "A row of geysers erupts in turn. Step sideways off the line.",
  "raid.attack.geyser.tip":
    "Three geysers in a row, marked at once, erupt one after another (dots count them). Step sideways out of the line, not along it.",
  "raid.attack.nightfall": "Nightfall",
  "raid.attack.nightfall.summary":
    "The yard goes dark. Stand in a moonlit pool or lantern light.",
  "raid.attack.nightfall.tip":
    "The dark swallows the yard: only lit lanterns and the glowing pools of moonlight are safe. Walk into one before the dark closes. It can't be jumped, and it adds a curse.",
  "raid.attack.pounce": "Shade Pounce",
  "raid.attack.pounce.summary":
    "Bodies pounce in turn. Step out of each circle; the last is real.",
  "raid.attack.pounce.tip":
    "Every body leaps onto a raider, one after another (dots count the order): the copies first, the real one last. Step out of the circle under you. A real one that lands in lantern light casts a shadow.",
  "raid.attack.share": "Shared Meteor",
  "raid.attack.share.summary":
    "A meteor marks you. Alone, leave the circle after it locks.",
  "raid.attack.share.tip":
    "Gather on the marked raider so the meteor's damage is split. Alone, step out of the circle once it locks.",
  "raid.attack.dive": "Dive & Surface",
  "raid.attack.dive.summary":
    "A ripple follows you, then locks. Lead it onto an island and step off.",
  "raid.attack.dive.tip":
    "When the ripple follows you, lead it onto an island, then step off before it locks. It surfaces stranded on dry land.",
  "raid.attack.wave": "Tidal Wave",
  "raid.attack.wave.summary":
    "A wave sweeps the arena. Jump a low one; stand on an island for a high one.",
  "raid.attack.wave.tip":
    "A low wave (chapter 1) can be jumped. A high wave can't: be standing on an island when it passes.",
  "raid.attack.bubbles": "Bubble Barrage",
  "raid.attack.bubbles.summary":
    "A fan of slow bubbles. Weave through or pop them.",
  "raid.attack.bubbles.tip":
    "Step between the slow bubbles or pop them with your attacks. A hit roots you for a moment.",
  "raid.attack.hightide": "High Tide",
  "raid.attack.hightide.summary":
    "The floor floods for a few seconds. Stand on an island.",
  "raid.attack.hightide.tip":
    "Get onto an island before the water rises. Two fit on an island; a third gets pushed off.",
  "raid.attack.undertow": "Undertow",
  "raid.attack.undertow.summary":
    "A whirlpool pulls everyone to the center. Walk and dash outward.",
  "raid.attack.undertow.tip":
    "Dash away from the whirlpool and keep walking outward. Touching its center hurts.",
  "raid.attack.prison": "Bubble Prison",
  "raid.attack.prison.summary":
    "A bubble seals you and drifts to the boss. Mash attack (or have friends pop it).",
  "raid.attack.prison.tip":
    "Teammates pop the bubble with three hits. Alone, mash your attack to break out before it reaches the boss's mouth.",
  "raid.attack.lunge": "Shadow Lunge",
  "raid.attack.lunge.summary": "A dark line from a shadow to you. Sidestep it.",
  "raid.attack.lunge.tip":
    "A dark line reaches you from the nearest shadow, not from the boss. Sidestep off the line.",
  "raid.attack.hands": "Grasping Hands",
  "raid.attack.hands.summary":
    "Tiles darken in a checkerboard. Stand on a lit one.",
  "raid.attack.hands.tip":
    "Half the floor's tiles darken: stand on a lit tile. The pattern flips once, so watch it.",
  "raid.attack.snuff": "Lantern Snuff",
  "raid.attack.snuff.summary":
    "A lantern goes out. Hit it twice to relight it.",
  "raid.attack.snuff.tip":
    "A lantern dims and goes out. Hit it twice to relight it: lantern light is where the real Inkpurr casts a shadow.",
  "raid.attack.curse": "Creeping Curse",
  "raid.attack.curse.summary":
    "A curse marks you. Stand in lantern light to cleanse it.",
  "raid.attack.curse.tip":
    "Spread out: the curse spreads to anyone near a cursed raider. Three stacks haunts you. Stand in lantern light to cleanse it.",
  "raid.attack.split": "Mirror Split",
  "raid.attack.split.summary":
    "It splits into copies. Find the one with a shadow in the light.",
  "raid.attack.split.tip":
    "Only the real Inkpurr casts a shadow in lantern light, and its moon tail flickers. Hitting a copy curses you.",
  "raid.attack.pulse": "Nightmare Pulse",
  "raid.attack.pulse.summary": "Rings from every copy. Jump the real one's.",
  "raid.attack.pulse.tip":
    "Every copy sends a ring, but only the real one's hurts: jump it. The pulse also shows you which one is real.",
  "raid.attack.lullaby": "Lullaby Rings",
  "raid.attack.lullaby.summary":
    "Jump the three soft rings. Each hit adds Drowsy.",
  "raid.attack.lullaby.tip":
    "Jump the expanding rings or keep out of their path. Three Drowsy stacks put you to sleep; a teammate can hit you awake without hurting you.",
  "raid.attack.tail-splash": "Trunk Slam",
  "raid.attack.tail-splash.summary":
    "A wide lane marks the trunk's reach. Step outside it.",
  "raid.attack.tail-splash.tip":
    "Leave the marked lane before Snoozaku's dream-trunk slams down.",
  "raid.attack.dream-bubbles": "Dream Bubbles",
  "raid.attack.dream-bubbles.summary":
    "Slow bubbles follow you. Pop them or keep moving.",
  "raid.attack.dream-bubbles.tip":
    "Pop the drifting bubbles with an attack or outrun them. Touching one adds Drowsy.",
  "raid.attack.falling-stars": "Falling Stars",
  "raid.attack.falling-stars.summary":
    "A constellation flashes; stars land on each marked point.",
  "raid.attack.falling-stars.tip":
    "Remember the constellation and stand between the marked stars before they land.",
  "raid.attack.whale-song": "Thunder Snore",
  "raid.attack.whale-song.summary":
    "Follow the moving Quiet Zone for four seconds.",
  "raid.attack.whale-song.tip":
    "Stay inside the moving teal Quiet Zone until the snore ends. Everyone fits, but it's small.",
  "raid.attack.dream-sequence": "Dream Sequence",
  "raid.attack.dream-sequence.summary":
    "Read your private sequence and step on the pads in order. Solo gives you 14 seconds.",
  "raid.attack.dream-sequence.tip":
    "The Dreamer sees the runes privately. Call them with 1–4 or the rune buttons, then enter the matching pads in order. Leave a pad before entering it again. A backwards arrow means read right to left.",
  "raid.attack.twin-dream": "Twin Dream",
  "raid.attack.twin-dream.summary":
    "Two Dreamers each see half the runes. Call in turn.",
  "raid.attack.twin-dream.tip":
    "Two Dreamers share one dream: each sees only their own runes (the other's show as ?). Take turns calling, then step the pads in order. Alone, the dream fades after a glimpse: remember it.",
  "raid.attack.dream-tide": "Dream Tide",
  "raid.attack.dream-tide.summary":
    "Listen for the call. Stand on the one pad that stays awake.",
  "raid.attack.dream-tide.tip":
    "Sleep floods the deck. Only one rune pad stays awake, and only the marked raider sees which: they call it, everyone runs onto that pad. It can't be jumped.",
  "raid.attack.eclipse": "Eclipse",
  "raid.attack.eclipse.summary":
    "The skylight moves. Leave the sunfall; relay from the new window.",
  "raid.attack.eclipse.tip":
    "A dark moon covers the skylight: sunfall strikes its window, so step out of the circle. The light opens at the window marked in gold: rebuild the relay from there.",
  "raid.attack.snuff-gale": "Snuffing Gale",
  "raid.attack.snuff-gale.summary":
    "Hold the flame: stand in the brazier's ring, or leave the lane.",
  "raid.attack.snuff-gale.tip":
    "Lumiwick blows a cold gale down the lane through a brazier: if nobody stands in that brazier's ring, its flame goes out. Anyone standing in a brazier's ring is sheltered; anyone else in the lane is hit and blown along it.",
  "raid.attack.bound-wicks": "Bound Wicks",
  "raid.attack.bound-wicks.summary":
    "Stand in every bound ring at once. Step out if the fuse runs out.",
  "raid.attack.bound-wicks.tip":
    "A burning wick ties braziers together: they only catch while every bound ring has a raider in it. Light them together before the fuse burns out, or the wick snaps: a Backdraft bursts from each bound brazier and every flame goes out.",
  "raid.attack.mirror-charge": "Mirror Charge",
  "raid.attack.mirror-charge.summary":
    "Hit the twin of the opposite sign. Discharge both before time runs out.",
  "raid.attack.mirror-charge.tip":
    "Fizz takes the + charge and Crackle the − charge, and every raider is marked + or −. Only hits from the opposite sign discharge a twin (the same sign is repelled). Discharge both twins before the charge runs out: split up, or a twin left charged overloads.",
  "raid.attack.short-circuit": "Short Circuit",
  "raid.attack.short-circuit.summary":
    "Stand on the overcharged beam together to share the shock.",
  "raid.attack.short-circuit.tip":
    "The twins overcharge their link: a thick beam that can't be jumped. Raiders standing on the beam when it fires share its shock between them; nobody on it, and the shock arcs across the whole court. Stand on it together.",
  "raid.attack.umbral-prism": "Umbral Prism",
  "raid.attack.umbral-prism.summary":
    "Hand the light to the marked raider before the prism shatters.",
  "raid.attack.umbral-prism.tip":
    "A dark prism on a raider blocks the light through them. A teammate or a mirror must shine the beam on them from a step away (alone: stand in the skylight's reach) before its timer runs out, or it shatters and the relay's hold is lost.",
  "raid.attack.nightmare": "Nightmare",
  "raid.attack.nightmare.summary":
    "Get the rune sequence right before its timer expires.",
  "raid.attack.nightmare.tip":
    "A wrong rune or expired sequence bursts across the team. A fresh Dreamer gets a new sequence; listen for their calls.",
  "raid.info.grumblecrag.epithet": "The crystal-horned ram",
  "raid.info.grumblecrag.signature": "Bait its charge into a pillar",
  "raid.info.grumblecrag.blurb":
    "A grumpy, stubborn mountain ram in a coat of mossy stone wool, with curled horns of glowing amber crystal. Lead its charges into pillars to bonk it dizzy, then hit the crystal core on its chest.",
  "raid.info.tidewyrm.epithet": "The rising tide",
  "raid.info.tidewyrm.signature": "Strand it on an island",
  "raid.info.tidewyrm.blurb":
    "A mischievous axolotl with a pearl on its brow, who's decided it rules the tides. Lure its dive onto dry land, share the islands when the tide rises, and pop your friends out of bubbles.",
  "raid.info.gloomshade.epithet": "Lights out",
  "raid.info.gloomshade.signature": "Find the one that casts a shadow",
  "raid.info.gloomshade.blurb":
    "A round, cat-eared sprite of living ink with a crescent-moon tail. Keep the lanterns lit, spot the real one in the crowd of copies, and spread out when the curse creeps in.",
  "raid.info.somnara.epithet": "The dream-eating baku",
  "raid.info.somnara.signature": "Step the runes only the Dreamer sees",
  "raid.info.somnara.blurb":
    "A chubby, sleepy baku in a starry nightcap whose favorite snack is dreams. One raider sees its dream; the team steps the runes in order to wake it.",
  "raid.info.prismatail.epithet": "The prism-shelled snail",
  "raid.info.prismatail.signature": "Relay the sunbeam to its heart",
  "raid.info.prismatail.blurb":
    "A sparkly, main-character snail with a spiral prism-crystal shell that splits light into rainbows. Its heart glows in the coil behind a shield: pass the sunbeam raider to raider till it hits the heart and shatters the shield.",
  "raid.info.emberwing.epithet": "Ground the sky",
  "raid.info.emberwing.signature": "Light three braziers at once",
  "raid.info.emberwing.blurb":
    "A smug sky-lantern spirit that just won't come down. Light all three braziers together to pull it out of the sky.",
  "raid.info.storm-twins.epithet": "Fizz & Crackle",
  "raid.info.storm-twins.signature": "Beat both twins together",
  "raid.info.storm-twins.blurb":
    "Two floating thunder-jelly besties tied by a crackling ribbon. Pair up with opposite charges and bring both down before either can revive the other.",
  "raid.chapter.grumblecrag.1": "Wake the mountain",
  "raid.chapter.grumblecrag.1.objective":
    "Bait charges into pillars. Jump the slam.",
  "raid.chapter.grumblecrag.1.detail":
    "Learn the warning shapes: lead a charge into a pillar to expose the core, and hide behind a pillar from the rock volley.",
  "raid.chapter.grumblecrag.2": "Break the armor",
  "raid.chapter.grumblecrag.2.objective":
    "Break pillars. Stack up for shared hits.",
  "raid.chapter.grumblecrag.2.detail":
    "A second slam follows the first, eruptions chase one raider, and a falling meteor marks another: gather on them to split the damage.",
  "raid.chapter.grumblecrag.3": "Heart of the mountain",
  "raid.chapter.grumblecrag.3.objective":
    "Strike the open core. Survive the combinations.",
  "raid.chapter.grumblecrag.3.detail":
    "The core stays exposed, but attacks come faster and chain together: double slams into debris, volleys into eruptions.",
  "raid.chapter.tidewyrm.1": "Low Tide",
  "raid.chapter.tidewyrm.1.objective":
    "Lead the dive onto an island. Jump the low wave.",
  "raid.chapter.tidewyrm.1.detail":
    "When a ripple follows you, walk it onto an island and step off: Tidelotl surfaces stranded on dry land, open to attack. Jump the low waves and weave through bubbles.",
  "raid.chapter.tidewyrm.2": "Turning Tide",
  "raid.chapter.tidewyrm.2.objective":
    "Share the islands. Pop trapped friends out.",
  "raid.chapter.tidewyrm.2.detail":
    "High Tide floods the floor (two raiders fit on an island), the Undertow pulls everyone in, and a Bubble Prison carries one raider to the boss's mouth: pop it with three hits. Waves are high now: stand on an island.",
  "raid.chapter.tidewyrm.3": "Storm Surge",
  "raid.chapter.tidewyrm.3.objective":
    "Keep stranding it. Survive the combinations.",
  "raid.chapter.tidewyrm.3.detail":
    "The rhythm quickens: High Tide leads straight into a dive, and the Undertow into a wave. An island sinks for good every 45 seconds.",
  "raid.chapter.gloomshade.1": "Dusk",
  "raid.chapter.gloomshade.1.objective":
    "Keep the lanterns lit. Stand on lit tiles.",
  "raid.chapter.gloomshade.1.detail":
    "Shadow Lunges come from the nearest shadow, not from Inkpurr. Grasping Hands darken half the floor: stand on a lit tile. When a lantern goes out, hit it twice to relight it. Keep hitting Inkpurr to fill its stagger bar and expose its core.",
  "raid.chapter.gloomshade.2": "Midnight",
  "raid.chapter.gloomshade.2.objective":
    "Find the real one. Spread out from curses.",
  "raid.chapter.gloomshade.2.detail":
    "It splits into copies: only the real Inkpurr casts a shadow in lantern light, and its moon tail flickers. Hitting a copy curses you; six hits on the real one in a row exposes it. Creeping Curse spreads between raiders who stand close: lantern light cleanses it.",
  "raid.chapter.gloomshade.3": "Witching Hour",
  "raid.chapter.gloomshade.3.objective": "Relight fast. Jump the real pulse.",
  "raid.chapter.gloomshade.3.detail":
    "Lanterns go out twice as fast, the copies come back after every exposure, and Nightmare Pulses come in pairs.",
  "raid.chapter.somnara.1": "Dozing",
  "raid.chapter.somnara.1.objective":
    "Read the dream. Step the runes in order.",
  "raid.chapter.somnara.1.detail":
    "Only the Dreamer sees the sequence. Call Circle, Star, Moon and Wave with 1–4 or the rune buttons, then enter the pads in order to expose Snoozaku for 6 seconds. Jump Lullaby Rings and pop Dream Bubbles. Three Drowsy stacks put you to sleep; allies can tap you awake.",
  "raid.chapter.somnara.2": "Deep Sleep",
  "raid.chapter.somnara.2.objective":
    "Remember the stars. Follow the Quiet Zone.",
  "raid.chapter.somnara.2.detail":
    "Sequences get longer. Falling Stars land at the constellation points, and Thunder Snore hurts everyone outside its moving teal Quiet Zone. Solo sequences are shorter and give you 14 seconds.",
  "raid.chapter.somnara.3": "Waking Dream",
  "raid.chapter.somnara.3.objective":
    "Call clearly. Solve the dream through the attacks.",
  "raid.chapter.somnara.3.detail":
    "Attacks continue while the sequence is active. Some dreams are displayed backwards: the arrow means read right to left. Spread out for stars, then gather in the Quiet Zone.",
  "raid.chapter.prismatail.1": "Dawn",
  "raid.chapter.prismatail.1.objective":
    "Carry skylight through mirrors into the shielded heart.",
  "raid.chapter.prismatail.1.detail":
    "Stand within the skylight ring to take the beam. Light travels up to 6 m between raiders and mirror posts, and 5.2 m into the heart. Hit a mirror to turn its arrow 45°. A chain held for 1.2 seconds (1 second solo) shatters the shield for 5 seconds. Carrying light burns 6 health per second, and lances seek whoever carries it. When the heart closes, the mirrors that carried the light flash, then turn.",
  "raid.chapter.prismatail.2": "High Noon",
  "raid.chapter.prismatail.2.objective":
    "Follow reflected lanes. Escape through the halo gap.",
  "raid.chapter.prismatail.2.detail":
    "Prismell moves farther from the skylight. Refraction shows both sides of the bounce before firing. The closing halo leaves a teal gap. The Polished rite prevents beam burn and extends your relay range.",
  "raid.chapter.prismatail.3": "Solar Crown",
  "raid.chapter.prismatail.3.objective":
    "Complete both light paths within 3 seconds.",
  "raid.chapter.prismatail.3.detail":
    "Teams connect two skylights to the heart within 3 seconds; mirrors can carry either path. Solo needs one continuous connection for 2 seconds. Turn your aim away from Glare, or hold Look away on touch. Save ultimates for the exposed heart.",
  "raid.chapter.emberwing.1": "Takeoff",
  "raid.chapter.emberwing.1.objective":
    "Sidestep dives. Jump the expanding flame ring.",
  "raid.chapter.emberwing.1.detail":
    "Lumiwick floats low over the terrace while you learn its attacks. Avoid the locked dive lane and its burning trail, step between falling embers, and dash toward the boss to resist Hot Gust.",
  "raid.chapter.emberwing.2": "High Flight",
  "raid.chapter.emberwing.2.objective":
    "Light all three braziers together to ground Lumiwick.",
  "raid.chapter.emberwing.2.detail":
    "Stand on a brazier for 2 seconds. Team flames last 5 seconds; solo flames last 11 seconds. Once two burn, Lumiwick rains fire on the last one: light it from its clear side. Grounding exposes Lumiwick for 5 seconds and shrinks fire patches. Melee can't hit it in the air; ranged damage is halved. Spread out for Heat Marks.",
  "raid.chapter.emberwing.3": "Blazing Sky",
  "raid.chapter.emberwing.3.objective":
    "Ground it twice to keep the heart open.",
  "raid.chapter.emberwing.3.detail":
    "Team braziers stay lit for 3.5 seconds (4.5 for a pair), while solo keeps the longer timer. Dives turn and come back. Fire spreads faster. Bring Lumiwick down three times this chapter and it stays grounded and exposed for 20 seconds. Fireproof halves lighting time and reduces floor-fire damage by 50%.",
  "raid.chapter.storm-twins.1": "Spark",
  "raid.chapter.storm-twins.1.objective":
    "Watch both health bars. Jump the link and spread from chains.",
  "raid.chapter.storm-twins.1.detail":
    "Fizz and Crackle have separate health and stagger. Split your damage between them. Their combined health opens rites at 67% and 33%; the finishing blows unlock in Supercell. Jump across Link Beam and leave both Twin Rush lanes.",
  "raid.chapter.storm-twins.2": "Storm",
  "raid.chapter.storm-twins.2.objective":
    "Pair opposite signs. Follow the beam around copper posts.",
  "raid.chapter.storm-twins.2.detail":
    "Polarity marks everyone for 4 seconds: stand near an opposite sign to cancel it. Raiders standing together get the same sign, and same signs together take double damage. Solo gets an opposite-sign floor pad. Static Fields slow and hurt; jump while crossing them. Each twin staggers separately.",
  "raid.chapter.storm-twins.3": "Supercell",
  "raid.chapter.storm-twins.3.objective":
    "Bring both low, then defeat them within the countdown.",
  "raid.chapter.storm-twins.3.detail":
    "When one twin falls, finish the other within 7 seconds. Solo gets 3 more seconds. If time expires, the fallen twin returns at 50% health. Keep both low before dealing a finishing blow. Touch players can tap Fizz or Crackle to switch targets.",
  "raid.chapter.ascendant.grumblecrag.1": "Obsidian Wake",
  "raid.chapter.ascendant.grumblecrag.1.objective":
    "Bait charges into pillars. Jump both rings of the Twin Slam.",
  "raid.chapter.ascendant.grumblecrag.1.detail":
    "It reads you: eruptions land where you usually dodge, and standing still to attack draws a stomp. An Avalanche Charge splits the floor along its lane: stay off the glowing line until it erupts.",
  "raid.chapter.ascendant.grumblecrag.2": "Magma Veins",
  "raid.chapter.ascendant.grumblecrag.2.objective":
    "Break pillars fast. Watch for feints.",
  "raid.chapter.ascendant.grumblecrag.2.detail":
    "A slam may turn into a volley or an eruption halfway: the new warning is shown in full, so react to what is drawn now. It hunts whoever kneels to revive. Volleys chain into eruptions.",
  "raid.chapter.ascendant.grumblecrag.3": "Ascendant Heart",
  "raid.chapter.ascendant.grumblecrag.3.objective":
    "Open the core with pillars. Survive the combinations.",
  "raid.chapter.ascendant.grumblecrag.3.detail":
    "The cracked core takes no extra damage now: bait charges into pillars to open it. Twin Slams call down debris, meteors scatter into eruptions, and the ring of spikes closes in.",
  "raid.chapter.ascendant.tidewyrm.1": "Abyssal Swell",
  "raid.chapter.ascendant.tidewyrm.1.objective":
    "Lead dives onto islands. Find the calm lane in a Breaker Wall.",
  "raid.chapter.ascendant.tidewyrm.1.detail":
    "A Breaker Wall can't be jumped: stand in a lane of calm water, or on an island, as it passes. Bubble fans and dives that miss chain into geysers, and standing still to attack draws a Geyser Line.",
  "raid.chapter.ascendant.tidewyrm.2": "Lightless Deep",
  "raid.chapter.ascendant.tidewyrm.2.objective":
    "Strand it fast. Watch for a ripple that turns.",
  "raid.chapter.ascendant.tidewyrm.2.detail":
    "A dive's ripple may sink away and become a Geyser Line: the new warning is shown in full, so react to what is drawn now. When a Breaker Wall has crossed, geysers erupt under you. It hunts whoever kneels to revive.",
  "raid.chapter.ascendant.tidewyrm.3": "Ascendant Tide",
  "raid.chapter.ascendant.tidewyrm.3.objective":
    "Strand it. Survive the combinations.",
  "raid.chapter.ascendant.tidewyrm.3.detail":
    "Its rhythm quickens. As a strand ends it sweeps its tail twice, the second ring wider. High Tide leads into a dive, the Undertow into a wave.",
  "raid.chapter.ascendant.gloomshade.1": "Eclipsed Yard",
  "raid.chapter.ascendant.gloomshade.1.objective":
    "Get into the light before Nightfall. Step out of every pounce.",
  "raid.chapter.ascendant.gloomshade.1.detail":
    "It splits early. Nightfall darkens the yard: only lit lanterns and the pools of moonlight are safe, and the pools never sit where you stand. Bodies pounce one after another; the real one lands last. A lunge ends in a pounce on whoever it chased.",
  "raid.chapter.ascendant.gloomshade.2": "Ink Tide",
  "raid.chapter.ascendant.gloomshade.2.objective":
    "Keep the lanterns lit. Watch the board and the pounces at once.",
  "raid.chapter.ascendant.gloomshade.2.detail":
    "Once Nightfall lands every body pounces, and a snuffed lantern's darkness lunges at whoever stood in its light. With friends close by, a pounce may bring Grasping Hands: a lit tile outside every circle is always within reach. It hunts whoever kneels to revive.",
  "raid.chapter.ascendant.gloomshade.3": "Midnight Ascendant",
  "raid.chapter.ascendant.gloomshade.3.objective":
    "Survive the combinations. Catch its shadow in the light.",
  "raid.chapter.ascendant.gloomshade.3.detail":
    "Its rhythm quickens. A lunge may sink into the dark halfway and become a pounce: react to what is drawn now. A real one that lands in lantern light casts a shadow: hit it before it fades. Standing still to attack draws a pounce.",
  "raid.chapter.ascendant.somnara.1": "Restless Slumber",
  "raid.chapter.ascendant.somnara.1.objective":
    "Listen for the call when the Dream Tide rises. Share the Twin Dream.",
  "raid.chapter.ascendant.somnara.1.detail":
    "A Dream Tide floods the deck: only one pad stays awake, and only the marked raider sees which. They call it; everyone runs there. In a Twin Dream two Dreamers each see half the runes: take turns calling. A trunk slam that misses calls stars down on you.",
  "raid.chapter.ascendant.somnara.2": "Lucid Depths",
  "raid.chapter.ascendant.somnara.2.objective":
    "Call fast and clearly. Watch for a slam that turns.",
  "raid.chapter.ascendant.somnara.2.detail":
    "A trunk slam may turn into Falling Stars halfway: the new warning is shown in full, so react to what is drawn now. A Nightmare drops stars on whoever stepped wrong, and a landed Dream Tide rings out lullabies from the awake pad. It hunts whoever kneels to revive.",
  "raid.chapter.ascendant.somnara.3": "Ascendant Dream",
  "raid.chapter.ascendant.somnara.3.objective":
    "Survive the combinations. Keep the calls coming.",
  "raid.chapter.ascendant.somnara.3.detail":
    "Its rhythm quickens. Stars fall where you usually dodge, and standing still to attack draws them onto you. Keep moving, keep calling, and strike the star-heart when it wakes.",
  "raid.chapter.ascendant.prismatail.1": "Corona Dawn",
  "raid.chapter.ascendant.prismatail.1.objective":
    "Rebuild the relay when the sun moves. Hand the light on.",
  "raid.chapter.ascendant.prismatail.1.detail":
    "An Eclipse darkens the skylight: sunfall strikes it and the light opens at another window, shown from the start. An Umbral Prism blocks the light through its raider: a teammate or a mirror must shine on them from a step away to cleanse it. A lance that misses closes a halo round you.",
  "raid.chapter.ascendant.prismatail.2": "Zenith Glass",
  "raid.chapter.ascendant.prismatail.2.objective":
    "Keep the light moving. Watch for a lance that turns.",
  "raid.chapter.ascendant.prismatail.2.detail":
    "A Prism Lance may curl into a Halo Crush halfway: the new warning is shown in full, so react to what is drawn now. A landed Eclipse sends lances after whoever stood in the old light. Lances may fly while a halo closes. It hunts whoever kneels to revive.",
  "raid.chapter.ascendant.prismatail.3": "Ascendant Corona",
  "raid.chapter.ascendant.prismatail.3.objective":
    "Two paths, moving suns. Survive the combinations.",
  "raid.chapter.ascendant.prismatail.3.detail":
    "Its rhythm quickens. Halos close where you usually dodge, and standing still to attack draws a lance. An Eclipse moves both skylights: split up and rebuild both paths within 3 seconds.",
  "raid.chapter.ascendant.emberwing.1": "Lantern Rising",
  "raid.chapter.ascendant.emberwing.1.objective":
    "Hold the flame when the gale comes. Light bound wicks together.",
  "raid.chapter.ascendant.emberwing.1.detail":
    "A Snuffing Gale blows down a lane through a brazier: a flame with nobody in its ring goes out, and a raider standing in a ring is sheltered. Bound Wicks tie two braziers together: they only catch while both rings have someone in them, before the fuse burns out.",
  "raid.chapter.ascendant.emberwing.2": "Tethered Flames",
  "raid.chapter.ascendant.emberwing.2.objective":
    "Keep the keepers in place. Watch for a dive that turns.",
  "raid.chapter.ascendant.emberwing.2.detail":
    "A dive may turn into a Snuffing Gale halfway: the new warning is shown in full, so react to what is drawn now. Kindle the wicks and Lumiwick blows at one of the new flames: its keeper must hold. Embers fall on a keeper who held. It hunts whoever kneels to revive.",
  "raid.chapter.ascendant.emberwing.3": "Ascendant Lantern",
  "raid.chapter.ascendant.emberwing.3.objective":
    "Three wicks, one breath. Survive the combinations.",
  "raid.chapter.ascendant.emberwing.3.detail":
    "Its rhythm quickens. With three raiders up, the wick binds all three braziers: everyone in a ring at once. Embers fall where you usually dodge, and standing still to attack draws a dive.",
  "raid.chapter.ascendant.storm-twins.1": "Charged Pair",
  "raid.chapter.ascendant.storm-twins.1.objective":
    "Hit the twin of the opposite sign. Keep both health bars level.",
  "raid.chapter.ascendant.storm-twins.1.detail":
    "Mirror Charge marks Fizz + and Crackle −, and every raider + or −: only the opposite sign discharges a twin (the same sign is repelled), so split up and discharge both before time runs out, or the charged one overloads. Alone, your sign flips half-way. Jump the Link Beam and leave both rush lanes.",
  "raid.chapter.ascendant.storm-twins.2": "Overcharge",
  "raid.chapter.ascendant.storm-twins.2.objective":
    "Share the Short Circuit. Watch for a rush that turns.",
  "raid.chapter.ascendant.storm-twins.2.detail":
    "A Short Circuit overcharges the link: a thick beam that can't be jumped. Stand on it together to share the shock, or it arcs over the whole court; the ground you shared it on turns static, so step off. With two raiders up, attacks keep coming during a Mirror Charge; with three, both twins cast each chain and clap. A Twin Rush may turn into a Link Beam halfway: the new warning is shown in full. They hunt whoever kneels to revive.",
  "raid.chapter.ascendant.storm-twins.3": "Ascendant Storm",
  "raid.chapter.ascendant.storm-twins.3.objective":
    "Two hearts, one storm. Survive the combinations.",
  "raid.chapter.ascendant.storm-twins.3.detail":
    "Their rhythm quickens. Static fields land where you usually dodge, standing still to attack draws a Twin Rush, and both twins discharged in time answer with Polarity on the same signs: cross to pair up. Finish both twins together.",
  "raid.perk.grumblecrag.auralynx":
    "Blocks Rock Volley completely and staggers the boss.",
  "raid.perk.grumblecrag.mystowl":
    "Up inside a Shared Meteor, it cuts the damage for everyone by 35%.",
  "raid.perk.grumblecrag.terradon":
    "Stops a charge head-on, taking half damage and staggering the boss.",
  "raid.perk.grumblecrag.lumoth":
    "Cast beside a fallen ally to fill half of their revive at once.",
  "raid.perk.grumblecrag.coilemur":
    "Lash a fallen ally to drag them to your side.",
  "raid.perk.grumblecrag.sunbara":
    "A fallen ally inside your spring is revived twice as fast.",
  "raid.perk.grumblecrag.astrabun":
    "The last pound of a chain on Cragmuff adds 15 stagger.",
  "raid.perk.grumblecrag.wombolder":
    "Charge Cragmuff into a pillar for 25 extra stagger.",
  "raid.perk.grumblecrag.pangrove":
    "Underground (Tunnel), Rock Volley sails over you.",
  "raid.perk.tidewyrm.voltkit":
    "Hits on a stranded Tidelotl add extra stagger.",
  "raid.perk.tidewyrm.cindrake":
    "Landing beside a Bubble Prison pops it in one go.",
  "raid.perk.tidewyrm.tidefin":
    "While your double is out, the dive ripple follows it instead of you.",
  "raid.perk.tidewyrm.terradon":
    "Pops every bubble nearby and frees a raider from a Bubble Prison.",
  "raid.perk.tidewyrm.coilemur": "Lash a Bubble Prison to yank your ally out.",
  "raid.perk.tidewyrm.pyranda":
    "Pops every bubble where its blasts land, Bubble Prisons included.",
  "raid.perk.tidewyrm.glacelle":
    "Blooming on a stranded Tidelotl freezes it there 2 seconds longer.",
  "raid.perk.tidewyrm.pangrove":
    "Latching onto a stranded Tidelotl adds extra stagger.",
  "raid.perk.tidewyrm.mossloth":
    "A seedling going off by a stranded Tidelotl keeps it stranded 1 second longer.",
  "raid.perk.gloomshade.voltkit":
    "Lights the ground round the rod, showing true shadows.",
  "raid.perk.gloomshade.lumoth":
    "Relights lanterns nearby and cleanses curses from allies around you.",
  "raid.perk.gloomshade.mystowl":
    "Passes through copies: aimed at the real Inkpurr, it marks it for everyone.",
  "raid.perk.gloomshade.duskveil":
    "Hung near the real Inkpurr, its light reveals it to the team for 6 seconds.",
  "raid.perk.gloomshade.pyranda":
    "A mortar landing on a dark lantern relights it.",
  "raid.perk.gloomshade.sunbara":
    "Allies inside your spring, or held by your Sunlink, are cleansed of curses.",
  "raid.perk.gloomshade.wombolder":
    "Its eruption shakes off every copy, leaving the real Inkpurr.",
  "raid.perk.gloomshade.shadopus":
    "While you're hidden, Inkpurr's attacks never pick you as their target.",
  "raid.perk.somnara.cindrake": "Wakes sleeping allies caught in the cone.",
  "raid.perk.somnara.tidefin":
    "Your double can enter a rune pad and count as a step.",
  "raid.perk.somnara.mystowl":
    "Reveals the current dream sequence to the whole team.",
  "raid.perk.somnara.duskveil":
    "Leaves a shadow trail that pops Dream Bubbles.",
  "raid.perk.somnara.sunbara":
    "Wakes sleeping allies inside it and keeps them from going Drowsy.",
  "raid.perk.somnara.astrabun":
    "Landing on (or right beside) a rune pad counts as stepping on it.",
  "raid.perk.somnara.shadopus":
    "While you're hidden, Drowsy and sleep can't touch you.",
  "raid.perk.somnara.mossloth":
    "Allies inside your Sloth Time bubble stay awake: no Drowsy, no sleep.",
  "raid.perk.prismatail.cindrake":
    "Your pillar relays the sunbeam for 4 seconds.",
  "raid.perk.prismatail.lumoth":
    "For 4 seconds, light reaching you fans out through nearby allies.",
  "raid.perk.prismatail.mystowl":
    "Your wing cloak shelters nearby allies from Glare.",
  "raid.perk.prismatail.duskveil":
    "Your wraith swallows a Prism Lance segment it floats over.",
  "raid.perk.prismatail.glacelle": "Its ice relays the sunbeam for 4 seconds.",
  "raid.perk.prismatail.halcyra": "Cuts every Prism Lance lane it crosses.",
  "raid.perk.prismatail.shadopus":
    "A hit on Prismell blots out any Glare in the next 3 seconds.",
  "raid.perk.emberwing.cindrake": "Your heat lights any brazier it touches.",
  "raid.perk.emberwing.tidefin":
    "Puts out fire patches and dive trails along the dash.",
  "raid.perk.emberwing.auralynx":
    "Reflecting a Dive Bomb adds 20 stagger to Lumiwick.",
  "raid.perk.emberwing.lumoth":
    "Your wing dust deals full damage to an airborne Lumiwick.",
  "raid.perk.emberwing.pyranda": "Lights a brazier it lands on.",
  "raid.perk.emberwing.glacelle":
    "Puts out fire patches and dive trails where it blooms.",
  "raid.perk.emberwing.halcyra":
    "Your shots deal full damage to an airborne Lumiwick.",
  "raid.perk.emberwing.astrabun":
    "Your crash reaches an airborne Lumiwick at full damage and adds 20 stagger.",
  "raid.perk.emberwing.mossloth":
    "Its garden smothers fire patches and dive trails where it grows.",
  "raid.perk.storm-twins.voltkit":
    "Absorb Chain Lightning: it stops on you and grants 15 ultimate charge.",
  "raid.perk.storm-twins.auralynx":
    "Reflect Link Beam into a twin for 20 extra stagger.",
  "raid.perk.storm-twins.terradon": "Your closed shell blocks Polarity damage.",
  "raid.perk.storm-twins.duskveil":
    "The wraith's touch pulls that twin toward its partner, shortening the Link Beam.",
  "raid.perk.storm-twins.coilemur":
    "Twins in its pull drift toward you, shortening the Link Beam.",
  "raid.perk.storm-twins.halcyra":
    "Pierces the first twin and also hits the other if it's on the line.",
  "raid.perk.storm-twins.wombolder":
    "Braced, you stop Twin Rush completely and add 15 stagger to that twin.",
  "raid.perk.storm-twins.pangrove":
    "Underground (Tunnel), Polarity can't touch you.",
  "raid.skill.facet-guard": "Facet Guard",
  "raid.skill.wing-cloak": "Wing Cloak",
  "raid.skill.stone-shell": "Stone shell",
  "raid.skill.kindle": "Kindle",
  "raid.skill.magnet-lash": "Magnet Lash",
  "raid.skill.warm-spring": "Warm Spring",
  "raid.skill.mochi-pound": "Mochi Pound",
  "raid.skill.burrow-rush-and-landslide": "Burrow Rush and Landslide",
  "raid.skill.tunnel": "Tunnel",
  "raid.skill.static-lance": "Static Lance",
  "raid.skill.magma-leap": "Magma Leap",
  "raid.skill.tide-double": "Tide Double",
  "raid.skill.aftershock": "Aftershock",
  "raid.skill.chestnut-storm": "Chestnut Storm",
  "raid.skill.frost-bloom": "Frost Bloom",
  "raid.skill.tongue-grapple": "Tongue Grapple",
  "raid.skill.seedling": "Seedling",
  "raid.skill.lightning-rod": "Lightning Rod",
  "raid.skill.radiant-flare": "Radiant Flare",
  "raid.skill.third-eye-ray": "Third-Eye Ray",
  "raid.skill.haunted-lantern": "Haunted Lantern",
  "raid.skill.chestnut-mortar": "Chestnut Mortar",
  "raid.skill.warm-spring-and-sunlink": "Warm Spring and Sunlink",
  "raid.skill.landslide": "Landslide",
  "raid.skill.ink-cloud": "Ink Cloud",
  "raid.skill.crest-flare": "Crest Flare",
  "raid.skill.mind-maze": "Mind Maze",
  "raid.skill.shade-crawl": "Shade Crawl",
  "raid.skill.moon-hop": "Moon Hop",
  "raid.skill.sloth-time": "Sloth Time",
  "raid.skill.sunfire-pillar": "Sunfire Pillar",
  "raid.skill.wraith-hunt": "Wraith Hunt",
  "raid.skill.skyline-lance": "Skyline Lance",
  "raid.skill.ink-jet": "Ink Jet",
  "raid.skill.heat-cracks": "Heat Cracks",
  "raid.skill.river-dash": "River Dash",
  "raid.skill.wing-dust": "Wing Dust",
  "raid.skill.aura-quill-and-focus-shot": "Aura Quill and Focus Shot",
  "raid.skill.full-moon": "Full Moon",
  "raid.skill.overgrowth": "Overgrowth",
  "raid.skill.electric-affinity": "Electric affinity",
  "raid.skill.shell-up": "Shell Up",
  "raid.skill.electromagnet": "Electromagnet",
  "raid.skill.focus-shot": "Focus Shot",
  "raid.skill.grudge-thump": "Grudge Thump",
  "raid.reward.stormsplitter": "Stormsplitter",
  "raid.reward.static-colors": "Static colors",
  "raid.reward.static-colors.description":
    "Storm blue with sunny yellow highlights",
  "raid.reward.thundercell": "Thundercell skin",
  "raid.reward.thundercell.description":
    "Cloud-white markings with electric blue lightning flecks",
  "raid.reward.lightning-strike": "Lightning-strike entrance",
  "raid.reward.lightning-strike.description":
    "Arrive between twin bolts of yellow and blue light",
  "raid.reward.eye-of-the-storm": "Eye of the Storm",
  "raid.reward.conductor-frame": "Conductor frame",
  "raid.reward.conductor-frame.description":
    "Copper corners linked by yellow and blue arcs",
  "raid.reward.spark-aura": "Spark aura",
  "raid.reward.spark-aura.description":
    "Yellow and blue sparks orbit beneath your fighter",
  "raid.reward.twin-spark": "Twin Spark",
  "raid.reward.twin-spark.description":
    "Two little thunder-jellies meet in a shower of sparks",
  "raid.reward.twin-spark.goal":
    "Feat: defeat both twins within 2 seconds of each other",
  "raid.reward.flashpoint": "Flashpoint",
  "raid.reward.lone-conductor": "Lone Conductor",
  "raid.reward.perfect-pair": "Perfect Pair",
  "raid.reward.perfect-pair.goal":
    "Cancel 40 polarity marks with an opposite sign (wins and losses)",
  "raid.reward.skyfeller": "Skyfeller",
  "raid.reward.ember-colors": "Ember colors",
  "raid.reward.ember-colors.description":
    "Burnished orange with warm golden highlights",
  "raid.reward.cinderplume": "Cinderplume skin",
  "raid.reward.cinderplume.description":
    "Charcoal feathers with glowing ember flecks",
  "raid.reward.firefall": "Firefall entrance",
  "raid.reward.firefall.description": "Arrive in a shower of glowing feathers",
  "raid.reward.wingbreaker": "Wicksnuffer",
  "raid.reward.brazier-frame": "Brazier frame",
  "raid.reward.brazier-frame.description":
    "A dark bronze frame with burning corners",
  "raid.reward.ember-aura": "Ember aura",
  "raid.reward.ember-aura.description":
    "Warm embers drift around a glowing ring",
  "raid.reward.feather-fall": "Feather Fall",
  "raid.reward.feather-fall.description":
    "Fiery feathers fan out and drift gently around you",
  "raid.reward.feather-fall.goal":
    "Feat: ground Lumiwick within 20 seconds of takeoff three times",
  "raid.reward.flashfire": "Flashfire",
  "raid.reward.lone-phoenix": "Lone Wick",
  "raid.reward.torchbearer": "Torchbearer",
  "raid.reward.torchbearer.goal": "Light 60 braziers (wins and losses)",
  "raid.reward.prismbreaker": "Prismbreaker",
  "raid.reward.dawn-colors": "Dawn colors",
  "raid.reward.dawn-colors.description":
    "Warm gold with rose and peach highlights",
  "raid.reward.prismatic-skin": "Prismatic skin",
  "raid.reward.prismatic-skin.description":
    "Crystal-white skin edged in rainbow light",
  "raid.reward.sunburst": "Sunburst entrance",
  "raid.reward.sunburst.description": "Arrive in a burst of golden rays",
  "raid.reward.sunshatter": "Sunshatter",
  "raid.reward.stained-glass": "Stained-glass frame",
  "raid.reward.stained-glass.description": "A rainbow crystal portrait frame",
  "raid.reward.halo-aura": "Halo aura",
  "raid.reward.halo-aura.description":
    "A golden halo with orbiting prism crystals",
  "raid.reward.rainbow-fan": "Rainbow Fan",
  "raid.reward.rainbow-fan.description":
    "A fan of rainbow crystal shards blooms behind you",
  "raid.reward.rainbow-fan.goal":
    "Feat: shatter the shield within 8 seconds three times",
  "raid.reward.sunbeam-sprint": "Sunbeam Sprint",
  "raid.reward.lone-sun": "Lone Sun",
  "raid.reward.lightkeeper": "Lightkeeper",
  "raid.reward.lightkeeper.goal": "Relay light 80 times (wins and losses)",
  "raid.reward.cragbreaker": "Cragbreaker",
  "raid.reward.cragbound": "Cragbound colors",
  "raid.reward.cragbound.description": "Earthy gold colors",
  "raid.reward.cragstone": "Cragstone skin",
  "raid.reward.cragstone.description":
    "Stone markings with glowing amber cracks",
  "raid.reward.mountainborn": "Mountainborn entrance",
  "raid.reward.mountainborn.description":
    "Arrive in a burst of pebbles each round",
  "raid.reward.mountain-conqueror": "Mountain Conqueror",
  "raid.reward.conqueror": "Conqueror frame",
  "raid.reward.conqueror.description":
    "A carved stone portrait frame with a glowing core",
  "raid.reward.mountain-aura": "Mountain aura",
  "raid.reward.mountain-aura.description": "A golden ring beneath your fighter",
  "raid.reward.rockslide-flex": "Rockslide Flex",
  "raid.reward.rockslide-flex.description":
    "Leap onto a rising pile of rocks and flex as pebbles bounce away",
  "raid.reward.rockslide-flex.goal":
    "Feat: every charge in a run hits a pillar (3+ charges)",
  "raid.reward.avalanche": "Avalanche",
  "raid.reward.lone-mountain": "Lone Mountain",
  "raid.reward.gilded-cragbreaker": "Gilded Cragbreaker",
  "raid.reward.gilded-cragbreaker.goal": "Defeat a rare Gilded Cragmuff",
  "raid.reward.pillar-breaker": "Pillar Breaker",
  "raid.reward.pillar-breaker.goal":
    "Bait 25 charges into pillars (wins and losses)",
  "raid.reward.mountain-guardian": "Mountain Guardian",
  "raid.reward.mountain-guardian.goal":
    "Help revive teammates 20 times (wins and losses)",
  "raid.reward.tidebreaker": "Tidebreaker",
  "raid.reward.seafoam": "Seafoam colors",
  "raid.reward.seafoam.description": "Sea-glass teal and foam white",
  "raid.reward.pearlscale": "Pearlscale skin",
  "raid.reward.pearlscale.description": "Shimmering scales with pearl freckles",
  "raid.reward.riptide": "Riptide entrance",
  "raid.reward.riptide.description": "Burst up out of a splash each round",
  "raid.reward.leviathans-bane": "Leviathan's Bane",
  "raid.reward.reef": "Reef frame",
  "raid.reward.reef.description": "A coral portrait frame with a pearl",
  "raid.reward.tidal-aura": "Tidal aura",
  "raid.reward.tidal-aura.description":
    "A rolling ring of water beneath your fighter",
  "raid.reward.splashdown": "Splashdown",
  "raid.reward.splashdown.description":
    "A wave rises and crashes in a burst of spray behind you",
  "raid.reward.splashdown.goal": "Feat: strand Tidelotl 4 times in one run",
  "raid.reward.flash-flood": "Flash Flood",
  "raid.reward.lone-current": "Lone Current",
  "raid.reward.shipwright": "Shipwright",
  "raid.reward.shipwright.goal": "Strand Tidelotl 30 times (wins and losses)",
  "raid.reward.lightbringer": "Lightbringer",
  "raid.reward.dusk-colors": "Dusk colors",
  "raid.reward.dusk-colors.description": "Twilight violet and lantern gold",
  "raid.reward.moonlit-skin": "Moonlit skin",
  "raid.reward.moonlit-skin.description":
    "A silver moon-glow with drifting stars",
  "raid.reward.shadowstep": "Shadowstep entrance",
  "raid.reward.shadowstep.description":
    "Rise out of a pool of shadow each round",
  "raid.reward.nights-end": "Night's End",
  "raid.reward.crescent": "Crescent frame",
  "raid.reward.crescent.description":
    "A night-blue portrait frame with a golden moon",
  "raid.reward.nightmote": "Nightmote aura",
  "raid.reward.nightmote.description":
    "Fireflies of lantern light circle beneath you",
  "raid.reward.crescent-bow": "Crescent Bow",
  "raid.reward.crescent-bow.description":
    "A crescent moon rises behind you as you take a bow",
  "raid.reward.crescent-bow.goal": "Feat: nobody hits a copy all run",
  "raid.reward.moonrunner": "Moonrunner",
  "raid.reward.lone-lantern": "Lone Lantern",
  "raid.reward.lamplighter-title": "Lamplighter",
  "raid.reward.lamplighter-title.goal": "Relight 50 lanterns (wins and losses)",
  "raid.reward.boss-hunter": "Boss Hunter",
  "raid.reward.boss-hunter.goal": "100 raid clears across every boss",
  "raid.reward.dreamwaker": "Dreamwaker",
  "raid.reward.twilight-colors": "Twilight colors",
  "raid.reward.twilight-colors.description":
    "Lavender dusk with soft rose highlights",
  "raid.reward.starlit-skin": "Starlit skin",
  "raid.reward.starlit-skin.description":
    "Midnight lavender with twinkling star flecks",
  "raid.reward.dreamdrift": "Dreamdrift entrance",
  "raid.reward.dreamdrift.description":
    "Arrive on a cloud of shimmering dream bubbles",
  "raid.reward.lucid-legend": "Lucid Legend",
  "raid.reward.moonglass": "Moonglass frame",
  "raid.reward.moonglass.description":
    "A glassy lavender frame with a silver crescent",
  "raid.reward.lullaby-aura": "Lullaby aura",
  "raid.reward.lullaby-aura.description":
    "Floating musical notes circle beneath your fighter",
  "raid.reward.sweet-dreams": "Sweet Dreams",
  "raid.reward.sweet-dreams.description":
    "A little dream baku drifts through a starry cloud behind you",
  "raid.reward.sweet-dreams.goal":
    "Feat: solve a dream and finish with no wrong runes or timeouts",
  "raid.reward.daydream-dash": "Daydream Dash",
  "raid.reward.lone-dreamer": "Lone Dreamer",
  "raid.reward.dream-weaver": "Dream Weaver",
  "raid.reward.dream-weaver.goal": "Step 60 correct runes (wins and losses)",
  "raid.trait.bickering": "Bickering",
  "raid.trait.bickering.text":
    "The twins drift farther apart, but Link Beam deals less damage.",
  "raid.trait.in-sync": "In Sync",
  "raid.trait.in-sync.text":
    "Both twins cast together, but the finishing window lasts 3 seconds longer.",
  "raid.trait.overloaded": "Overloaded",
  "raid.trait.overloaded.text":
    "More Static Fields, but each twin staggers 20% faster.",
  "raid.trait.updraft": "Updraft",
  "raid.trait.updraft.text":
    "A longer opening flight, but grounding exposes the heart for 2 extra seconds.",
  "raid.trait.smouldering": "Smouldering",
  "raid.trait.smouldering.text":
    "Fire patches last longer, but less Ember Rain falls.",
  "raid.trait.molting": "Fraying",
  "raid.trait.molting.text":
    "Dives come more often, but fallen tassels grant 10 ultimate charge.",
  "raid.trait.dazzling": "Dazzling",
  "raid.trait.dazzling.text": "More Glare, but relay range grows by 1.2 m.",
  "raid.trait.overcast": "Overcast",
  "raid.trait.overcast.text":
    "Light needs an extra relay link, but fewer lances fire.",
  "raid.trait.kaleidoscope": "Kaleidoscope",
  "raid.trait.kaleidoscope.text":
    "Eight fan cones, but the heart stays exposed a second longer.",
  "raid.trait.deep-slumber": "Deep Slumber",
  "raid.trait.deep-slumber.text":
    "One more rune in each sequence, but exposure lasts 2 seconds longer.",
  "raid.trait.restless-dream": "Restless Dream",
  "raid.trait.restless-dream.text":
    "More Dream Bubbles, but one fewer rune per sequence.",
  "raid.trait.starry-night": "Starry Night",
  "raid.trait.starry-night.text":
    "More Falling Stars, but a larger Quiet Zone.",
  "raid.trait.restless": "Restless",
  "raid.trait.restless.text":
    "Faster attacks, but the exposed core takes extra damage.",
  "raid.trait.fractured": "Fractured",
  "raid.trait.fractured.text":
    "More falling debris; pillars break armor for longer.",
  "raid.trait.ancient": "Ancient",
  "raid.trait.ancient.text": "Slower charges and wider shockwaves.",
  "raid.trait.murky": "Murky",
  "raid.trait.murky.text":
    "Dive ripples are harder to see, but strands last a second longer.",
  "raid.trait.rip-current": "Rip Current",
  "raid.trait.rip-current.text": "A stronger Undertow, but slower waves.",
  "raid.trait.spring-tide": "Spring Tide",
  "raid.trait.spring-tide.text":
    "High Tide lasts longer, but the islands are bigger.",
  "raid.trait.moonlit": "Moonlit",
  "raid.trait.moonlit.text": "A brighter yard, but one extra copy.",
  "raid.trait.restless-spirits": "Restless Spirits",
  "raid.trait.restless-spirits.text":
    "Grasping Hands come more often, but curses spread slower.",
  "raid.trait.hollow": "Hollow",
  "raid.trait.hollow.text":
    "Fewer copies, but the real one's shadow is fainter.",
  "raid.rite.grounded": "Grounded",
  "raid.rite.grounded.text":
    "Chain Lightning can't jump from you. A Polarity mismatch deals normal damage to you.",
  "raid.rite.fireproof": "Fireproof",
  "raid.rite.fireproof.text":
    "Take 50% less damage from burning ground and light braziers twice as fast.",
  "raid.rite.polished": "Polished",
  "raid.rite.polished.text":
    "Carry sunlight without burning. Your relay range grows by 1.2 m.",
  "raid.rite.lucid": "Lucid",
  "raid.rite.lucid.text":
    "Dream Bubbles can't make you Drowsy. See the first rune of every sequence, even when someone else is the Dreamer.",
  "raid.rite.shelter": "Sheltering Step",
  "raid.rite.shelter.text":
    "Dashing leaves a ward. Nearby allies take 25% less damage for 3 seconds.",
  "raid.rite.sharing": "Shared Spark",
  "raid.rite.sharing.text":
    "Energy pickups give nearby allies 12 ultimate charge.",
  "raid.rite.core": "Core Seeker",
  "raid.rite.core.text":
    "Hits on the exposed core trigger an extra 8 damage once per second.",
  "raid.rite.rescue": "Helping Paws",
  "raid.rite.rescue.text": "Revive 35% faster and restore an extra 15% health.",
  "raid.rite.courage": "Last Light",
  "raid.rite.courage.text": "Deal 20% more damage while below half health.",
  "raid.rite.mending": "Mending Pulse",
  "raid.rite.mending.text":
    "Using your ultimate heals nearby allies for 12% health.",
  "raid.rite.footing": "Sure Footing",
  "raid.rite.footing.text":
    "Bubbles can't root you, and you move 15% faster through water.",
  "raid.rite.lamplighter": "Lamplighter",
  "raid.rite.lamplighter.text":
    "One hit relights a lantern, and standing in lantern light heals 1% health a second.",
};
