/**
 * How the game tells of its story mode (story/intro/): the Lobby's card,
 * PLAY's story card, the premiere and its two small signs. In an area of
 * its own whose folder starts with "story", so the iPhone app leaves it out
 * while story mode is off (build-tools/story-cut.ts). No line here gives
 * the story away: a note is wrong, never whose or why.
 * docs/localization.md: the voice.
 */
export const storyintro = {
  // The Lobby's card and PLAY's (story/intro/): short, for small boxes.
  "storyintro.card.chapter": "Ch. {n}",
  // One short line in a box 48 px wide: Japanese and Korean, whose word
  // for it is longer, write it in English, as their games do.
  "storyintro.card.stage": "Stage {n}",
  "storyintro.card.at": "Ch. {n} · Stage {stage}",
  "storyintro.card.stars": "{won} of {of} stars",
  "storyintro.card.invite": "Something out there is off-key.",
  "storyintro.card.next": "Chapter {n} is open",
  "storyintro.card.done": "All caught up",
  "storyintro.card.done.line": "More chapters soon",
  // The two small signs, each once: on a match's results, and what the
  // fighter says when it is tapped in the Lobby.
  "storyintro.results": "Somewhere out there, a note just went off-key.",
  "storyintro.quip": "Did you hear that? One note's so off-key.",
  // The premiere: three lines over its film, then the title.
  "storyintro.film.world": "This whole world hums one song.",
  "storyintro.film.seven": "Seven Keepers. Seven notes.",
  "storyintro.film.wrong": "Then one note came out wrong.",
  "storyintro.skip": "Tap to skip",
  "storyintro.kicker": "New story mode",
  "storyintro.first": "Chapter 1 · {title}",
  "storyintro.start": "Start chapter 1",
  "storyintro.lobby": "To the Lobby",
} as const;
