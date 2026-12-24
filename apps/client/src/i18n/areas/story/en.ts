/**
 * The story mode's words every chapter shares, in every language: the
 * comic reader's buttons, a story room's seats, a stage's results and its
 * star goals. Each chapter's own (its comic's panels, its Keeper's phase,
 * the lines its fights send) are one file a language, c<n>-<language>.ts,
 * joined here and in vi.ts, es.ts… . A new chapter adds its six files and
 * one line in each of these.
 *
 * A bubble or caption is at most 80 characters (a Chinese, Japanese or
 * Korean character counting two), so it fits three lines of a wide panel at
 * 667 × 375; a longer thought is two bubbles (docs/story/03-chapter-1.md on
 * claude/story-design, "How long a bubble may be";
 * tests/unit/story-comic.test.ts). Lines the champions already say in the
 * Lobby are not here: the comic uses their quips keys, word for word in
 * each language. docs/localization.md: the voice.
 */
import { storyC1 } from "./c1-en";
import { storyC2 } from "./c2-en";
import { storyC3 } from "./c3-en";
import { storyC3Why } from "./c3-why";
import { storyC3SoFar } from "./c3-sofar";
import { storyC4 } from "./c4-en";
import { storyC5 } from "./c5-en";
import { storyC6 } from "./c6-en";
import { storyC7 } from "./c7-en";
import { storyFinale } from "./finale-en";

export const story = {
  ...storyC1,
  ...storyC2,
  ...storyC3,
  ...storyC3Why,
  ...storyC3SoFar,
  ...storyC4,
  ...storyC5,
  ...storyC6,
  ...storyC7,
  ...storyFinale,

  "story.comic.label": "Story",
  "story.comic.skip": "Skip",
  "story.comic.auto": "Auto",
  "story.comic.back": "Back",
  "story.comic.next": "Next",
  "story.comic.you": "You",

  // A story room's seats (story/story-names.ts).
  "story.title.ally": "Ally",
  // What the stage asks you to keep alive (Fawnfare keeps its name).
  "story.escort.mortar": "Mortar",
  "story.echo.name": "{name} Echo",
  // A Keeper's phase that counts, read aloud with its "4/9" (raid-hud.ts).
  "story.keeper.count": "Phase progress",
  // A wave or elite stage: its battle HUD and briefing (story/story-floor.ts, story-floor-card.ts).
  "story.hud.wave.one": "Wave {wave}/{waves} · {n} Echo",
  "story.hud.wave.other": "Wave {wave}/{waves} · {n} Echoes",
  "story.hud.echoes.one": "{n} Echo left",
  "story.hud.echoes.other": "{n} Echoes left",
  "story.hud.beat": "Beat every Echo!",
  "story.brief.label": "Stage briefing",
  "story.brief.waves.one":
    "One pack of Echoes: copies of the champions, whole kits included. Send them all packing.",
  "story.brief.waves.other":
    "{n} waves of Echoes: copies of the champions, whole kits included. Send them all packing.",
  // A stage's rule, on its ultimate button (story/story-rules.ts) and its card.
  "story.rule.noUltimate": "No ultimates here.",
  "story.rule.turbo": "Skills come back twice as fast.",
  "story.rule.glass": "Every hit hurts 50% more.",
  "story.rule.orbs": "Orbs drop twice as often.",
  "story.rule.crown": "Hold the centre circle alone to win the round.",
  "story.rule.random": "Surprise! A random fighter every round.",
  "story.rule.speed": "Everyone runs way faster.",
  "story.rule.giants": "Everyone looks huge. Hits stay the same.",
  "story.rule.rush": "Grab gems and carry them home.",
  "story.rule.crown-chase": "Hold the moving circle alone to win the round.",
  "story.rule.meteor-mayhem": "Stars are falling. Dodge the marked circles!",
  "story.rule.ultimate-overload": "Ultimates charge four times faster.",

  // A story stage's results (story/story-results.ts) and its star goals (story/story-goal-words.ts).
  "story.result.kicker": "Story · Chapter {chapter} · {stage}",
  "story.result.kickerFinale": "Story · {finale} · {stage}",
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
  "story.goal.dodgeBorrowed": "Never get hit by the captain's borrowed move",
  "story.goal.pillars.grumblecrag": "Bait the charge into {n} pillars",
  "story.goal.pillars.tidewyrm": "Strand Tidelotl on an island ×{n}",
  "story.goal.pillars.gloomshade": "Relight lanterns yourself ×{n}",
  "story.goal.pillars.somnara": "Step the right runes yourself ×{n}",
  "story.goal.pillars.prismatail":
    "Pass on the sunbeam that breaks the shield ×{n}",
  "story.goal.pillars.emberwing": "Light braziers yourself ×{n}",
  "story.goal.pillars.storm-twins": "Cancel your polarity mark ×{n}",
  "story.goal.feat.grumblecrag": "Every charge hits a pillar (3+ charges)",
  "story.goal.feat.tidewyrm": "Strand Tidelotl 4 times",
  "story.goal.feat.gloomshade": "Never hit a copy yourself",
  "story.goal.feat.somnara": "Solve a dream with no wrong runes or timeouts",
  "story.goal.feat.prismatail": "Shatter the shield within 8s, 3 times",
  "story.goal.feat.emberwing": "Ground Lumiwick within 20s of takeoff, 3 times",
  "story.goal.feat.storm-twins": "Beat both twins within 2s of each other",
  "story.goal.firstTry": "Beat the Keeper's last trick first try",
  "story.goal.answer.bubbles": "Pop the captain's bubbles ×{n}",
  "story.goal.answer.polarity": "Cancel polarity beside an ally ×{n}",
  "story.goal.answer.dive": "Hit the captain right after its dive ×{n}",
  "story.goal.skillHits.none": "Never get hit by {skill}",
  "story.goal.skillHits.one": "Get hit by {skill} once at most",
  "story.goal.skillHits.other": "Get hit by {skill} {n} times at most",
  "story.goal.skillHitsRound.none":
    "Win a round without getting hit by {skill}",
  "story.goal.skillHitsRound.one": "Win a round hit by {skill} once at most",
  "story.goal.skillHitsRound.other":
    "Win a round hit by {skill} {n} times at most",
  "story.goal.bankGems": "Bank {n} gems yourself in one round",
  "story.goal.bankGemsKept":
    "Bank {n} gems yourself in one round and drop none",
  "story.goal.orbs": "Pick up {n} orbs",
  "story.goal.orbsRound": "Pick up {n} orbs in one round",
  "story.goal.noDash": "Win without dashing",
  "story.goal.noDashRound": "Win a round without dashing",
  "story.goal.kosWithin": "KO {n} foes within {s}s of each other",
  "story.goal.roundElements": "Win rounds as {n} different elements",
  "story.goal.escortAbove.mortar": "Keep the mortar above {pct}% health",
  "story.goal.escortAbove.fawnfare": "Keep it above {pct}% health",
  "story.goal.noNoteMissed": "Miss no note",
  "story.goal.bumpBack": "Bump back within half a second of its headbutt",
  "story.goal.landsUnder": "Take its headbutt within {s} seconds",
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
