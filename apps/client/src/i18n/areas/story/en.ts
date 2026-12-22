/**
 * The story mode's comics (story/comic/): the reader's buttons and each
 * chapter's panels, in every language. A bubble or caption is at most 80
 * characters (a Chinese, Japanese or Korean character counting two), so it
 * fits three lines of a wide panel at 667 × 375; a longer thought is two
 * bubbles (docs/story/03-chapter-1.md on claude/story-design, "How long a
 * bubble may be"; tests/unit/story-comic.test.ts). Lines the champions
 * already say in the Lobby are not here: the comic uses their quips keys,
 * word for word in each language. docs/localization.md: the voice.
 */
export const story = {
  "story.comic.label": "Story",
  "story.comic.skip": "Skip",
  "story.comic.auto": "Auto",
  "story.comic.back": "Back",
  "story.comic.next": "Next",
  "story.comic.you": "You",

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
  // A story room's seats (story/story-names.ts).
  "story.title.ally": "Ally",
  "story.echo.name": "{name} Echo",
  // A stage's rule, on its ultimate button (story/story-rules.ts) and its card.
  "story.rule.noUltimate": "No ultimates here. Shh, don't wake the mountain.",

  // A story stage's results (story/story-results.ts) and its star goals (story/story-goal-words.ts).
  "story.result.kicker": "Story · Chapter {chapter} · {stage}",
  "story.stage.main": "Stage {n}",
  "story.stage.side": "Side stage {n}",
  "story.stage.encore": "{stage} · Encore",
  "story.result.cleared": "Stage cleared!",
  "story.result.lost": "Not this time.",
  "story.result.saving": "Saving your stars…",
  "story.result.saved": "Stars saved.",
  "story.result.lostNote": "Nothing's lost. Try it again whenever.",
  "story.result.unavailable":
    "Your stars couldn't be saved this time. Win it again to keep them.",
  "story.result.new": "New",
  "story.result.time": "Time {time}",
  "story.result.firstClear": "First clear",
  "story.result.xp": "+{n} XP",
  "story.result.again": "Play again",
  "story.result.leave": "Leave",
  "story.result.stars": "{n} of 3 stars",
  "story.goal.clear": "Clear the stage",
  "story.goal.under": "Win in under {s}s",
  "story.goal.lastWaveUnder": "Clear the last wave in under {s}s",
  "story.goal.eachWaveUnder": "Clear every wave in under {s}s",
  "story.goal.noDown": "Never go down",
  "story.goal.teamNoDown": "Nobody on your side goes down",
  "story.goal.allyNoDown": "Keep {names} standing",
  "story.goal.everyRound": "Win every round",
  "story.goal.roundAbove": "Win a round above {pct}% health",
  "story.goal.roundFromBelow": "Win a round from under {pct}% health",
  "story.goal.allKos": "KO every foe yourself in one round",
  "story.goal.roundsOnCircle": "Win every round on the circle",
  "story.goal.ultimate": "Land your ultimate ×{n}",
  "story.goal.teamUltimates":
    "Win a round where everyone on your side lands an ultimate",
  "story.goal.noUltimate": "Win without your ultimate",
  "story.goal.hazardHits.one": "Get hit by the hazard once at most",
  "story.goal.hazardHits.other": "Get hit by the hazard {n} times at most",
  "story.goal.hazardNone": "Never get hit by the hazard",
  "story.goal.hazardOnEnemy": "Hit foes with the hazard ×{n}",
  "story.goal.pillars": "Bait the charge into {n} pillars",
  "story.goal.dodgeBorrowed": "Never get hit by the elite's borrowed move",
  "story.goal.championOf": "Win as {names}",

  // Knockout finishes (docs/knockout-finishes.md): only the story gives them,
  // so the words other screens say about them live here too, and leave the
  // iPhone app with the story's while it is off.
  "shop.preview.kind.knockout": "Knockout finish",
  "shop.reward.woolly-boulder-finish": "Woolly Boulder",
  "shop.reward.woolly-boulder-finish.text":
    "Knock someone out and a woolly boulder drops in. It's mostly fluff. Cragmuff insists it's a mountain",
  "shop.reward.royal-bubble-finish": "Royal Bubble",
  "shop.reward.royal-bubble-finish.text":
    "Knock someone out and a bubble lifts them up by royal order, then pops. Tidelotl calls it a parade",
  "shop.reward.copycat-splat-finish": "Copycat Splat",
  "shop.reward.copycat-splat-finish.text":
    "Knock someone out and three ink copycats pop up to strike a pose. Inkpurr swears none of them is the real one",
  "shop.reward.nap-time-finish": "Nap Time",
  "shop.reward.nap-time-finish.text":
    "Knock someone out and they get a cushion, a quilt and one tiny snore. Snoozaku says it's self-care",
  "shop.reward.curtain-call-finish": "Curtain Call",
  "shop.reward.curtain-call-finish.text":
    "Knock someone out and they get a rainbow, a spotlight and roses. Prismell says every exit deserves applause",
  "shop.reward.lights-out-finish": "Lights Out",
  "shop.reward.lights-out-finish.text":
    "Knock someone out and a little lantern blows them out like a candle. Lumiwick says make a wish",
  "shop.reward.bad-hair-day-finish": "Bad Hair Day",
  "shop.reward.bad-hair-day-finish.text":
    "Knock someone out and the twins give them a brand-new hairdo. Free of charge. Well, one big charge",
  "fighters.slot.knockout": "Knockout",
  "fighters.slot.none.knockout": "No finish",
  "fighters.wardrobe.emptyStory":
    "Win one in Story mode: every star of a chapter brings its Keeper's finish.",
  "results.slot.knockout": "Knockout finish",
};
