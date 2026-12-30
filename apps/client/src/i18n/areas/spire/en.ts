/**
 * The Spire, the 70-floor climb: its tile and page in the Raid Hub
 * (screens/spire-view.ts, spire-model.ts), the Lobby's Spire card
 * (spire-nudge.ts), the battle overlay's briefings, blessing choice and
 * results (spire-ui.ts), and the floor's HUD line and callouts
 * (spire-battle.ts). Keys start with "spire.". docs/localization.md: the
 * voice of each language. "Spire" stays a name; Echoes are the climb's
 * shadow copies of the champions.
 *
 * Data from packages/shared/src/spire.ts is translated here by id, and
 * shown through spire-words.ts (its English stays the data's own; a line
 * whose English no longer matches the data shows the data's English):
 * - `spire.zone.<id>.*`: each zone's name, Ascendant, boss briefing and
 *   its raid guide's heading (SPIRE_ZONES);
 * - `spire.floor.<n>.name`, `.description`: wave and elite floors' names,
 *   and the floors that carry an encounter description (SPIRE_FLOORS; a
 *   boss floor is named for its zone's Ascendant);
 * - `spire.role.<id>`: the Echoes' roles (SPIRE_ROLES);
 * - `spire.blessing.<id>.*`: the blessings (SPIRE_BLESSINGS; `{v}` is the
 *   value);
 * - `spire.mechanic.<id>.*`: what an elite captain borrows from a raid
 *   boss (SPIRE_ELITE_MECHANICS).
 * Boss and fighter names stay names. Reward titles ("Echo Breaker") stay as
 * worn, like every title. tests/unit/i18n-spire.test.ts holds each English
 * line to its data.
 */
export const spire = {
  "spire.name": "The Spire",
  "spire.badge": "Highest Spire floor: {floor}",
  "spire.prize.next": "Next prize · floor {floor}",
  "spire.prize.toGo.one": "1 floor to go",
  "spire.prize.toGo.other": "{n} floors to go",
  "spire.prize.up.one": "1 floor up",
  "spire.prize.up.other": "{n} floors up",
  "spire.prize.source": "The Spire · floor {floor}",
  "spire.prize.what": "What it is",
  "spire.prize.whatText": "{text}.",
  "spire.prize.yourFloor": "Your highest floor",
  "spire.prize.open": "See {name}, the next prize",
  "spire.kicker": "The Spire · Floor {floor}",
  "spire.floorTitle": "Floor {floor} · {name}",
  "spire.solo": "Solo",
  "spire.climbers": "{n} climbers",
  "spire.listSep": ", ",

  // The tile in the Raid Hub's boss list.
  "spire.card.floor": "Floor {floor}",
  "spire.card.new": "New",
  "spire.card.line": "Floor {floor} · Checkpoint {checkpoint}",
  "spire.card.lineGate": "Floors 1–{top} are open to everyone",
  "spire.card.label": "The Spire, floor {floor}, checkpoint {checkpoint}",
  "spire.card.floors": "{n} floors",
  "spire.card.foot": "Climb · blessings · rewards",

  // The Spire's page: its head, tabs and stage.
  "spire.tab.climb": "Climb",
  "spire.tab.floors": "Floors",
  "spire.tab.blessings": "Blessings",
  "spire.page.loading": "Loading your climb…",
  "spire.stage.floorsCleared": "Floors cleared",
  "spire.stage.next": "Next: floor {floor} · Checkpoint {checkpoint}",
  "spire.stage.conquered": "Spire conquered · Checkpoint {checkpoint}",
  "spire.stage.zone": "Zone {zone} · {element}",
  "spire.stage.line": "Climb past the Echoes",
  "spire.stage.roles": "Roles",

  // How to climb, and the start button.
  "spire.start.how": "How to climb",
  "spire.start.withParty": "With party",
  "spire.start.leaveParty": "Leave your party to climb solo",
  "spire.start.climbFrom": "Climb from floor {floor}",
  "spire.start.party": "Start party climb",
  "spire.start.gate":
    "Floors 1–{top} are open to everyone · clear {boss} to open floor {next}",
  "spire.start.inRoom": "Leave your current room first.",
  "spire.start.notLeader": "Your party leader starts the climb.",
  "spire.start.whereElite":
    "zone {zone} · floor {floor} if all have beaten its elite, else {first}",
  "spire.start.where": "zone {zone} from floor {floor}",
  "spire.start.solo":
    "Just you · zone {zone} from floor {floor} · one self-revive a floor",
  "spire.start.partyNeeds":
    "{size} of {seats} seats · {where} · everyone needs checkpoint {first}",
  "spire.start.partySeats": "{size} of {seats} seats · {where}",
  "spire.start.room": "A room for up to {seats} · {where}",

  // The climbing party.
  "spire.seats.label": "Climbing party",
  "spire.seats.you": "You",
  "spire.seats.leader": "Leader",
  "spire.seats.inParty": "In your party",
  "spire.seats.open": "Open seat",
  "spire.seats.invite": "Invite from the Lobby",

  // A floor: its state, kind and encounter.
  "spire.state.soon": "Coming soon",
  "spire.state.cleared": "Cleared",
  "spire.state.conquerFirst": "Conquer zone {zone} first",
  "spire.state.raidFirst": "Clear its raid first",
  "spire.state.gate": "Clear {boss} first",
  "spire.state.next": "Next",
  "spire.state.floorFirst": "Clear floor {floor} first",
  "spire.state.nextToClimb": "Next to climb",
  "spire.kind.boss": "Boss",
  "spire.kind.elite": "Elite",
  "spire.kind.waves": "{n} waves",
  "spire.kind.bossFloor": "Boss floor",
  "spire.kind.eliteFloor": "Elite floor",
  "spire.encounter.boss": "{ascendant} encounter",
  "spire.encounter.elite": "{captain} · captain and reinforcements",
  "spire.encounter.waves": "Defeat every Echo wave to open the stairs",

  // A floor's preview (on the Climb tab, and large).
  "spire.preview.label": "Floor {floor} preview",
  "spire.preview.nextKicker": "Up next · floor {floor}",
  "spire.preview.kicker": "Floor preview · Floor {floor}",
  "spire.preview.zoneKicker": "Floor {floor} · {zone}",
  "spire.preview.zoneLine": "{zone} · {element}",
  "spire.preview.encounter": "Encounter",
  "spire.preview.boss": "Boss",
  "spire.preview.echoes": "Echoes",
  "spire.preview.zone": "Zone",
  "spire.preview.reward": "First-clear reward",
  "spire.preview.rewardClaimed": "First-clear reward · claimed",
  "spire.preview.claimed": "First-clear reward claimed",

  // The zone picker and the floor milestones.
  "spire.zones.label": "Zone to climb",
  "spire.zones.open":
    "Zone {zone}, {name}, {element}. Floors {from} to {top}, {ascendant} at the top",
  "spire.zones.openConquered":
    "Zone {zone}, {name}, {element}. Floors {from} to {top}, {ascendant} at the top, conquered",
  "spire.zones.locked":
    "Zone {zone}, {name}, {element}. Locked: conquer zone {previous} first",
  "spire.zones.title": "Zone {zone} · {name}",
  "spire.zones.titleConquered": "Zone {zone} · {name} · conquered",
  "spire.zones.titleLocked":
    "Zone {zone} · {name} · conquer zone {previous} first",
  "spire.zones.zone": "Zone {zone}",
  "spire.zones.info": "{element} · Floors {from}–{top} · {ascendant}",
  "spire.route.title": "Floor milestones",
  "spire.route.zone": "Zone {zone}",
  "spire.route.cleared": "{n} / {total} cleared",
  "spire.route.label": "Preview a floor",
  "spire.route.camp": "Camp",
  "spire.route.floor": "Floor {floor}, {kind}, {state}",
  "spire.route.floorCheckpoint": "Floor {floor}, {kind}, {state}, checkpoint",

  // The Climb tab.
  "spire.climb.yours": "The Spire is yours!",
  "spire.climb.yoursText":
    "All {zones} zones and {floors} floors conquered. Pick a zone for a victory lap.",
  "spire.climb.note.one":
    "{n} climb · Checkpoint {checkpoint}. Floor previews don't change where a climb starts.",
  "spire.climb.note.other":
    "{n} climbs · Checkpoint {checkpoint}. Floor previews don't change where a climb starts.",
  "spire.how.title": "How to play",
  "spire.how.waves": "Waves of Echoes.",
  "spire.how.wavesText":
    "Shadow copies of the champions, whole kits included. Beat every wave to open the stairs.",
  "spire.how.blessing": "A blessing a floor.",
  "spire.how.blessingText":
    "After each floor, pick one of three. They stack and stay until the climb ends.",
  "spire.how.saved": "Every floor counts.",
  "spire.how.savedText":
    "A cleared floor is saved right away, first-clear reward and all, even if the climb ends later.",
  "spire.how.zone": "One zone a climb.",
  "spire.how.zoneText":
    "A new climb starts at the first floor of the zone you pick, with no blessings, and ends at its boss. Conquer a zone to open the next; you can always climb an earlier one again. Everyone in a party needs the zone's checkpoint.",
  "spire.how.checkpoint": "A checkpoint after the elite.",
  "spire.how.checkpointText":
    "Beat a zone's elite and, until you conquer the zone, your climbs of it start on the next floor: you first pick the blessings of the floors before it. A party starts there when everyone has beaten it.",

  // The Floors and Blessings tabs.
  "spire.floors.note":
    "First-clear rewards are paid once, the first time you clear each floor.",
  "spire.floors.row": "Floor {floor}, {name}, {state}: see it and its reward",
  "spire.floors.zoneLabel": "Zone {zone}, {name}",
  "spire.floors.zoneHead": "Zone {zone} · {name} · {element}",
  "spire.floors.range": "floors {from}–{top}",
  "spire.floors.listLabel": "Floors of the Spire, Zone {zone}",
  "spire.blessings.note":
    "After every floor each climber picks one of three. Pick one you already hold and it stacks. Blessings end with the climb.",
  "spire.blessings.stacks": "{tag} · stacks {n}× · {values}",

  // The Lobby's Spire card.
  "spire.nudge.open": "The Spire is open",
  "spire.nudge.zoneOpen": "Zone {zone} is open",
  "spire.nudge.climbFrom": "Climb from floor {floor}",
  "spire.nudge.climbFromZone": "Climb from floor {floor} · {zone}",
  "spire.nudge.newTitle": "Floor {floor} → new title",
  "spire.nudge.allCleared": "Every floor cleared",
  "spire.nudge.yours": "The Spire is yours",
  "spire.nudge.best": "Best: floor {floor}",
  "spire.nudge.start": "Start your climb",
  "spire.nudge.toGo.one": "{n} floor to go · best {best}",
  "spire.nudge.toGo.other": "{n} floors to go · best {best}",
  "spire.nudge.title": "Floor {floor} → title",

  // Before a floor: the briefing.
  "spire.brief.floorLabel": "Floor briefing",
  "spire.brief.bossLabel": "Boss floor briefing",
  "spire.brief.lead":
    "Echoes are shadow copies of the champions, whole kits included. Read their wind-ups like you would in a match, and beat every wave to open the stairs.",
  "spire.brief.bossLead": "The top of {zone}: {lead}",
  "spire.brief.newAttacks": "New attacks",
  "spire.brief.readsYou": "It reads you.",
  "spire.brief.blessingsFight":
    "Your {blessings} fight alongside you. Pick one more before the fight.",
  "spire.brief.blessingsWord": "blessings",
  "spire.brief.blessingAfter":
    "After each floor you pick a {blessing}. They stack until the climb ends.",
  "spire.brief.blessingWord": "blessing",
  "spire.brief.catchUp":
    "You start at your checkpoint, past the elite: first pick the {picks} of the floors before it, then one more after each floor. They stack until the climb ends.",
  "spire.brief.catchUpPicks": "{n} blessings",
  "spire.brief.saved":
    "Every floor you clear is {saved}, with its first-clear reward.",
  "spire.brief.savedWord": "saved at once",
  "spire.brief.reviveOne": "One self-revive in this fight.",
  "spire.brief.reviveNone":
    "No self-revive this fight, so dodge like you mean it.",
  "spire.brief.reviveAlly": "Stand beside a fallen ally to revive them.",
  "spire.brief.reviveFloor": "One self-revive on each floor.",
  "spire.again.title": "Second try!",
  "spire.again.down": "Everyone went down, so floor {floor} starts over.",
  "spire.again.time": "Time ran out, so floor {floor} starts over.",
  "spire.again.only": "That was this climb's only one. Make it count!",
  "spire.again.stamp": "Used",
  "spire.again.markReady": "Second try ready",
  "spire.again.markUsed": "Second try used",
  "spire.brief.secondTry":
    "One second try per climb: lose a floor once and you replay it with your blessings.",
  "spire.brief.secondTryRestart":
    "Lose again and the climb ends; you start again from floor {floor}.",
  "spire.brief.secondTryUsed": "Second try used: lose this and the climb ends.",
  "spire.brief.defeatEnds": "A defeat ends the climb.",
  "spire.brief.defeatRestart":
    "A defeat ends the climb; you start again from floor {floor}.",
  "spire.brief.eliteCheckpoint":
    "Beat the elite on floor {floor} and, until you conquer the zone, your climbs start from floor {next}.",
  "spire.brief.bossMeta": "Boss floor · starts in {time} · {who}",
  "spire.brief.climbMeta": "Climbing from floor {floor} · {who}",
  "spire.brief.ready": "I’m ready",
  "spire.brief.readyBoss": "I’m ready — fight {boss}",
  "spire.brief.readyClimb": "I’m ready — start the climb",

  // Who a floor sends.
  "spire.plan.wave": "Wave {n}",
  "spire.plan.captain": "The captain",
  "spire.plan.captainLine": "{captain} · plays {borrowed} ({hint})",
  "spire.plan.halfHealth": "At half health",
  "spire.plan.escorts": "{escorts} join it",
  "spire.plan.escort": "{fighter} ({role})",
  "spire.plan.eliteLine": "{captain}, with {borrowed}",
  "spire.eliteName": "Echo Captain {fighter}",

  // Between floors: the blessing choice.
  "spire.pick.choose": "Choose a blessing",
  "spire.pick.chosen": "Blessing chosen",
  "spire.pick.chooseRare": "Choose a golden blessing",
  "spire.pick.rare": "Golden",
  "spire.pick.elite": "A gift from the elite: one of three is yours",
  "spire.pick.goesWith": "Goes with {name}",
  "spire.pick.combo": "Combo with {name}",
  "spire.blessings.rares": "Golden blessings",
  "spire.blessings.raresNote":
    "They turn up now and then, and a zone's elite always leaves three to choose from. You hold each one once.",
  "spire.blessings.combos": "Combos",
  "spire.blessings.combosNote": "Hold both, and they do more together.",
  "spire.pick.label": "{heading}, floor {floor} next",
  "spire.pick.labelCatchUp":
    "{heading}, checkpoint blessing {round} of {of}, floor {floor} next",
  "spire.pick.kicker": "Floor {floor} next",
  "spire.pick.kickerCatchUp": "Checkpoint · blessing {round} of {of}",
  "spire.pick.timer": "Time left to choose",
  "spire.pick.locked": "Blessing locked in · waiting for the team",
  "spire.pick.skipped": "One of three · for floor {floor}, which you skipped",
  "spire.pick.stack": "One of three · they stack",
  "spire.pick.yours": "Your blessings",
  "spire.pick.team": "Team blessings",
  "spire.pick.choosing": "Choosing…",
  "spire.pick.none": "No blessings yet",
  "spire.pick.stackLabel": "stack {n}",
  "spire.pick.cardLabel": "{name}. {text}",
  "spire.pick.cardLabelChosen": "{name}. {text} Chosen.",

  // A pause, and the results.
  "spire.paused.title": "A teammate disconnected",
  "spire.paused.text": "Climb on hold while they reconnect. Hang tight.",
  "spire.end.summit": "Zone {zone} conquered — the Spire is yours!",
  "spire.end.conquered": "Zone {zone} conquered!",
  "spire.end.cleared": "Floor {floor} cleared!",
  "spire.end.gate": "Floor {next} opens once every climber has cleared {boss}.",
  "spire.end.gateButton": "Fight {boss}",
  "spire.end.bossHeld": "{boss} held floor {floor}",
  "spire.end.echoesHeld": "The Echoes held floor {floor}",
  "spire.end.saving": "Saving your floors…",
  "spire.end.saveFailed":
    "Some floors couldn't be saved, so your climb records didn't update.",
  "spire.end.saved.one": "{n} floor saved to your account.",
  "spire.end.saved.other": "{n} floors saved to your account.",
  "spire.end.firstClears": "First clears",
  "spire.end.defeated": "{boss} defeated.",
  "spire.end.zoneYours": "{zone} is yours.",
  "spire.end.yoursNextOpen": "{zone} is yours. Zone {next} is open!",
  "spire.end.nextZone":
    "Zone {zone} is open from floor {floor}: pick it in the Spire and keep climbing.",
  "spire.end.moreSoon": "More floors are coming.",
  "spire.end.summitText":
    "You made the summit: all {n} zones of the Spire conquered. Iconic. Climb any again from the Spire.",
  "spire.end.best": "Best floor",
  "spire.end.checkpoint": "Checkpoint",
  "spire.end.bossLeft": "{boss} had {percent}% left",
  "spire.end.time": "Climb time",
  "spire.end.downs": "Downs",
  "spire.end.blessings": "Blessings",
  "spire.end.again": "A new climb from floor {floor} · {owed}",
  "spire.end.owed": "{n} blessings to pick first",
  "spire.end.noBlessings": "no blessings",
  "spire.end.menu": "Return to menu",
  "spire.end.setup": "Change setup",
  "spire.end.setupLabel": "Change champion",
  "spire.end.waitingLabel": "Waiting for the team",
  "spire.end.climbAgain": "Climb again",

  // In the fight: the HUD line and the callouts.
  "spire.hud.elite": "Floor {floor} · Elite",
  "spire.hud.wave.one": "Floor {floor} · Wave {wave}/{waves} · {n} Echo",
  "spire.hud.wave.other": "Floor {floor} · Wave {wave}/{waves} · {n} Echoes",
  "spire.hud.waveLabel": "Wave {wave}/{waves}",
  "spire.hud.reeling": "REELING · HIT IT NOW",
  "spire.down.cause": "Downed by the Echoes",
  "spire.down.tip":
    "Watch for an Echo's wind-up and dodge it, just like in a match.",
  "spire.cue.bossCleared": "{boss} kneels! Floor {floor} cleared.",
  "spire.cue.cleared": "Floor {floor} cleared! The stairs open…",
  "spire.cue.reels": "The captain reels — hit it now!",
  "spire.cue.borrowed": "Echo Captain · it borrowed {borrowed}",
  "spire.cue.spawning": "Echoes are taking shape — get ready!",
  "spire.cue.waveBeaten": "Wave down — more on the way!",
  "spire.cue.waits": "Floor {floor}: {boss} waits at the top.",
  "spire.cue.help": "{name} calls for help!",
  "spire.tip.echoesHeld":
    "The Echoes held floor {floor}. Climb again from floor {from}.",
  "spire.tip.bossHeld.one":
    "{boss} stands unbroken. Climb again from floor {from}.",
  "spire.tip.bossHeld.other":
    "{boss} stand unbroken. Climb again from floor {from}.",
  "spire.tip.top": "Floor {floor} cleared — the top of your climb for now.",

  // Data: the zones (SPIRE_ZONES).
  "spire.zone.1.name": "Raid Coliseum",
  "spire.zone.1.ascendant": "Ascendant Cragmuff",
  "spire.zone.1.guide": "Cragmuff's raid, step by step",
  "spire.zone.1.bossLead":
    "Cragmuff, evolved. Its raid's rules still hold (bait charges into pillars, hit the core when it opens), pushed further: new attacks, combos and fewer openings.",
  "spire.zone.1.bossReads":
    "Eruptions land where you usually dodge, standing still to attack draws a stomp, a slam may turn into another attack halfway (shown in full), and it hunts whoever kneels to revive.",
  "spire.zone.2.name": "Lagoon",
  "spire.zone.2.ascendant": "Ascendant Crabalot",
  "spire.zone.2.guide": "Crabalot's raid, step by step",
  "spire.zone.2.bossLead":
    "Crabalot, evolved. Its raid's rules still hold (lure its dive onto an island, share the islands when the tide rises, pop bubbles), pushed further: new attacks, combos and fewer openings.",
  "spire.zone.2.bossReads":
    "Geysers rise where you usually dodge, standing still to attack draws a Geyser Line, a dive may sink away and become geysers (shown in full), and it hunts whoever kneels to revive.",
  "spire.zone.3.name": "Lantern Yard",
  "spire.zone.3.ascendant": "Ascendant Inkpurr",
  "spire.zone.3.guide": "Inkpurr's raid, step by step",
  "spire.zone.3.bossLead":
    "Inkpurr, evolved. Its raid's rules still hold (find the real one by its shadow in lantern light, keep the lanterns lit, never hit a copy), pushed further: new attacks, combos and fewer openings.",
  "spire.zone.3.bossReads":
    "Pounces land where you usually dodge and its moonlight pools sit away from there, standing still to attack draws a pounce, a lunge may sink into the dark and become a pounce (shown in full), and it hunts whoever kneels to revive.",
  "spire.zone.4.name": "Cloud Deck",
  "spire.zone.4.ascendant": "Ascendant Snoozaku",
  "spire.zone.4.guide": "Snoozaku's raid, step by step",
  "spire.zone.4.bossLead":
    "Snoozaku, evolved. Its raid's rules still hold (the Dreamer calls the runes, step the pads in order, jump the lullaby rings, wake whoever falls asleep), pushed further: two Dreamers who each see half the runes, a Dream Tide only the Seer can read (they call the one awake pad), combos and fewer openings.",
  "spire.zone.4.bossReads":
    "Stars land where you usually dodge, standing still to attack draws stars, a Nightcap Slam may turn into Falling Stars (shown in full), and it hunts whoever kneels to revive.",
  "spire.zone.5.name": "Sun Atrium",
  "spire.zone.5.ascendant": "Ascendant Prismell",
  "spire.zone.5.guide": "Prismell's raid, step by step",
  "spire.zone.5.bossLead":
    "Prismell, evolved. Its raid's rules still hold (relay the sunbeam raider to raider, turn the mirrors with Turn mirror, carry the light into its heart to shatter the shield, look away from its Glare), pushed further: an Eclipse moves the skylight (the relay starts again from the new window), an Umbral Prism only light passed from a teammate a step away can cleanse, combos and fewer openings. The light singes whoever carries it, so don't dawdle.",
  "spire.zone.5.bossReads":
    "Halos close over the spot you usually dodge to, standing still to attack draws a Prism Lance, a Prism Lance may curl into a Halo Crush (shown in full), and it hunts whoever kneels to revive.",
  "spire.zone.6.name": "Sky Terrace",
  "spire.zone.6.ascendant": "Ascendant Lumiwick",
  "spire.zone.6.guide": "Lumiwick's raid, step by step",
  "spire.zone.6.bossLead":
    "Lumiwick, evolved. Its raid's rules still hold (light all three braziers together to bring it down, strike the open heart, jump its flame rings, keep out of burning ground), pushed further: a Snuffing Gale puts out a brazier's flame unless someone stands in its ring, Bound Wicks tie braziers that only light while every bound ring is held, it flies again after every grounding, combos and fewer openings.",
  "spire.zone.6.bossReads":
    "Embers fall where you usually dodge to, standing still to attack draws a dive, a dive may turn into a Snuffing Gale (shown in full), and it hunts whoever kneels to revive. Alone, a Heat Mark stops following you just before it blows: step out of it.",
  "spire.zone.7.name": "Conductor Ring",
  "spire.zone.7.ascendant": "Ascendant Storm Twins",
  "spire.zone.7.guide": "The Storm Twins' raid, step by step",
  "spire.zone.7.bossLead":
    "Fizz and Crackle, evolved. Their raid's rules still hold (keep both health bars level and finish them together, jump the Link Beam, pair opposite signs when Polarity marks you), pushed further: a Mirror Charge only the opposite sign can discharge, so the party splits between the twins, a Short Circuit the party shares by standing on the beam together, combos and fewer openings.",
  "spire.zone.7.bossReads":
    "Chain lightning lands where you usually dodge to, standing still to attack draws a Thunderclap, a Twin Rush may turn into a Link Beam (shown in full), and they hunt whoever kneels to revive. Alone, Chain Lightning's ring stops just before it strikes: step out of it.",

  // Data: the floors' names (SPIRE_FLOORS; boss floors are their zone's Ascendant).
  "spire.floor.1.name": "The Echoing Gate",
  "spire.floor.2.name": "Dust Rows",
  "spire.floor.3.name": "Shale Steps",
  "spire.floor.4.name": "Pillar Hall",
  "spire.floor.5.name": "The Captain's Ring",
  "spire.floor.6.name": "Cracked Terrace",
  "spire.floor.7.name": "Boulder Run",
  "spire.floor.8.name": "Echo Choir",
  "spire.floor.9.name": "Stair of Stone",
  "spire.floor.11.name": "The Tidegate",
  "spire.floor.12.name": "Brine Steps",
  "spire.floor.13.name": "Kelp Hollow",
  "spire.floor.14.name": "Coral Gallery",
  "spire.floor.15.name": "The Drowned Ring",
  "spire.floor.16.name": "Mist Terrace",
  "spire.floor.17.name": "Riptide Run",
  "spire.floor.18.name": "Pearl Choir",
  "spire.floor.19.name": "Stair of Spray",
  "spire.floor.21.name": "The Dusk Gate",
  "spire.floor.22.name": "Lantern Rows",
  "spire.floor.23.name": "Ink Stair",
  "spire.floor.24.name": "Hall of Whispers",
  "spire.floor.25.name": "The Lightless Ring",
  "spire.floor.26.name": "Gloam Terrace",
  "spire.floor.27.name": "Umbral Run",
  "spire.floor.28.name": "Midnight Choir",
  "spire.floor.29.name": "Stair of Night",
  "spire.floor.31.name": "The Drowsy Gate",
  "spire.floor.32.name": "Pillow Steps",
  "spire.floor.33.name": "Moonlit Rows",
  "spire.floor.34.name": "Hall of Murmurs",
  "spire.floor.35.name": "The Starfall Ring",
  "spire.floor.36.name": "Reverie Terrace",
  "spire.floor.37.name": "Lullaby Run",
  "spire.floor.38.name": "Dreamer's Choir",
  "spire.floor.39.name": "Stair of Stars",
  "spire.floor.41.name": "The Dawn Gate",
  "spire.floor.42.name": "Gilded Steps",
  "spire.floor.43.name": "Prism Rows",
  "spire.floor.44.name": "Hall of Mirrors",
  "spire.floor.45.name": "The Lancer's Ring",
  "spire.floor.46.name": "Rainbow Terrace",
  "spire.floor.47.name": "Skylight Run",
  "spire.floor.48.name": "Choir of Glass",
  "spire.floor.49.name": "Sunlit Stair",
  "spire.floor.51.name": "The Kindling Gate",
  "spire.floor.52.name": "Cinder Steps",
  "spire.floor.53.name": "Brazier Rows",
  "spire.floor.54.name": "Hall of Embers",
  "spire.floor.55.name": "The Diving Ring",
  "spire.floor.56.name": "Lantern Terrace",
  "spire.floor.57.name": "Updraft Run",
  "spire.floor.58.name": "Choir of Flame",
  "spire.floor.59.name": "Stair of Sparks",
  "spire.floor.61.name": "The Static Gate",
  "spire.floor.62.name": "Copper Steps",
  "spire.floor.63.name": "Conductor Rows",
  "spire.floor.64.name": "Hall of Arcs",
  "spire.floor.65.name": "The Polar Ring",
  "spire.floor.66.name": "Thunderhead Terrace",
  "spire.floor.67.name": "Lightning Run",
  "spire.floor.68.name": "Choir of Thunder",
  "spire.floor.69.name": "Stair of Storms",

  // Data: the encounter descriptions of elite and boss floors.
  "spire.floor.5.description":
    "Echo Captain Wombolder · reinforcements and eruption attacks",
  "spire.floor.10.description": "New attacks: Avalanche Charge, Twin Slam",
  "spire.floor.15.description":
    "Echo Captain Glacelle · reinforcements and bubble volleys",
  "spire.floor.20.description": "New attacks: Breaker Wall, Geyser Line",
  "spire.floor.25.description":
    "Echo Captain Duskveil · reinforcements and grasping hands",
  "spire.floor.30.description": "New attacks: Nightfall, Shade Pounce",
  "spire.floor.35.description":
    "Echo Captain Mystowl · reinforcements and falling stars",
  "spire.floor.40.description": "New attacks: Twin Dream, Dream Tide",
  "spire.floor.45.description":
    "Echo Captain Halcyra · reinforcements and prism lances",
  "spire.floor.50.description": "New attacks: Eclipse, Umbral Prism",
  "spire.floor.55.description":
    "Echo Captain Cindrake · reinforcements and a Dive Bomb",
  "spire.floor.60.description": "New attacks: Snuffing Gale, Bound Wicks",
  "spire.floor.65.description":
    "Echo Captain Coilemur · reinforcements and polarity marks",
  "spire.floor.70.description": "New attacks: Mirror Charge, Short Circuit",

  // Data: the Echoes' roles (SPIRE_ROLES).
  "spire.role.front": "Front-liner",
  "spire.role.caster": "Caster",
  "spire.role.skirmisher": "Skirmisher",

  // Data: the blessings (SPIRE_BLESSINGS).
  "spire.blessing.keen.name": "Keen Edge",
  "spire.blessing.keen.text": "Deal {v} more damage to Echoes and bosses.",
  "spire.blessing.keen.tag": "Damage",
  "spire.blessing.stoneskin.name": "Stoneskin",
  "spire.blessing.stoneskin.text": "Take {v} less damage.",
  "spire.blessing.stoneskin.tag": "Defense",
  "spire.blessing.fleet.name": "Fleet Step",
  "spire.blessing.fleet.text": "Your dash comes back {v} sooner.",
  "spire.blessing.fleet.tag": "Dash",
  "spire.blessing.focus.name": "Focus",
  "spire.blessing.focus.text": "Your skills cool down {v} faster.",
  "spire.blessing.focus.tag": "Cooldown",
  "spire.blessing.surge.name": "Surge",
  "spire.blessing.surge.text": "Charge your ultimate {v} faster.",
  "spire.blessing.surge.tag": "Ultimate",
  "spire.blessing.rally.name": "Rally",
  "spire.blessing.rally.text": "Revive teammates {v} faster.",
  "spire.blessing.rally.tag": "Revive",
  "spire.blessing.harvest.name": "Harvest",
  "spire.blessing.harvest.text":
    "Heal {v} of your health each time you finish an Echo.",
  "spire.blessing.harvest.tag": "Healing",
  "spire.blessing.bastion.name": "Bastion",
  "spire.blessing.bastion.text":
    "Once a floor, a shield guards you for {v} s when your health drops below 30%.",
  "spire.blessing.bastion.tag": "Defense",
  "spire.blessing.wake.name": "Static Wake",
  "spire.blessing.wake.text":
    "Dashing leaves a crackling trail: Echoes touching it take {v} damage.",
  "spire.blessing.wake.tag": "Damage",
  "spire.blessing.domino.name": "Domino",
  "spire.blessing.domino.text":
    "Foes you beat explode for {v} damage around them. On a boss, every 8th hit does.",
  "spire.blessing.domino.tag": "Damage",
  "spire.blessing.streak.name": "Hot Streak",
  "spire.blessing.streak.text":
    "Each hit in a row deals {v} more, up to 6 hits. Getting hit ends it.",
  "spire.blessing.streak.tag": "Damage",
  "spire.blessing.dancer.name": "Dash Dancer",
  "spire.blessing.dancer.text":
    "The first skill you use after a dash deals {v} more damage.",
  "spire.blessing.dancer.tag": "Dash",
  "spire.blessing.finish.name": "Big Finish",
  "spire.blessing.finish.text":
    "Your ultimate gives you a shield worth {v} of your health for 4 s.",
  "spire.blessing.finish.tag": "Ultimate",
  "spire.blessing.overflow.name": "Overflow",
  "spire.blessing.overflow.text":
    "Healing past full health becomes a quick shield, up to {v} of your health.",
  "spire.blessing.overflow.tag": "Healing",
  "spire.blessing.buddy.name": "Buddy System",
  "spire.blessing.buddy.text":
    "Your pet's power goes off more often and rests {v} less.",
  "spire.blessing.buddy.tag": "Pet",
  "spire.pair.livewire.name": "Electric Slide",
  "spire.pair.livewire.text": "Your trail lasts twice as long and slows foes.",
  "spire.pair.feast.name": "All You Can Eat",
  "spire.pair.feast.text":
    "Harvest fills a bigger shield too. On a boss, every 60th hit does.",
  "spire.pair.encore.name": "Encore",
  "spire.pair.encore.text": "A broken shield gives back part of your ultimate.",

  // Data: what an elite captain borrows (SPIRE_ELITE_MECHANICS).
  "spire.mechanic.eruption.borrowed": "Cragmuff's eruptions",
  "spire.mechanic.eruption.hint": "they chase you: keep moving",
  "spire.mechanic.eruption.cue": "Eruptions chase you — keep moving!",
  "spire.mechanic.bubbles.borrowed": "Crabalot's bubble volleys",
  "spire.mechanic.bubbles.hint":
    "weave between the slow bubbles or pop them: a hit roots you",
  "spire.mechanic.bubbles.cue": "Bubbles coming — weave through or pop them!",
  "spire.mechanic.hands.borrowed": "Inkpurr's grasping hands",
  "spire.mechanic.hands.hint":
    "the floor darkens in a checkerboard: step onto a lit tile before the hands close",
  "spire.mechanic.hands.cue": "Grasping Hands — step onto a lit tile!",
  "spire.mechanic.stars.borrowed": "Snoozaku's falling stars",
  "spire.mechanic.stars.hint":
    "a ring of star marks falls with one star on you: step out of its circle before it lands",
  "spire.mechanic.stars.cue": "Falling Stars — step out of the star under you!",
  "spire.mechanic.lances.borrowed": "Prismell's prism lances",
  "spire.mechanic.lances.hint":
    "three red lanes fan out from the captain, one on you: sidestep into a gap before they fire",
  "spire.mechanic.lances.cue": "Prism Lances — sidestep the red lane!",
  "spire.mechanic.dive.borrowed": "Lumiwick's Dive Bomb",
  "spire.mechanic.dive.hint":
    "the captain locks a red lane through you and dives down it: step out of the lane before it goes",
  "spire.mechanic.dive.cue": "Dive Bomb — step out of the red lane!",
  "spire.mechanic.polarity.borrowed": "the Storm Twins' polarity",
  "spire.mechanic.polarity.hint":
    "everyone is marked + or −: stand by an opposite sign (alone, step on the opposite pad) before it discharges",
  "spire.mechanic.polarity.cue": "Polarity — find the opposite sign!",
  "spire.how.solo.title": "Just you, floor by floor",
  "spire.how.party.title": "{n} of {seats} climbers",
  "spire.how.party.elite":
    "A party starts past an elite only if everyone has beaten it.",
  "spire.confirm.kicker": "Solo climb",
  "spire.confirm.ascendant":
    "No self-revive against an Ascendant: one knockout ends the climb.",
};
