/**
 * Chapter 1's words (docs/story/03-chapter-1.md on claude/story-design):
 * its comic, its Keeper's phase and the lines its fights send
 * (packages/shared/src/story/lines/c1.ts). A chapter's words are one file
 * a language, c<n>-<language>.ts, joined in that language's own file
 * (en.ts, vi.ts…). A bubble or caption is at most 80 characters (en.ts).
 */
export const storyC1 = {
  "story.ch1.kicker": "Chapter 1",

  // The opening, before stage 1.
  "story.ch1.title": "A Mountain Doesn't Ask",
  // The stages' names, at the end of a briefing's first line (stage-label.ts).
  "story.name.c1-t1": "Hi.",
  "story.name.c1-t2": "Don't Wake the Mountain",
  "story.name.c1-t3": "Echoes in the Columns",
  "story.name.c1-t4": "Old Hands",
  "story.name.c1-t5": "Rockfall Run",
  "story.name.c1-t7": "Knock",
  "story.name.c1-t8": "A Mountain Doesn't Ask",
  "story.name.c1-s2": "The Undefeated Rump",
  "story.ch1.opening.place": "Stonewool Vale.",
  "story.ch1.opening.came":
    "You came for the Coliseum, the Vale's biggest arena. You even packed snacks.",
  "story.ch1.opening.blocked":
    "But a rock is blocking the road. And the rock is snoring.",
  "story.ch1.opening.newOnes":
    "You're new. New ones get a tussle. It's manners.",
  "story.ch1.opening.premise":
    "Everybody's got a note in them. You can't hear it from outside.",
  "story.ch1.opening.premiseBump":
    "So we tussle. Bump into me, and I'll hear yours. Nobody gets hurt.",
  "story.ch1.opening.bringIt": "Bring it.",
  "story.ch1.opening.rockOkay": "…Is the rock okay?",
  "story.ch1.opening.itsFine":
    "That's Terradon. It's fine. It's been fine for two hundred years.",

  // Plan A, before stage 2.
  "story.ch1.planA.title": "Plan A",
  "story.ch1.planA.thatsYours": "There it is! That's your note. I like it.",
  "story.ch1.planA.feelThat":
    "Good tussle! Now hold still a second. Feel that, under your feet?",
  "story.ch1.planA.theHum":
    "That's the Hum, the song under everything. The whole world keeps time to it.",
  "story.ch1.planA.ourNote":
    "Seven lands, seven notes, seven Keepers. Ours is the first note: DO.",
  "story.ch1.planA.itNaps": "Yep, that's the rock from before. It naps a lot.",
  "story.ch1.planA.theKeeper":
    "Cragmuff is DO's Keeper. One headbutt a morning tunes the mountain and wakes us.",
  "story.ch1.planA.thisWeek":
    "But this week, no headbutt. The whole village overslept. Then rocks fell.",
  "story.ch1.planA.wonky":
    "The Hum is out of tune, and Cragmuff has locked itself in the Coliseum.",
  "story.ch1.planA.bulldoze":
    "It rams anyone who gets close. So here's Plan\u00a0A: I bulldoze right through.",
  "story.ch1.planA.everyPlan": "…That's every plan you've ever had…",
  "story.ch1.planA.goal":
    "We need Cragmuff to bonk that pillar again. You coming with me?",
  "story.ch1.planA.imIn": "I'm in. Let's go!",
  "story.ch1.planA.isThereB": "Sure. …Is there a Plan\u00a0B?",
  "story.ch1.shh.softly":
    "Softly, please. I'm the mayor. Loud noises bring the rocks down.",
  "story.ch1.shh.underground":
    "Then Plan\u00a0A goes underground. I dig, you follow, and no ultimates. Too loud.",
  "story.ch1.shh.isThatMe": "…Wait, is that me? I look great.",
  "story.ch1.shh.anEcho":
    "Oh, that's an Echo. A big tussle leaves one behind, like a shout in a canyon.",
  "story.ch1.shh.onlyACopy":
    "It's only a copy. Looks like me, fights like me, isn't me.",
  "story.ch1.shh.gotLoose":
    "The Hum's off, so they got loose. Win one tussle and they settle down.",

  // Why stage 2's fight happens, on its card: for who skips the comics.
  "story.why.c1-t2":
    "Echoes are purple copies of us. Quiet, or the roof falls!",

  // After stage 2.
  "story.ch1.planB.title": "Plan B",
  "story.ch1.planB.fell":
    "Plan\u00a0A was going great. Then the tunnel fell on my head.",
  "story.ch1.planB.quietWay": "…And that was the quiet way?",
  "story.ch1.planB.over":
    "Plan\u00a0B: we climb the old columns and hop the wall.",

  // Before stage 3.
  "story.ch1.sprout.title": "The Sprout",
  "story.ch1.sprout.hello":
    "Hi! I'm Pangrove. I dug twelve holes, and now there's an Echo in every one.",
  "story.ch1.sprout.helpMe": "Help me clear them out and I'll come with you!",
  "story.ch1.sprout.dontMind":
    "Oh, don't mind my sprout. It's been pointing the same way all week.",
  "story.ch1.sprout.probably": "Probably nothing.",

  // After stage 3.
  "story.ch1.planC.title": "Four Seconds",
  "story.ch1.planC.see": "See? The Coliseum, right there! Plan\u00a0B works!",
  "story.ch1.planC.fourSeconds":
    "Climbing up took all morning. Coming down took four seconds.",
  "story.ch1.planC.planC": "…Okay. Plan\u00a0C.",
  "story.ch1.planC.scout": "I'll scout ahead. Meet me at the camp!",
  "story.ch1.planC.fillHoles":
    "I'll fill in my holes first. See you in the canyon!",

  // Before stage 4.
  "story.ch1.acorn.title": "One Note",
  "story.ch1.acorn.oneNote":
    "Little Acorn hums one note all day long. Nobody in the village knows which one.",
  "story.ch1.acorn.dryWell":
    "It hums down the dry well. The well has never hummed back.",
  "story.ch1.acorn.card":
    "The children made Cragmuff a get-well card. We all miss that awful headbutt.",
  "story.ch1.acorn.deliver": "But nobody is brave enough to deliver it.",
  "story.ch1.acorn.takeIt": "I'll take it.",
  "story.ch1.acorn.bite": "…Does it bite?",
  "story.ch1.acorn.headbutts": "Oh no, no. It only headbutts.",
  "story.ch1.acorn.forThem":
    "Take it for them, please. Right into Cragmuff's hooves.",
  "story.ch1.rule.stop":
    "Stop! That canyon eats show-offs. Nobody goes in alone.",
  "story.ch1.rule.show":
    "Find a partner and show me you can fight as a pair. Then you can pass.",
  "story.ch1.rule.imHere":
    "I'm here. I set off yesterday. …Did I miss anything?",

  // After stage 4.
  "story.ch1.coach.title": "About Echoes",
  "story.ch1.coach.notMonsters": "Echoes? They aren't monsters.",
  "story.ch1.coach.spire":
    "Every tussle rings the Spire, that tower over there. Some never stop ringing.",
  "story.ch1.coach.stillGoing":
    "That's an Echo: a great match somebody had once, still ringing.",

  // The side stage's page before, and after.
  "story.ch1.rump.title": "The Other Me",
  "story.ch1.rump.champion":
    "This camp's champion has never lost. It's an Echo of your friend there.",
  "story.ch1.rump.charm": "That thing has my rump and none of my charm.",
  "story.ch1.rump.beatMe": "Go on. Beat me up. …The other me.",
  "story.ch1.rumpWon.title": "New Champion",
  "story.ch1.rump.newChampion": "New camp champion! Any words for the old one?",
  "story.ch1.rump.nearlyWon": "It fought like me. So it nearly won.",

  // Before stage 5.
  "story.ch1.canyon.title": "Plan C",
  "story.ch1.canyon.planC":
    "Plan\u00a0C: straight through the canyon to the gate. Then I bulldoze it.",
  "story.ch1.canyon.longerWalk": "…So it's Plan\u00a0A with a longer walk…",
  "story.ch1.canyon.youAndI":
    "There are Echoes halfway. You and I will handle them. Watch for falling rocks!",

  // After stage 5.
  "story.ch1.askWhy.title": "Ask Why",
  "story.ch1.askWhy.hereIGo": "Here I go!",
  "story.ch1.askWhy.gateWins": "…Ow. The gate wins.",
  "story.ch1.askWhy.threePlans":
    "That's three plans! How do we get in to see Cragmuff?",
  "story.ch1.askWhy.ask":
    "Little one, you keep asking how to get in. Ask why it won't come out.",
  "story.ch1.askWhy.stubborn": "…Because it's stubborn?",
  "story.ch1.askWhy.holding": "Because it's holding something up.",
  "story.ch1.askWhy.onceBefore":
    "The Hum slipped once before, a hundred years ago. Then it sorted itself out.",
  "story.ch1.askWhy.planted": "I think somebody planted something… Zzz…",
  "story.ch1.askWhy.plantedWhat": "Planted WHAT?",

  // Before stage 7.
  "story.ch1.knock.title": "The Old Knock",
  "story.ch1.knock.halt":
    "Halt! Nobody goes in. Nobody has come out, either. I'm getting worried.",
  "story.ch1.knock.oldKnock":
    "The gate only opens to the old knock: stay in the ring till the pillar sings.",
  "story.ch1.knock.turns":
    "Those two Echoes want in as well. And they don't take turns.",
  "story.ch1.knockWon.title": "Still Warm",
  "story.ch1.knock.breakfast":
    "That's the knock! …Tell Cragmuff we kept its breakfast warm.",

  // Before the Keeper.
  "story.ch1.goAway.title": "Go Away",
  "story.ch1.goAway.holding":
    "Cragmuff, horns down, holding the mountain still. Alone.",
  "story.ch1.goAway.goAway": "Hmph. Go away.",
  "story.ch1.goAway.no": "No.",
  "story.ch1.hmph": "…Hmph.",

  // After the Keeper.
  "story.ch1.goodWhile.title": "A Good While",
  "story.ch1.goodWhile.humsWrong":
    "The Hum is out of tune. It shakes the whole mountain.",
  "story.ch1.goodWhile.outOfTune":
    "A mountain can't be out of tune. So I held it still.",
  "story.ch1.goodWhile.keptAway":
    "Rocks fall near me. So I chased you all away.",
  "story.ch1.goodWhile.withYourFace":
    "So you've been holding up a whole mountain. Alone. With your face.",
  "story.ch1.goodWhile.whyNot": "Why didn't you ask for help?",
  "story.ch1.goodWhile.doesntAsk": "A mountain doesn't ask.",
  "story.ch1.goodWhile.meNeither": "…Yeah. Me neither.",
  "story.ch1.goodWhile.thenDont":
    "Then don't ask. We're only sitting down. Right here, on the wobbly bit.",
  "story.ch1.goodWhile.while":
    "Nobody said anything for a while. It was a good while.",
  "story.ch1.goodWhile.horns": "…They drew my horns too small.",
  "story.ch1.goodWhile.bonkedWrong":
    "I thought I'd bonked it wrong. So I hid in here and told nobody.",
  "story.ch1.goodWhile.stillWrong":
    "I let go of the mountain. We all sat down. The Hum is still out of tune.",
  "story.ch1.goodWhile.neverMe":
    "I thought it was my fault. It's not me. It was never me.",
  "story.ch1.goodWhile.tellNoOne": "…Hmph. Tell no one I sat down.",
  "story.ch1.goodWhile.everyone": "Telling everyone.",

  // The last comic.
  "story.ch1.oneNight.title": "For One Day",
  "story.ch1.oneNight.do": "DO~",
  "story.ch1.oneNight.onTime":
    "The whole village is up on time! I just had breakfast in the actual morning!",
  "story.ch1.oneNight.rangTrue": "The whole Vale was in tune again.",
  "story.ch1.oneNight.gateOpen":
    "You came here to tussle. The gate's open. …One match.",
  "story.ch1.oneNight.everybody":
    "It said one match. It was the whole village, all day long.",
  "story.ch1.oneNight.slipped":
    "By bedtime, the Hum slipped again. The mountain shook.",
  "story.ch1.oneNight.order": "By royal order: tusslers keep out.",
  "story.ch1.oneNight.hundredYears":
    "This well has been dry for a hundred years. Why is there sea in it?",
  "story.ch1.oneNight.whosRoyal": "…Who's “royal”?",
  "story.ch1.oneNight.downAgain":
    "That night, Acorn hummed down the well again.",
  "story.ch1.oneNight.hummedBack": "This time, it hummed back.",
  "story.ch1.oneNight.next": "Chapter 2 · Tide's Out · Coming soon",
  "story.ch1.goodbye.notOnlyOurs":
    "Rocks fall here, and there's sea in our well. So it isn't only our note.",
  "story.ch1.goodbye.staying":
    "I'm staying here. Somebody has to sit on the wobbly bit with Cragmuff.",
  "story.ch1.goodbye.popUp": "I'll pop up. I always do.",
  "story.ch1.goodbye.sprout":
    "I'll stay too. My sprout still points the same way. Probably nothing.",
  "story.ch1.goodbye.followWater":
    "Follow the water. I'll catch up. …Don't wait for me.",
  "story.ch1.goodbye.askWhy": "Somebody has to ask why.",
  "story.ch1.goodbye.beachTrip": "So… free beach trip?",
  "story.ch1.noteBack":
    "The Hum still slips. But DO's Keeper is back in tune. One so far. Six to go.",

  // The Keeper's phase in a story raid (raid-hud.ts; story/story-lines.ts).
  "story.keeper.holding": "{title} · HOLDING",
  "story.line.notLooking":
    "It turned its back on you. It's holding the mountain up.",
  "story.line.roomForOne": "Terradon: …Room for one more.",
  "story.line.comingOrWhat": "Wombolder: Into the circle! Help us hold it up!",
  "story.line.meteorShare": "Terradon: Mm. Heavy. Share it with me?",
  "story.line.meteorSquish": "Wombolder: In the circle! Everybody squish!",
  "story.line.scootOver": "Wombolder: Scoot over.",
  "story.line.sitsDown": "Cragmuff sits down.",
  "story.line.terradonBlocks": "Terradon: Mm. Got it.",
  "story.line.wombolderRams": "Wombolder: That pillar's mine!",

  // Its stages without ultimates, on the hushed button (story/story-rules.ts).
  "story.rule.noUltimate.c1":
    "No ultimates here. Shh, don't wake the mountain.",
  // Why each fight happens, on its card and in its briefing (stage-why.ts).
  "story.why.c1-t1": "Wombolder is saying hi. This is how it says hi.",
  "story.why.c1-t3":
    "Clear the Echoes out of Pangrove's holes, then climb a column.",
  "story.why.c1-t4": "Show Coach Cocoa you can fight beside a friend.",
  "story.why.c1-s2": "Take the camp title from Wombolder's own Echo.",
  "story.why.c1-t5": "Run the canyon with Pangrove. Watch for falling rocks.",
  "story.why.c1-t7":
    "Stay in the ring till the pillar sings. That's how you knock.",
  "story.why.c1-t8": "Step into the circle and hold the mountain up together.",
  // What wins the Keeper's stage, over its guide (stage-win.ts).
  "story.win.c1-t8":
    "Lead Cragmuff into pillars to wear it down. When it stops fighting, step into its circle.",
  // The chapter in two lines, in the Notebook's "So far" (world/so-far.ts).
  "story.sofar.c1.one":
    "Cragmuff was holding the mountain up alone. Now it has company.",
  "story.sofar.c1.two":
    "The Hum slipped again, and it isn't Cragmuff's fault. So whose is it?",
};
