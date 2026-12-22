import { storyC6New } from "./c6-new-en";

/**
 * Chapter 6's words (docs/story/chapter-6.md on claude/story-design): its
 * comics, panel by panel. A bubble or caption is at most 80 characters
 * (en.ts).
 *
 * The champions' own Lobby lines the panels quote are not here (their
 * quips keys). "Snuff" is said of a flame and of the wrong note: one verb
 * for both in every language. Lumiwick heckles, but never insults; what it
 * asks in "dontLetThem" is said to Pyranda, half as loud. "Come Down" is an
 * invitation, not an order.
 */
export const storyC6 = {
  ...storyC6New,
  // Its name, over every page.
  "story.ch6.kicker": "Chapter 6",
  "story.ch6.title": "Come Down",
  // Each later comic's own, in the Notebook and over its pages.
  "story.ch6.canyon.title": "Eleven Sorries",
  "story.ch6.wall.title": "One Small Light",
  "story.ch6.wishes.title": "A Year of Wishes",
  "story.ch6.square.title": "Tail-Carry",
  "story.ch6.grove.title": "Forty-Six",
  "story.ch6.ring.title": "Nine Seconds",
  "story.ch6.steps.title": "That Laugh",
  "story.ch6.terrace.title": "What For? Soup?",
  "story.ch6.landing.title": "Hold the String",
  "story.ch6.festival.title": "Back On",
  // Panel 0: previously.
  "story.ch6.previously":
    "Last time: the wrong note hid from Prismell's light. Who saw where it went?",
  // Panels 1 to 4: the road in, the soup kitchen, the sky, the woodpile.
  "story.ch6.opening.place":
    "Candlewax Peaks. Every hearth is cold. Something up there is laughing.",
  "story.ch6.opening.gazpacho":
    "The soup's cold too, dear. I'm calling it gazpacho.",
  "story.ch6.opening.youCant": "HAH! Come up and get me! Oh wait. You can't!",
  "story.ch6.opening.seesAll":
    "That's Lumiwick, dear. Our Keeper. It sees the whole world from up there.",
  "story.ch6.opening.stillUp":
    "It went up the night the Hum slipped out of tune. It's still up.",
  "story.ch6.opening.fightTheSky": "I'm going to fight the sky.",
  "story.ch6.opening.itLovesThat":
    "Say hi with a tussle. That's how you hear someone's note. It loves that.",
  "story.ch6.opening.inAdvance": "I d-do. Sorry. Sorry in advance.",
  // After T1 (panels 5 and 5a): your reply.
  "story.ch6.canyon.veryBrave": "Very brave.",
  "story.ch6.canyon.elevenTimes": "You said sorry eleven times.",
  "story.ch6.canyon.twelve": "Twelve. I counted. Sorry.",
  // After T2 (panel 6): the embers.
  "story.ch6.canyon.sayThat": "Come down and say that!",
  "story.ch6.canyon.noThankYou": "NO THANK YOU!",
  "story.ch6.canyon.rude": "Okay. Rude.",
  "story.ch6.canyon.pastUs": "It's not looking at us. It's looking past us.",
  // Then the Wish Wall (panel 7): what Lumoth saw.
  "story.ch6.wall.company":
    "That night, one small light flew up to keep it company.",
  "story.ch6.wall.oneSpot":
    "It didn't laugh all night. It just watches one spot.",
  "story.ch6.wall.hummedAtMe":
    "I asked what's there. It hummed at me till I left.",
  // S1's own stop (panel 7a): Granny Maple.
  "story.ch6.wall.nobodyToCarry":
    "Now there's a year of wishes here, and nobody to carry them up.",
  "story.ch6.wall.moveGently":
    "Gently, now. They glow when they move, and the Echoes will come for that.",
  // After T4 (panel 8): the first hearth.
  "story.ch6.square.tailCarry": "Tail-carry. That's iconic.",
  // S2's own stop (panel 8a): the chestnuts.
  "story.ch6.square.fortySix": "Forty-four. Forty-five. Forty-six.",
  "story.ch6.square.onlyFortySix": "F-forty-six?",
  "story.ch6.square.roastIt": "I only wanted to roast it.",
  // After T5 (panel 9): Pyranda in the ring.
  "story.ch6.steps.letMeTry":
    "You stood here all alone? Let me t-try. One. Two…",
  "story.ch6.steps.didNine": "…Nine. I d-did nine. I didn't like any of them.",
  "story.ch6.steps.butNine": "But you did nine.",
  // After T7 (panel 10): the Terrace stair.
  "story.ch6.steps.properTussle":
    "Finally. A proper tussle. And I only got to watch.",
  "story.ch6.steps.lookGood": "…I look really good, huh?",
  "story.ch6.steps.notSmug": "It's not smug, you know. I know that laugh.",
  "story.ch6.steps.nobodyAsks": "It's the one you do so nobody asks.",
  // Before T8 (panels 11 and 12): Lumiwick, close at last.
  "story.ch6.terrace.allTheWayUp": "HAH! Look at you, all the way up here!",
  "story.ch6.terrace.soup": "What for? Soup?",
  "story.ch6.terrace.whereItHides":
    "I know what you're hunting. I saw where it hides.",
  "story.ch6.terrace.snuffIt": "I'm not telling you. You'll snuff it.",
  "story.ch6.terrace.makeYou": "Then we'll make you.",
  "story.ch6.terrace.hideInTheSky":
    "You're not smug. I hide in my tail. You hide in the sky.",
  "story.ch6.terrace.lateLaugh": "…HAH!",
  // After T8 (panels 14 to 16): the quiet panel, the string, the clue.
  "story.ch6.landing.didntGoOut": "…It didn't go out.",
  "story.ch6.landing.no": "No.",
  "story.ch6.landing.holdTheString":
    "You can go back up, too. We'll hold the string.",
  "story.ch6.landing.cheering": "Cheering's a job too, huh. Who knew.",
  "story.ch6.landing.veryLoud": "You were very loud.",
  "story.ch6.landing.whereIsIt": "Thanks. So where is it? The wrong note.",
  "story.ch6.landing.neitherWillTheOwl":
    "Not telling you. Mystowl won't, either.",
  "story.ch6.landing.whereYouStarted": "…Under where you started.",
  // Closing (panel 17): the note it sings, and the wishes.
  "story.ch6.festival.note": "LA~",
  "story.ch6.festival.rideHome":
    "That year, Lumiwick carried the wishes up itself. All the way up.",
  // The cliffhanger (panel 18).
  "story.ch6.festival.dontLetThem": "Don't let them snuff it.",
  "story.ch6.festival.argument": "To the north, the sky started an argument.",
  "story.ch6.festival.next": "Chapter 7 · Two Hearts, One Storm · Coming soon",
  // The Keeper's phase, "A Place to Land": its bar's title, and the lines the
  // room sends (packages/shared/src/story/lines/c6.ts).
  "story.keeper.flickering": "{title} · FLICKERING",
  "story.line.c6Delivery": "Pyranda: Special delivery! Sorry!",
  "story.line.c6Lit": "Cindrake: Brazier? Lit. Obviously.",
  "story.line.c6NowhereToLand":
    "It won't land unless there's somewhere to land.",
  "story.line.c6TailUp": "Cindrake: Tail up! You've got it!",
  "story.line.c6IntoTheWind": "Cindrake: Walk INTO the wind! Trust me.",
  "story.line.c6Again": "Cindrake: Again. I'm not even warm yet.",
  "story.line.c6Lands": "Lumiwick lands.",
};
