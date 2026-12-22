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
    "You came for the Coliseum. The road's shut. By a rock.",
  "story.ch1.opening.newOnes":
    "You're new. New ones get a tussle. It's manners.",
  "story.ch1.opening.premise": "Can't hear your note till we bump. So.",
  "story.ch1.opening.bringIt": "Bring it.",
  "story.ch1.opening.rockOkay": "…Is the rock okay?",
  "story.ch1.opening.itsFine":
    "That's Terradon. It's fine. It's been fine for two hundred years.",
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
  // Why each fight happens, on its card and in its briefing (stage-why.ts).
  "story.why.c1-t1": "Wombolder is saying hi. This is how it says hi.",
  "story.why.c1-t2":
    "Echoes in the tunnel! Fight quietly, or the roof comes down.",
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
