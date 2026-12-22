/**
 * Chapter 1's words (docs/story/03-chapter-1.md on claude/story-design):
 * its comic, its Keeper's phase and the lines its fights send
 * (packages/shared/src/story/lines/c1.ts). A chapter's words are one file
 * a language, c<n>-<language>.ts, joined in that language's own file
 * (en.ts, vi.ts…). A bubble or caption is at most 80 characters (en.ts).
 */
export const storyC1 = {
  "story.ch1.kicker": "Chapter 1",
  "story.ch1.title": "A Mountain Doesn't Ask",
  "story.ch1.opening.place": "Stonewool Vale.",
  "story.ch1.opening.came":
    "You came for the Coliseum. The road's shut. By a rock.",
  "story.ch1.opening.newOnes":
    "You're new. New ones get a tussle. It's manners.",
  "story.ch1.opening.premise": "Can't hear your note till we bump. So.",
  "story.ch1.opening.bringIt": "Bring it.",
  "story.ch1.opening.rockOkay": "…Is the rock okay?",
  "story.ch1.opening.itsFine":
    "That's Terradon. It's fine. It's been fine for two hundred years.",

  // Panels 4 to 17, a comic each (comic/chapters/chapter-1-*.ts). "do" is
  // the pillar's note, in the language's own scale; "order" is lettered on
  // a scroll, in capitals.
  "story.ch1.planA.title": "Plan A",
  "story.ch1.planA.feelThat": "Good tussle. Okay. Now hold still. Feel that?",
  "story.ch1.planA.wonky":
    "The Hum's gone wonky. Old Cragmuff shut itself in the Coliseum.",
  "story.ch1.planA.bulldoze":
    "It charges anyone on the road. So. Plan A. I bulldoze.",
  "story.ch1.planA.everyPlan": "…That's every plan you've ever had…",
  "story.ch1.sprout.title": "The Sprout",
  "story.ch1.sprout.dontMind":
    "Don't mind the sprout. It's been doing that all week. Pointing.",
  "story.ch1.sprout.probably": "Probably nothing.",
  "story.ch1.acorn.title": "One Note",
  "story.ch1.acorn.oneNote":
    "Acorn hums one note, all day. Nobody in the village can say which.",
  "story.ch1.coach.title": "About Echoes",
  "story.ch1.coach.notMonsters": "Echoes? Not monsters.",
  "story.ch1.coach.stillGoing": "A good match somebody had once, still going.",
  "story.ch1.askWhy.title": "Ask Why",
  "story.ch1.askWhy.ask":
    "Little one. You keep asking how to get past it. Ask why it hasn't moved.",
  "story.ch1.askWhy.stubborn": "…Because it's stubborn?",
  "story.ch1.askWhy.holding": "Because it's holding something up.",
  "story.ch1.goAway.title": "Go Away",
  "story.ch1.goAway.goAway": "Hmph. Go away.",
  "story.ch1.goAway.no": "No.",
  "story.ch1.hmph": "…Hmph.",
  "story.ch1.goodWhile.title": "A Good While",
  "story.ch1.goodWhile.humsWrong": "The ground hums wrong. It shakes.",
  "story.ch1.goodWhile.outOfTune":
    "A mountain can't be out of tune. So I held it still.",
  "story.ch1.goodWhile.withYourFace":
    "So you've been holding up a whole mountain. Alone. With your face.",
  "story.ch1.goodWhile.while":
    "Nobody said anything for a while. It was a good while.",
  "story.ch1.goodWhile.neverMe": "It's not me. It was never me.",
  "story.ch1.goodWhile.tellNoOne": "…Hmph. Tell no one I sat down.",
  "story.ch1.goodWhile.everyone": "Telling everyone.",
  "story.ch1.oneNight.title": "For One Night",
  "story.ch1.oneNight.do": "DO~",
  "story.ch1.oneNight.rangTrue": "The Vale rang true. For one night.",
  "story.ch1.oneNight.order": "By royal order: tusslers keep out.",
  "story.ch1.oneNight.hundredYears":
    "This well hasn't been wet in a hundred years.",
  "story.ch1.oneNight.whosRoyal": "…Who's “royal”?",
  "story.ch1.oneNight.hummedBack": "That night, the ground hummed back.",
  "story.ch1.oneNight.next": "Chapter 2 · Tide's Out · Coming soon",

  // The Keeper's phase in a story raid (raid-hud.ts; story/story-lines.ts).
  "story.keeper.holding": "{title} · HOLDING",
  "story.line.notLooking": "It isn't looking at you anymore.",
  "story.line.roomForOne": "Terradon: …Room for one more.",
  "story.line.comingOrWhat": "Wombolder: You coming or what?",
  "story.line.meteorShare": "Terradon: Mm. Heavy. Share?",
  "story.line.meteorSquish": "Wombolder: Circle! Everybody squish!",
  "story.line.scootOver": "Wombolder: Scoot over.",
  "story.line.sitsDown": "Cragmuff sits down.",
  "story.line.terradonBlocks": "Terradon: Mm. Got it.",
  "story.line.wombolderRams": "Wombolder: Pillar! Mine!",
  // Its stages without ultimates, on the hushed button (story/story-rules.ts).
  "story.rule.noUltimate.c1":
    "No ultimates here. Shh, don't wake the mountain.",
};
