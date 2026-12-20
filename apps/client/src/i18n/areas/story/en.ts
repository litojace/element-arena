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
  "story.ch1.opening.road": "Stonewool Vale. The road east is shut. By a rock.",
  "story.ch1.opening.newOnes":
    "You're new. New ones get a tussle. It's manners.",
  "story.ch1.opening.bringIt": "Bring it.",
  "story.ch1.opening.rockOkay": "…Is the rock okay?",
  "story.ch1.opening.itsFine":
    "That's Terradon. It's fine. It's been fine for two hundred years.",

  // The Keeper's phase in a story raid (raid-hud.ts; story/story-lines.ts).
  "story.keeper.holding": "{title} · HOLDING",
  "story.line.notLooking": "It isn't looking at you anymore.",
  "story.line.formsAgain": "It lands on them. They stand, and it forms again.",
  "story.line.scootOver": "Wombolder: Scoot over.",
  "story.line.sitsDown": "Cragmuff sits down.",
  "story.line.terradonBlocks": "Terradon: Mm. Got it.",
  "story.line.wombolderRams": "Wombolder: Pillar! Mine!",
  // A story room's seats (story/story-names.ts).
  "story.title.ally": "Ally",
  "story.echo.name": "{name} Echo",
  // A stage's rule, on its ultimate button (story/story-rules.ts) and its card.
  "story.rule.noUltimate": "No ultimates here. Shh, don't wake the mountain.",
};
