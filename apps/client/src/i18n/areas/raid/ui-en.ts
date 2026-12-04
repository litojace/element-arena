/**
 * Raids' own words (the screens' lines): the Raid Hall and a boss's page
 * (screens/raid-hall-view.ts, raid-hall.ts), the briefing (raid-briefing.ts,
 * briefing-ready.ts, raid-guide-art.ts), the battle's callouts and HUD
 * (raid-presentation.ts, raid-hud.ts, raid-party.ts, the bosses' controls and
 * the Ascendant forms' callouts), the rites (raid-rite-cards.ts,
 * raid-rite-art.ts, rite-icons.ts) and the results (raid-ui.ts).
 * The data's lines (attacks, chapters, rewards…) are in data-en.ts.
 */
export const raidUi = {
  // The Raid Hall: tabs, filters, cards.
  "raid.tab.party": "Party",
  "raid.tab.attacks": "Attacks",
  "raid.tab.rewards": "Rewards",
  "raid.tab.guide": "Guide",
  "raid.filter.all": "All",
  "raid.filter.all.label": "All bosses",
  "raid.filter.open": "Not cleared",
  "raid.filter.open.label": "Bosses you have not cleared",
  "raid.filter.stars.1": "One-star bosses",
  "raid.filter.stars.2": "Two-star bosses",
  "raid.filter.stars.3": "Three-star bosses",
  "raid.stars": "Difficulty {n} of 3",
  "raid.stars.one": "{n} star",
  "raid.stars.other": "{n} stars",
  "raid.card.soon": "Coming soon",
  "raid.card.locked": "Clear Cragmuff first",
  "raid.card.clears.one": "{n} clear",
  "raid.card.clears.other": "{n} clears",
  "raid.card.new": "New",
  "raid.card.label": "{boss}, {stars}, {element}, {state}",
  "raid.card.state.locked": "locked: clear Cragmuff first",
  "raid.card.state.soon": "coming soon",
  "raid.card.state.new": "new",
  "raid.card.tricks": "Fighters with a trick here",
  "raid.card.rewardsOf": "{earned} / {total} rewards",
  "raid.card.rewards": "{total} rewards",
  "raid.hall.title": "Raids",
  "raid.hall.kicker": "{n} bosses · solo or up to {seats}",
  "raid.hall.kickerTotals":
    "{n} bosses · solo or up to {seats} · {rewards} · {clears} clears",
  "raid.hall.rewardTotal": "{earned}/{total} rewards",
  "raid.hall.filters": "Filter bosses",
  "raid.hall.loading": "Loading your raid records…",
  "raid.hall.problem":
    "{problem} Raids are still playable; saved rewards need the database update (migrations 007–009) and server storage configuration.",
  "raid.hall.login": "Log in to save clears and rewards.",
  "raid.hall.bosses": "Bosses",
  "raid.hall.emptyTitle": "Every boss here is cleared",
  "raid.hall.emptyText": "Try another filter, or run a favourite again.",
  "raid.hall.showAll": "Show all",

  // Whether a raid can start, under the boss page's Start raid.
  "raid.start": "Start raid",
  "raid.start.soon": "{boss} is coming soon.",
  "raid.start.locked": "Clear Cragmuff once to unlock {boss}.",
  "raid.start.inRoom": "Leave your current room first.",
  "raid.start.notLeader": "Your party leader starts the raid.",
  "raid.start.soloRevive":
    "Just you · one self-revive · a little less boss health",
  "raid.start.soloNoRevive": "Just you · no revive at ★★★",
  "raid.start.partySeats": "{n} of {seats} seats · your party follows you in",
  "raid.start.room": "A room for up to {seats} · invite friends there",
  "raid.play.label": "How to raid",
  "raid.play.solo": "Solo",
  "raid.play.soloLocked": "Leave your party to raid solo",
  "raid.play.party": "With party",

  // A boss's page.
  "raid.stage.howToWin": "How to win",
  "raid.seat.youLeader": "You · leader",
  "raid.seat.you": "You",
  "raid.seat.leader": "Leader",
  "raid.seat.member": "In your party",
  "raid.seat.invite": "Invite",
  "raid.seat.open": "Open seat",
  "raid.party.label": "Raid party",
  "raid.party.invite": "Invite",
  "raid.party.invited": "Invited",
  "raid.party.inviteName": "Invite {name}",
  "raid.party.invitedName": "Invited {name}",
  "raid.party.loadingFriends": "Loading your friends…",
  "raid.party.noFriends": "None of your friends are online right now.",
  "raid.party.friends": "Friends",
  "raid.party.inviteFailed": "Couldn’t send this invitation.",
  "raid.picks.title": "Good picks here",
  "raid.picks.note": "Fighters with a trick against {boss}",
  "raid.picks.line": "{skill}: {text}",
  "raid.picks.guideName": "{fighter} · {skill}",
  "raid.attacks.title": "Its attacks",
  "raid.attacks.note": "Tap one to see how to dodge it",
  "raid.attacks.label": "{boss} attacks",
  "raid.attacks.mini": "{name}: {summary}",
  "raid.attacks.howTo": "How to beat it",
  "raid.rewards.soon":
    "Each boss brings its own titles, skin, aura, entrance, frame and victory.",
  "raid.rewards.loading": "Loading your progress…",
  "raid.rewards.login": "Log in to see your progress.",
  "raid.rewards.earned": "{earned} of {total} earned",
  "raid.rewards.wardrobe": "Wardrobe",
  "raid.rewards.note":
    "Wear what you earn in the Wardrobe; it shows on all your fighters. Appearance only, no stat changes.",
  "raid.rewards.progress": "{name} progress",
  "raid.rewards.check": "Earned",
  "raid.guide.soon": "Coming soon.",
  "raid.guide.soonText":
    "Its attacks and rewards will be available when it arrives.",
  "raid.guide.chapters": "Three chapters",
  "raid.guide.tricks": "Fighter tricks",
  "raid.guide.rules.revive":
    "Solo: one self-revive and a little less boss health. Teams revive each other. Raids never change your PvP rating.",
  "raid.guide.rules.noRevive":
    "Solo: no revive against a ★★★ boss, and a little less boss health. Teams revive each other. Raids never change your PvP rating.",

  // A reward's large preview.
  "raid.preview.kicker": "Raid reward · {boss}",
  "raid.preview.everyBoss": "Every boss",
  "raid.preview.title": "Title",
  "raid.preview.what": "What it is",
  "raid.preview.titleWhat": "A title to wear under your name",
  "raid.preview.how": "How to earn",
  "raid.preview.where": "Where to wear it",
  "raid.preview.whereTitle": "Your Profile, once earned",
  "raid.preview.whereLook": "The Wardrobe, on every fighter, once earned",
  "raid.preview.earned": "Earned",
  "raid.preview.notYet": "Not earned yet",
  "raid.reward.titleName": "{name} title",

  // Reward goals most bosses share (each reward's own goal is in data-en.ts).
  "raid.goal.first": "First clear",
  "raid.goal.clears": "{n} clears",
  "raid.goal.once": "Clear once",
  "raid.goal.times": "Clear {n} times",
  "raid.goal.noDowns": "Clear with no downs",
  "raid.goal.soloUnder": "Clear solo in under {time}",
  "raid.goal.soloNoDown": "Clear solo without going down",
  "raid.goal.progress": "{n}/{max} clears",
  "raid.goal.statPillars": "{n}/{max} pillars baited · wins and losses count",
  "raid.goal.statStrands": "{n}/{max} strands · wins and losses count",
  "raid.goal.statRelights": "{n}/{max} lanterns relit · wins and losses count",
  "raid.goal.statPairs": "{n}/{max} polarity pairs · wins and losses count",
  "raid.goal.statBraziers": "{n}/{max} braziers lit · wins and losses count",
  "raid.goal.statRelays": "{n}/{max} light relays · wins and losses count",
  "raid.goal.statRunes": "{n}/{max} correct runes · wins and losses count",
  "raid.goal.statRevives": "{n}/{max} revives · wins and losses count",
  "raid.goal.statLater": "Counts from the next raid update",
  "raid.goal.total": "{n}/{max} clears across every boss",
  "raid.next.title": "Your next reward",
  "raid.next.open": "Open the Raid Hub to check your progress.",
  "raid.next.loading": "Loading your reward progress…",
  "raid.next.milestone": "Your next milestone",
  "raid.next.allName": "All milestone rewards earned",
  "raid.next.allText":
    "Try a new champion, a different boss or a faster clear.",

  // The briefing.
  "raid.brief.kicker": "Boss raid · co-op",
  "raid.brief.name": "{trait} {boss}",
  "raid.brief.ascendant": "Ascendant {boss}",
  "raid.brief.instructions": "Raid instructions",
  "raid.brief.extra": "Your fighter, team & modifiers",
  "raid.brief.signals":
    "Team signals: {signals} (or use the on-screen buttons)",
  "raid.brief.meta.solo": "Three phases · one shared fight · Solo",
  "raid.brief.meta.soloRevive":
    "Three phases · one shared fight · Solo · one self-revive",
  "raid.brief.meta.team":
    "Three phases · one shared fight · Team · stand beside fallen allies to revive",
  "raid.brief.ready": "I’m ready",
  "raid.brief.readyLabel": "I’m ready — start raid",
  "raid.brief.waiting": "Waiting for the team…",
  "raid.brief.waitingLabel": "Waiting for the team",
  "raid.brief.loading": "Loading the arena · {percent}%",
  "raid.brief.loadingLabel": "Loading the arena",
  "raid.brief.goal": "Your goal",
  "raid.brief.alive": "Stay alive",
  "raid.brief.tricks": "Champion tricks",
  "raid.brief.trick": "{who} · {fighter}",
  "raid.brief.you": "You",
  "raid.solo.noRevive": "No revive solo at ★★★ · one knockout ends the run",

  // The step-by-step guide of each boss (raid-briefing.ts).
  "raid.how.grumblecrag.goal":
    "Make the boss crash into a pillar, then attack its exposed core.",
  "raid.how.grumblecrag.1": "Bait a pillar crash",
  "raid.how.grumblecrag.1.action":
    "Keep a stone pillar between you and the boss. Dodge sideways when the red charge path locks.",
  "raid.how.grumblecrag.1.cue":
    "The boss hits the pillar and breaks its armor.",
  "raid.how.grumblecrag.2": "Hit the open core",
  "raid.how.grumblecrag.2.action":
    "Use your strongest skills while CORE OPEN is shown.",
  "raid.how.grumblecrag.2.cue": "Save your ultimate for this opening.",
  "raid.how.grumblecrag.3.solo": "Repeat the opening",
  "raid.how.grumblecrag.3.team": "Help each other survive",
  "raid.how.grumblecrag.3.action.solo":
    "When its armor returns, lead the next charge into another pillar.",
  "raid.how.grumblecrag.3.action.team":
    "Stand beside a fallen teammate to revive them. Bait another pillar crash when armor returns.",
  "raid.how.grumblecrag.3.cue": "Repeat until the boss is defeated.",
  "raid.how.grumblecrag.avoid":
    "Step out of red attack zones. Jump over ground shockwaves.",
  "raid.how.tidewyrm.goal":
    "Lure its dive onto an island so you can attack it out of the water.",
  "raid.how.tidewyrm.1": "Lead the ripple onto land",
  "raid.how.tidewyrm.1.action":
    "When the dive ripple follows you, move onto an island. Step off before it lands.",
  "raid.how.tidewyrm.1.cue":
    "The boss lands on the island instead of in water.",
  "raid.how.tidewyrm.2": "Attack while it is stranded",
  "raid.how.tidewyrm.2.action":
    "Use your strongest skills while the boss is stuck on land.",
  "raid.how.tidewyrm.2.cue": "Move away again when it returns to the water.",
  "raid.how.tidewyrm.3": "Get to land for High Tide",
  "raid.how.tidewyrm.3.action.solo":
    "Move onto an island when High Tide starts. The flooded floor hurts.",
  "raid.how.tidewyrm.3.action.team":
    "Move onto islands when High Tide starts. Share the available space.",
  "raid.how.tidewyrm.3.cue.solo": "Stay above the rising water.",
  "raid.how.tidewyrm.3.cue.team": "No more than two raiders on one island.",
  "raid.how.tidewyrm.avoid.solo":
    "Jump over waves. Trapped in a bubble? Keep tapping basic attack to escape.",
  "raid.how.tidewyrm.avoid.team":
    "Jump over waves. Hit a trapped teammate’s bubble three times to free them.",
  "raid.how.gloomshade.goal":
    "Keep the lanterns lit so you can find and hit the real boss.",
  "raid.how.gloomshade.1": "Light a dark lantern",
  "raid.how.gloomshade.1.action":
    "Hit an unlit lantern twice with basic attacks.",
  "raid.how.gloomshade.1.cue": "A bright circle of light appears around it.",
  "raid.how.gloomshade.2": "Look for the shadow",
  "raid.how.gloomshade.2.action":
    "Fight inside lantern light. Only the real boss casts a shadow.",
  "raid.how.gloomshade.2.cue":
    "Attack the one with a shadow. Copies give you curses.",
  "raid.how.gloomshade.3": "Cleanse your curses",
  "raid.how.gloomshade.3.action.solo":
    "Stay in lantern light to remove curses. Relight lanterns when they go dark.",
  "raid.how.gloomshade.3.action.team":
    "Stay in lantern light to remove curses. Keep away from teammates while cursed.",
  "raid.how.gloomshade.3.cue": "Your curse icons disappear as you recover.",
  "raid.how.gloomshade.avoid":
    "Move out of claw paths and shadow hands. Three curses make you Haunted.",
  "raid.how.somnara.goal":
    "Read the rune sequence, then walk onto the matching pads in order.",
  "raid.how.somnara.1": "Read the dream",
  "raid.how.somnara.1.action.solo":
    "You are the Dreamer. Read the rune symbols shown above the arena.",
  "raid.how.somnara.1.action.team":
    "The marked Dreamer sees the sequence. They tap the rune bar to share its symbols.",
  "raid.how.somnara.1.cue": "Follow the symbols, not the pads’ positions.",
  "raid.how.somnara.2": "Step on the matching pads",
  "raid.how.somnara.2.action":
    "Walk onto a pad for the first rune, then the next one. Follow the shown order.",
  "raid.how.somnara.2.cue": "Each correct step advances the sequence.",
  "raid.how.somnara.3": "Attack during the opening",
  "raid.how.somnara.3.action":
    "Complete the sequence, then use your strongest skills while Snoozaku is exposed.",
  "raid.how.somnara.3.cue": "Repeat when a new dream sequence appears.",
  "raid.how.somnara.avoid":
    "Jump over rings, pop dream bubbles, and follow the moving Quiet Zone.",
  "raid.how.prismatail.goal":
    "Connect the skylight to the boss’s heart to break its shield.",
  "raid.how.prismatail.1": "Pick up the light",
  "raid.how.prismatail.1.action":
    "Stand near the glowing skylight on the left of the arena. Your fighter carries its light onward.",
  "raid.how.prismatail.1.cue":
    "A gold beam connects to you when you are close enough.",
  "raid.how.prismatail.2": "Point the mirrors onward",
  "raid.how.prismatail.2.action":
    "Stand near a mirror. Use Turn mirror to point its arrow at the next post, then the heart.",
  "raid.how.prismatail.2.cue":
    "Build a chain: skylight → you → mirrors → heart.",
  "raid.how.prismatail.3": "Attack when the shield opens",
  "raid.how.prismatail.3.action":
    "Use your strongest skills as soon as HEART OPEN appears.",
  "raid.how.prismatail.3.cue": "Reconnect the light when the shield returns.",
  "raid.how.prismatail.avoid":
    "Fan: leave the wedge matching the crest’s color and dot count. Glare: hold Look away until the flash ends.",
  "raid.how.emberwing.goal":
    "Light all three braziers at the same time to bring Lumiwick down.",
  "raid.how.emberwing.1": "Stand on a brazier",
  "raid.how.emberwing.1.action":
    "Stay inside a brazier’s circle for 2 seconds.",
  "raid.how.emberwing.1.cue": "Move to the next brazier when this one lights.",
  "raid.how.emberwing.2": "Keep all three burning",
  "raid.how.emberwing.2.action.solo":
    "Move quickly between braziers before the first fire goes out.",
  "raid.how.emberwing.2.action.team":
    "Split up so all three braziers are burning at the same time.",
  "raid.how.emberwing.2.cue": "All three lit → Lumiwick drops.",
  "raid.how.emberwing.3": "Attack the exposed heart",
  "raid.how.emberwing.3.action":
    "Use your strongest skills while Lumiwick is on the ground.",
  "raid.how.emberwing.3.cue": "When it takes off, light the braziers again.",
  "raid.how.emberwing.avoid.solo":
    "Dodge sideways out of dives. Jump over flame rings and avoid burning ground.",
  "raid.how.emberwing.avoid.team":
    "Dodge sideways out of dives. Jump flame rings and keep marked explosions away from allies.",
  "raid.how.storm-twins.goal":
    "Lower both health bars together, then defeat both before either revives.",
  "raid.how.storm-twins.1": "Balance both health bars",
  "raid.how.storm-twins.1.action":
    "Switch targets often. Tap Fizz or Crackle to choose who you attack.",
  "raid.how.storm-twins.1.cue":
    "Avoid leaving one healthy while the other is nearly defeated.",
  "raid.how.storm-twins.2": "Pair + with −",
  "raid.how.storm-twins.2.action.solo":
    "When you get a sign, walk onto the floor pad with the opposite sign.",
  "raid.how.storm-twins.2.action.team":
    "When signs appear, meet a teammate with the opposite sign before the timer ends.",
  "raid.how.storm-twins.2.cue": "Opposite signs cancel. Same signs do not.",
  "raid.how.storm-twins.3": "Finish the survivor quickly",
  "raid.how.storm-twins.3.action":
    "When one falls, switch to the other and finish before the revive timer ends.",
  "raid.how.storm-twins.3.cue":
    "If the timer runs out, the fallen twin returns.",
  "raid.how.storm-twins.avoid":
    "Keep clear of the lightning link. Move out of marked blast circles.",

  // Words drawn on the guide's pictures (raid-guide-art.ts): short capitals.
  "raid.art.opening": "OPENING: ATTACK NOW",
  "raid.art.pillar": "PILLAR",
  "raid.art.core": "CORE OPEN",
  "raid.art.reviving": "REVIVING",
  "raid.art.stranded": "STRANDED",
  "raid.art.twoPerIsland": "TWO PER ISLAND",
  "raid.art.popIt": "POP IT: 3 HITS",
  "raid.art.twoHits": "TWO HITS",
  "raid.art.shadowReal": "SHADOW = REAL",
  "raid.art.cleanse": "STAY IN LIGHT TO CLEANSE",
  "raid.art.dreamer": "ONLY YOUR DREAMER SEES",
  "raid.art.inOrder": "ENTER EACH PAD IN ORDER",
  "raid.art.quiet": "FOLLOW THE QUIET ZONE",
  "raid.art.relay": "LIGHT → MIRRORS → HEART",
  "raid.art.nextPost": "NEXT POST",
  "raid.art.turnMirror": "USE TURN MIRROR",
  "raid.art.glare": "TURN AWAY FROM GLARE",
  "raid.art.standInside": "STAND INSIDE · 1.5s",
  "raid.art.allLit": "ALL THREE LIT → GROUNDED",
  "raid.art.spread": "SPREAD BEFORE IT BURSTS",
  "raid.art.twoBars": "TWO SEPARATE HEALTH BARS",
  "raid.art.signs": "OPPOSITE SIGNS CANCEL",
  "raid.art.finish": "FINISH BEFORE IT REVIVES",

  // Team signals and the Dreamer's runes.
  "raid.ping.stack": "Stack on me",
  "raid.ping.revive": "Revive me",
  "raid.ping.bait": "Bait here",
  "raid.ping.bait.tidewyrm": "Island here",
  "raid.ping.bait.storm-twins": "Focus here",
  "raid.ping.bait.emberwing": "Brazier here",
  "raid.ping.bait.prismatail": "Relay here",
  "raid.ping.bait.somnara": "Rune here",
  "raid.ping.bait.gloomshade": "That's the real one",
  "raid.rune.circle": "Circle",
  "raid.rune.star": "Star",
  "raid.rune.moon": "Moon",
  "raid.rune.wave": "Wave",
  "raid.dream.awake": "Awake pad: call it",
  "raid.dream.lucid": "Lucid hint",
  "raid.dream.revealed": "Revealed dream",
  "raid.dream.half": "Your half",
  "raid.dream.yours": "Your dream",
  "raid.dream.hidden": "hidden",
  "raid.dream.backwards": "Read right to left",
  "raid.dream.backwardsList": "Read right to left: {runes}",
  "raid.dream.seconds": "{n} seconds remaining",
  "raid.dream.call": "call",
  "raid.dream.callGroup": "Call a rune to your team",
  "raid.dream.callRune": "Call {rune} ({n})",
  "raid.prism.turn": "Turn mirror",
  "raid.prism.turnTitle": "Attack the nearby mirror to rotate it 45°",
  "raid.prism.away": "Look away",
  "raid.prism.awayTitle": "Hold to aim away from Prismell during Glare",
  "raid.twins.choose": "Choose which twin to aim at",
  "raid.twins.aim": "Aim at {twin}. Tap again for automatic targeting.",
  "raid.twins.target": "Target {twin}",
  "raid.twins.targetSign": "Target {twin} {sign}",
  "raid.twins.defeated": "DEFEATED",
  "raid.twins.down": "DOWN",
  "raid.twins.revives": "REVIVES IN {n}s",
  "raid.twins.exposed": "CORE EXPOSED",
  "raid.twins.health": "{twin} health",
  "raid.twins.stagger": "{twin} stagger",

  // The boss HUD.
  "raid.hud.gilded": "✦ GILDED {boss}",
  "raid.hud.exposed": "{title} · EXPOSED",
  "raid.hud.furious": "{title} · FURIOUS",
  "raid.hud.phase": "Phase {n}/3",
  "raid.hud.phaseLabel": "Phase {n} of 3",
  "raid.hud.health": "Boss health",
  "raid.hud.healthText":
    "{n}% health. Rite choices open at 67% and 33% health.",
  "raid.hud.elapsed": "Raid elapsed time",
  "raid.hud.stagger": "STAGGER",
  "raid.hud.staggerOpen": "STAGGER · CORE EXPOSED",
  "raid.hud.paperTorn": "PAPER TORN · HEART OPEN",
  "raid.hud.airborne": "AIRBORNE · {n}/3 BRAZIERS",
  "raid.hud.grounded": "GROUNDED · HEART EXPOSED",
  "raid.hud.heartExposed": "HEART EXPOSED",
  "raid.hud.relay": "LIGHT RELAY · SHIELDED",
  "raid.team.label": "Your team",
  "raid.team.down": "{name}: down, {n}% revived",
  "raid.team.health": "{name}: {n}% health",

  // Callouts over the fight (raid-presentation.ts), the most urgent first.
  "raid.cue.you": "you",
  "raid.cue.ally": "an ally",
  "raid.cue.allyName": "An ally",
  "raid.cue.coreExposed": "Core exposed — unleash your ultimates!",
  "raid.cue.furious": "{boss} grows furious — faster, harder attacks!",
  "raid.cue.fury": "{boss}'s fury builds ({n}/4)!",
  "raid.cue.twinRevives": "{twin} revives in {n}s — finish the other twin!",
  "raid.cue.polarityPad": "Polarity — enter your opposite-sign floor pad!",
  "raid.cue.polarity": "Polarity — stand next to an opposite sign!",
  "raid.cue.linkBeam":
    "Link Beam — jump across the bright ribbon; watch the copper bends!",
  "raid.cue.chain": "Chain Lightning — spread out, {distance} apart!",
  "raid.cue.twinRush": "Twin Rush — leave both crossing lanes!",
  "raid.cue.thunderclap":
    "Thunderclap — jump the marked circle or step outside!",
  "raid.cue.staticField": "Static Field — leave the circle or jump across it!",
  "raid.cue.twinStaggered": "{twin} staggered — strike its exposed core!",
  "raid.cue.twinsFinish":
    "Keep both low, then finish together. Tap Fizz or Crackle to aim.",
  "raid.cue.twinsBalance":
    "Balance both health bars. Rites open at 67% and 33% combined health.",
  "raid.cue.wingsBroken": "Wings broken — the heart stays exposed!",
  "raid.cue.grounded":
    "Grounded — unleash your ultimates! Fire patches have shrunk.",
  "raid.cue.heatMark": "Heat Marks — spread out from every marked ally!",
  "raid.cue.diveLocked":
    "Dive locked — sidestep the lane and avoid its burning trail!",
  "raid.cue.hotGust": "Hot Gust — leave the cone or dash into the wind!",
  "raid.cue.flameRing": "Flame Ring — jump as the expanding edge reaches you!",
  "raid.cue.emberRain": "Ember Rain — step between the marked circles!",
  "raid.cue.fireSpreading":
    "Fire spreading — keep away from the growing patches!",
  "raid.cue.updraft": "Updraft — braziers ready in {n}s. Get into position!",
  "raid.cue.airborne": "Airborne · {lit}/3 braziers lit · stand in the rings",
  "raid.cue.airborneGroundings":
    "Airborne · {lit}/3 braziers lit · stand in the rings · {n}/{max} groundings",
  "raid.cue.emberwing":
    "Sidestep dives, jump flame rings, and keep out of burning ground.",
  "raid.cue.heartExposed": "Heart exposed — unleash your ultimates!",
  "raid.cue.dazzled": "Dazzled — keep moving until your vision clears.",
  "raid.cue.glare": "Glare — aim away from the boss or hold Look away!",
  "raid.cue.fan": "Fan {n} fires — leave the matching color and pip count!",
  "raid.cue.halo": "Halo closing — move through the teal gap!",
  "raid.cue.refraction": "Refraction — leave both marked lanes!",
  "raid.cue.lance": "Lance locked — sidestep the thin lane!",
  "raid.cue.mirrors":
    "Mirrors flashing — they will turn; get ready to re-aim them!",
  "raid.cue.splitLight": "Split Light · {n}/2 paths · pair within {s}s!",
  "raid.cue.holdLight": "Hold the light path: {n}/2s",
  "raid.cue.splitLightAll":
    "Split Light — connect both paths within 3 seconds!",
  "raid.cue.relay":
    "Relay skylight → raider → mirrors → heart. Hit mirrors to turn them.",
  "raid.cue.chargeLocked": "Charge locked — clear the lane!",
  "raid.cue.chargeYouTeach":
    "You are targeted — lead the charge into a pillar!",
  "raid.cue.chargeYou": "You are targeted — bait the charge!",
  "raid.cue.chargeTeach": "{name} is targeted — lead the charge into a pillar!",
  "raid.cue.charge": "{name} is targeted — bait the charge!",
  "raid.cue.avalancheYou":
    "Avalanche on you — leave the lane, then stay off it!",
  "raid.cue.avalanche": "Avalanche — clear the lane; it splits into magma!",
  "raid.cue.fissure": "The lane erupts — stay off the magma line!",
  "raid.cue.secondRing": "Second ring — jump again or leave it!",
  "raid.cue.twinSlam": "Twin Slam — jump ring 1, then ring 2!",
  "raid.cue.secondSlam": "Second slam — jump again or leave the circle!",
  "raid.cue.slamTeach": "Ground slam — jump as the ring fills!",
  "raid.cue.slam": "Slam — jump!",
  "raid.cue.debrisTeach": "Falling debris — move out of the marked circles!",
  "raid.cue.debris": "Debris — keep moving!",
  "raid.cue.volleyTeach":
    "Rock volley — leave the cone or hide behind a pillar!",
  "raid.cue.volley": "Volley — get out of the cone!",
  "raid.cue.eruptionYou":
    "Eruptions are chasing you — keep running, away from your team!",
  "raid.cue.eruption": "Eruptions chase {name} — give them room!",
  "raid.cue.meteorLocked": "Meteor locked — step out of the circle!",
  "raid.cue.meteorWait": "Meteor on you — wait for it to lock, then step out!",
  "raid.cue.meteorYou": "Meteor on you — gather your team! ({n} sharing)",
  "raid.cue.meteor":
    "Meteor on {name} — stack on them to share it! ({n} sharing)",
  "raid.cue.ping": "{name}: {signal}!",
  "raid.cue.revive": "Revive {name} — stand inside their green ring.",
  "raid.cue.stranded": "Stranded — hit it while it's on dry land!",
  "raid.cue.found": "Found it — strike the glowing core!",
  "raid.cue.armorBroken": "Armor broken — strike the glowing core!",
  "raid.cue.bubbleTeam":
    "Trapped in a bubble — mash attack while your team pops it!",
  "raid.cue.bubbleSolo": "Trapped in a bubble — mash attack to break out!",
  "raid.cue.trapped": "{name} is trapped — pop the bubble: three hits!",
  "raid.cue.highTideTeam": "High Tide — stay on an island, two per island!",
  "raid.cue.highTide": "High Tide — stay on an island!",
  "raid.cue.undertowNow": "Undertow — dash outward, away from the whirlpool!",
  "raid.cue.breakerNow": "Breaker Wall — stay in a calm lane or on an island!",
  "raid.cue.highWaveNow": "High wave — be on an island!",
  "raid.cue.lowWaveNow": "Low wave — jump it!",
  "raid.cue.breaker":
    "Breaker Wall — get into a calm lane (or onto an island): it can't be jumped!",
  "raid.cue.geyserYou": "Geysers under you — step sideways off the line!",
  "raid.cue.geyser": "Geysers rise under {name} — step off the line!",
  "raid.cue.diveLockedYou": "It's locked — step off now!",
  "raid.cue.splash": "Splash coming — clear the ring!",
  "raid.cue.rippleTeach":
    "The ripple follows you — walk it onto an island, then step off!",
  "raid.cue.rippleYou": "Ripple on you — lead it onto an island!",
  "raid.cue.ripple":
    "The ripple follows {name} — give them room near an island.",
  "raid.cue.highWave": "A high wave is coming — get on an island!",
  "raid.cue.lowWave": "A low wave is coming — get ready to jump!",
  "raid.cue.bubblesTeach": "Bubbles — weave through or pop them with attacks!",
  "raid.cue.bubbles": "Bubbles — weave through!",
  "raid.cue.rising": "The water's rising — get on an island!",
  "raid.cue.whirlpool": "A whirlpool forms — move away from the centre!",
  "raid.cue.prisonYou": "A bubble is closing on you!",
  "raid.cue.prison": "A bubble is closing on {name}!",
  "raid.cue.haunted": "Haunted — get into lantern light to cleanse it!",
  "raid.cue.nightfall":
    "Nightfall — get into a pool of moonlight or lantern light!",
  "raid.cue.pounceYou":
    "It pounces at you — step out of the circle (the last leap is the real one)!",
  "raid.cue.pounce": "Shade Pounce at {name} — keep out of the circles!",
  "raid.cue.handsFlip":
    "Grasping Hands — the tiles will flip! Watch for the flicker.",
  "raid.cue.hands": "Grasping Hands — stand on a tile without hands!",
  "raid.cue.pulseTeach":
    "Nightmare Pulse — jump as the ring fills (every copy shows one)!",
  "raid.cue.pulse": "Nightmare Pulse — jump!",
  "raid.cue.lungeYou": "Shadow Lunge on you — sidestep the lane!",
  "raid.cue.lunge": "Shadow Lunge at {name} — keep out of the lane!",
  "raid.cue.cursedTeam":
    "Cursed — move away from your team and find lantern light!",
  "raid.cue.cursed": "Cursed — keep moving and find lantern light!",
  "raid.cue.snuff": "A lantern is going out!",
  "raid.cue.curseYou": "A curse is coming for you — find lantern light!",
  "raid.cue.curse": "A curse is coming for {name} — spread out!",
  "raid.cue.split":
    "It's splitting — watch which one casts a shadow in the light!",
  "raid.cue.marked": "The real one is marked — hit it six times in a row!",
  "raid.cue.findReal":
    "Find the real one: only it casts a shadow in lantern light. Copies curse you.",
  "raid.cue.lanternOut": "A lantern is out — hit it twice to relight it.",
  "raid.cue.asleep":
    "Asleep — a teammate can tap you awake without hurting you!",
  "raid.cue.snore": "Thunder Snore — follow the moving teal Quiet Zone!",
  "raid.cue.tideSeer":
    "Only you see it: the {rune} pad stays awake. Call it (1–4), then go!",
  "raid.cue.tideCalled":
    "{rune} called — get onto that pad before the Dream Tide!",
  "raid.cue.tideListen": "Dream Tide — listen for {name}'s call!",
  "raid.cue.seer": "the Seer",
  "raid.cue.stars": "Falling Stars — stand between the constellation points!",
  "raid.cue.twinDream":
    "Twin Dream: you see half the runes (? are your partner's). Call yours in turn ({step}/{length}).",
  "raid.cue.dreamer":
    "You are the Dreamer. Call 1–4, then step the pads ({step}/{length}).",
  "raid.cue.dreamerBackwards":
    "You are the Dreamer — read RIGHT TO LEFT. Call 1–4, then step the pads ({step}/{length}).",
  "raid.cue.dreamerFaded":
    "You are the Dreamer — it has faded: remember it. Call 1–4, then step the pads ({step}/{length}).",
  "raid.cue.dreamerBackwardsFaded":
    "You are the Dreamer — read RIGHT TO LEFT — it has faded: remember it. Call 1–4, then step the pads ({step}/{length}).",
  "raid.cue.revealed":
    "Dream revealed. Call 1–4, then step the pads ({step}/{length}).",
  "raid.cue.revealedBackwards":
    "Dream revealed — read RIGHT TO LEFT. Call 1–4, then step the pads ({step}/{length}).",
  "raid.cue.revealedFaded":
    "Dream revealed — it has faded: remember it. Call 1–4, then step the pads ({step}/{length}).",
  "raid.cue.revealedBackwardsFaded":
    "Dream revealed — read RIGHT TO LEFT — it has faded: remember it. Call 1–4, then step the pads ({step}/{length}).",
  "raid.cue.runeCalled":
    "{rune} called — enter that rune pad ({step}/{length})!",
  "raid.cue.listen":
    "Listen to the Dreamer's rune calls, then enter the pads in order.",
  "raid.cue.solved": "Dream solved — strike Snoozaku's shining heart!",
  "raid.cue.lullaby":
    "Lullaby Rings — jump! Three Drowsy stacks put you to sleep.",
  "raid.cue.trunk": "Trunk Slam — leave the marked lane!",
  "raid.cue.dreamBubbles": "Pop the Dream Bubbles or outrun them.",
  "raid.cue.eclipse":
    "Eclipse — leave the sunfall! The light opens at the gold window.",
  "raid.cue.umbralAlone":
    "Umbral Prism on you — stand in the skylight's light to cleanse it!",
  "raid.cue.umbralYou":
    "Umbral Prism on you — stand a step past a teammate in the light!",
  "raid.cue.umbral":
    "Umbral Prism on {name} — hand them the light from a step away!",
  "raid.cue.galeHold":
    "Snuffing Gale — hold the flame! Stay in the ring: it shelters you.",
  "raid.cue.galeSomeone":
    "Snuffing Gale — someone hold that flame! Or leave the lane.",
  "raid.cue.gale": "Snuffing Gale — leave the lane!",
  "raid.cue.wickSnap": "The wick is snapping — step out of the Backdraft!",
  "raid.cue.wicksBoth": "Bound Wicks — both rings at once! {n}s",
  "raid.cue.wicksAll": "Bound Wicks — all three rings at once! {n}s",
  "raid.cue.overload": "Overload — get out of {twin}'s ring!",
  "raid.cue.theTwin": "the twin",
  "raid.cue.shortHold":
    "Short Circuit — hold on the beam! {on}/{all} sharing · {n}s",
  "raid.cue.short":
    "Short Circuit — stand on the thick beam together! {on}/{all} on it · {n}s",
  "raid.cue.mirrorDone":
    "Mirror Charge — your twin is discharged. Keep clear · {n}s",
  "raid.cue.mirror":
    "Mirror Charge — you are {sign}: hit {twin} ({twinSign}) {hits}/{need} · {n}s",
  "raid.cue.mirrorFlip":
    "Mirror Charge — you are {sign}: hit {twin} ({twinSign}) {hits}/{need} · {n}s · flips in {flip}s",

  // The rites.
  "raid.rites.choose": "Choose {n} rites",
  "raid.rites.label": "Choose {n} rites, {picked} of {n} chosen",
  "raid.rites.kicker": "{kicker} · Chapter {n}",
  "raid.rites.timer": "Time left to choose",
  "raid.rites.second": "second",
  "raid.rites.seconds": "seconds",
  "raid.rites.locked": "Rites locked in · waiting for the team",
  "raid.rites.team": "Team rites",
  "raid.rites.choosing": "Choosing rites",
  "raid.rites.stillChoosing": "Choosing…",
  "raid.rites.chosen": "Chosen.",
  "raid.rites.details": "Rite details",
  "raid.rites.close": "Close details",
  "raid.rites.full": "Full rite effects",
  "raid.rites.growth": "By chapter: {growth}",
  "raid.buff.shelter.unit": "damage · 3s",
  "raid.buff.shelter.trigger": "Dash → ward nearby allies",
  "raid.buff.sharing.unit": "ult charge / ally",
  "raid.buff.sharing.trigger": "Pick up energy → share charge",
  "raid.buff.core.unit": "damage · 1×/s",
  "raid.buff.core.trigger": "Hit an exposed core",
  "raid.buff.rescue.unit": "revived HP",
  "raid.buff.rescue.trigger": "Revive an ally",
  "raid.buff.rescue.second": "revive speed",
  "raid.buff.courage.unit": "damage",
  "raid.buff.courage.trigger": "While below 50% HP",
  "raid.buff.mending.unit": "ally HP healed",
  "raid.buff.mending.trigger": "Use ultimate → heal nearby allies",
  "raid.buff.grounded.value": "NO",
  "raid.buff.grounded.unit": "chain jumps",
  "raid.buff.grounded.trigger": "Wrong polarity: normal damage",
  "raid.buff.fireproof.unit": "brazier speed",
  "raid.buff.fireproof.trigger": "Resist fire · light braziers faster",
  "raid.buff.fireproof.second": "ground dmg",
  "raid.buff.polished.unit": "relay range (px)",
  "raid.buff.polished.trigger": "Carry sunlight without burning",
  "raid.buff.lucid.value": "1st",
  "raid.buff.lucid.unit": "rune revealed",
  "raid.buff.lucid.trigger": "Dream Bubbles: no Drowsy",
  "raid.buff.footing.unit": "water speed",
  "raid.buff.footing.trigger": "Bubbles cannot root you",
  "raid.buff.lamplighter.unit": "HP / second",
  "raid.buff.lamplighter.trigger": "1 hit relights · heal in lantern light",
  "raid.effect.transform": "New move",
  "raid.effect.status": "New effect",
  "raid.effect.damage": "Damage",
  "raid.effect.cooldown": "Cooldown",
  "raid.effect.area": "Area",
  "raid.effect.reach": "Reach & speed",
  "raid.effect.duration": "Lasts longer",
  "raid.effect.count": "More shots",
  "raid.effect.cast": "Faster cast",
  "raid.effect.heal": "Healing",
  "raid.effect.knockback": "Knockback",
  "raid.effect.combo": "Combo bonus",

  // Between fights, downed, and the results.
  "raid.paused.title": "A teammate disconnected",
  "raid.paused.text": "The raid is paused while they reconnect.",
  "raid.result.won": "{boss} defeated!",
  "raid.result.lost.storm-twins": "The storm gathers again",
  "raid.result.lost.emberwing": "The sky still burns",
  "raid.result.lost.prismatail": "The heart stays shielded",
  "raid.result.lost.tidewyrm": "The tide keeps rising",
  "raid.result.lost.somnara": "The dream drifts on",
  "raid.result.lost.gloomshade": "The night goes on",
  "raid.result.lost.grumblecrag": "The mountain still stands",
  "raid.result.soloAgain": "Same champion and challenge · choose fresh rites",
  "raid.result.teamAgain": "{n}/{all} ready · everyone confirms to run again",
  "raid.result.exit": "Return to menu",
  "raid.result.change": "Change setup",
  "raid.result.changeLabel": "Change champion or challenge",
  "raid.result.waiting": "Waiting…",
  "raid.result.waitingLabel": "Waiting for the team",
  "raid.result.again": "Run again",
  "raid.result.saved": "✓ Rewards saved to your account.",
  "raid.result.unsaved":
    "This clear could not be saved. Your reward progress has not been updated.",
  "raid.result.saving": "Saving your rewards…",
  "raid.result.savedStats.grumblecrag":
    "✓ Progress saved: your pillars and revives count towards titles.",
  "raid.result.savedStats.tidewyrm":
    "✓ Progress saved: your strands and revives count towards titles.",
  "raid.result.savedStats.gloomshade":
    "✓ Progress saved: your relights and revives count towards titles.",
  "raid.result.savedStats.storm-twins":
    "✓ Progress saved: your polarity pairs and revives count towards titles.",
  "raid.result.savedStats.emberwing":
    "✓ Progress saved: your braziers lit and revives count towards titles.",
  "raid.result.savedStats.prismatail":
    "✓ Progress saved: your light relays and revives count towards titles.",
  "raid.result.savedStats.somnara":
    "✓ Progress saved: your correct runes and revives count towards titles.",
  "raid.result.clearTime": "Clear time",
  "raid.result.survived": "Time survived",
  "raid.result.revives": "Revives",
  "raid.result.downs": "Downs",
  "raid.result.details": "Raid details",
  "raid.result.disconnected":
    "A teammate is disconnected. Return to the lobby to refill the party.",
  "raid.tip.storm-twins":
    "Lower both health bars before finishing either twin. Pair opposite Polarity signs, then finish both during the countdown.",
  "raid.tip.emberwing":
    "Light all three braziers together to ground Lumiwick. Solo flames last longer. Spread out for Heat Marks and save ultimates for the open heart.",
  "raid.tip.prismatail":
    "Stand inside the skylight ring, connect to the mirror posts, and hit a mirror to turn its arrow. Save ultimates for the open heart.",
  "raid.tip.somnara":
    "Call the runes, then enter their pads in order. Jump the rings and pop Dream Bubbles before three Drowsy stacks put you to sleep.",
  "raid.tip.gloomshade.later":
    "Look for the one with a shadow in lantern light, then hit it six times in a row to expose its core.",
  "raid.tip.gloomshade":
    "Relight dark lanterns with two hits: their light cleanses curses and shows which Inkpurr is real.",
  "raid.tip.tidewyrm.later":
    "Save ultimates for when it's stranded. Get onto an island as soon as the water's edge glows.",
  "raid.tip.tidewyrm":
    "When the ripple follows you, walk onto an island and step off just before it locks.",
  "raid.tip.grumblecrag.later":
    "Save ultimates for the exposed core. Leave the slam circle if your jump is cooling down.",
  "raid.tip.grumblecrag":
    "Try lining up a pillar between you and the boss, then dodge when the charge locks.",
  "raid.tip.attack": "{attack}: {tip}",
  "raid.down.self": "Self-revive",
  "raid.down.reviving": "Reviving",
  "raid.down.downed": "Downed",
  "raid.down.auto": "Reviving automatically",
  "raid.down.crawl": "Crawl toward an ally to revive",
  "raid.down.wait": "Waiting for raid result",
  "raid.down.hitBy": "Hit by {attack}",
  "raid.down.ring": "Outside the closing ring",
  "raid.down.ringTip": "Stay inside the shrinking ring.",
  "raid.down.progress": "Revive progress",

  // The scoreboard after a raid.
  "raid.role.damage": "Heavy Hitter",
  "raid.role.revives": "Medic",
  "raid.role.grumblecrag": "Bait Master",
  "raid.role.tidewyrm": "Strand Master",
  "raid.role.gloomshade": "Lantern Keeper",
  "raid.role.storm-twins": "Perfect Pair",
  "raid.role.emberwing": "Torchbearer",
  "raid.role.prismatail": "Lightkeeper",
  "raid.role.somnara": "Dream Guide",
  "raid.feature.grumblecrag": "Pillars",
  "raid.feature.tidewyrm": "Strands",
  "raid.feature.gloomshade": "Relights",
  "raid.feature.storm-twins": "Pairs",
  "raid.feature.emberwing": "Braziers",
  "raid.feature.prismatail": "Relays",
  "raid.feature.somnara": "Runes",
  "raid.feature.title.grumblecrag": "Pillars broken",
  "raid.feature.title.tidewyrm": "Strands",
  "raid.feature.title.gloomshade": "Lanterns relit",
  "raid.feature.title.storm-twins": "Polarity pairs",
  "raid.feature.title.emberwing": "Braziers lit",
  "raid.feature.title.prismatail": "Light relays",
  "raid.feature.title.somnara": "Correct runes",
  "raid.feature.note.grumblecrag":
    "Revives credit everyone who helped. Pillars credit the raider who baited the charge.",
  "raid.feature.note.tidewyrm":
    "Revives credit everyone who helped. Strands credit the raider who baited the dive.",
  "raid.feature.note.gloomshade":
    "Revives credit everyone who helped. Relights credit the raider who lit the lantern.",
  "raid.feature.note.storm-twins":
    "Revives credit everyone who helped. Pairs credit every raider who cancels an opposite sign (including the solo pad).",
  "raid.feature.note.emberwing":
    "Revives credit everyone who helped. Braziers credit the raider who finishes lighting them.",
  "raid.feature.note.prismatail":
    "Revives credit everyone who helped. Relays credit every raider in a completed light path.",
  "raid.feature.note.somnara":
    "Revives credit everyone who helped. Runes credit the raider whose fighter or clone entered the correct pad.",
  "raid.score.left": "Left",
  "raid.score.standIn": "AI stand-in",
  "raid.score.best": "(team best)",
  "raid.score.share": "{n}% of the team's damage",
  "raid.score.you": "You",
  "raid.score.team": "{n} raiders · {damage} damage",
  "raid.score.solo": "Solo · {damage} damage",
  "raid.score.title": "Team contributions",
  "raid.score.raider": "Raider",
  "raid.score.damage": "Damage",
  "raid.score.damageTitle": "Damage dealt",
  "raid.score.revives": "Revives",
};
