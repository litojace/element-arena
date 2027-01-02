// Nobody walks or stands over what is nearer to us than they are (CLAUDE.md,
// "Comics: feet on one line, nobody inside a thing"). Owner, 1 Jan, on Tidefin
// turning back on the sand bank, drawn over a clump of reeds whose foot was
// lower than theirs: "tướng đứng chồng lên cỏ luôn r nè". Where everybody
// stands had been looked at; where they walk hadn't.
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { drawnOver } from "./comic-floor-boxes";

/** Closer than the measure allows, looked at as it plays, and right. */
const CLEAR: Record<string, string> = {
  "amp over a cable drum, c8.bump stopped-wincing": "beside it, clear of it",
  "cindrake over the candles, ch6.wall walk-with-me": "beside it, clear of it",
  "cindrake over the crystals, ch6.wall it-knows":
    "they are past the picture's side",
  "duskveil over the Long Root's near tip, c8.reveal scared-of-me":
    "beside its tip",
  "duskveil over the front right post, ch3.shadow eyes-everywhere":
    "beside it, clear of it",
  "duskveil over the front right post, ch3.shadow hides-better":
    "beside it, clear of it",
  "duskveil over the front right post, ch3.shadow no-need-to-hide":
    "beside it, clear of it",
  "fawnfare over the nest, c8.shy your-line": "beside it, walking away",
  "flurry over the coil of rope, c8.bump a-draw": "the captain hides it",
  "glacelle over a heap of sand, ch2.ending everybody-leaves": "beside its toe",
  "glacelle over the Long Root, c8.reveal everybody":
    "on bare earth past its bend",
  "halcyra over the step, ch5.doorstep how-many": "beside it, clear of it",
  "halcyra over the step, ch5.doorstep my-lens": "beside it, clear of it",
  "halcyra over the step, ch5.window a-deal": "beside it, clear of it",
  "lumoth over the candles, ch6.wall walk-with-me": "beside it, clear of it",
  "lumoth over the stand, ch5.mirrors street-is-full": "beside it, clear of it",
  "mossloth over the fountain, ch4.evening missed-a-beat":
    "beside it, clear of it",
  "mossloth over the fountain, ch5.opening previously":
    "beside it, clear of it",
  "puff over the candles, ch6.landing a-job-too": "beside it, clear of it",
  "puff over the candles, ch6.landing the-string": "beside it, clear of it",
  "pyranda over the Long Root's tip, c8.reveal everybody": "beside its tip",
  "shadopus over the step, ch5.doorstep how-many": "beside it, clear of it",
  "snoozaku over the nest, c8.bump nobody-move":
    "the others hide where they would meet",
  "snoozaku over the nest, c8.bump since-hello":
    "the others hide where they would meet",
  "snoozaku over the nest, c8.bump two-notes-meet":
    "the others hide where they would meet",
  "terradon over a pot, ch2.reeds came-by-itself": "beside it, clear of it",
  "terradon over the Long Root's tip, c8.seed day-we-met":
    "beside it, clear of it",
  "tidefin over a heap of sand, ch2.ending everybody-leaves": "beside its toe",
  "tidefin over the Long Root, c8.shy sniper-rule":
    "on bare earth past its bend",
  "tidefin over the corner post, ch2.pearls echoes": "stops short of it",
  "tidefin over the corner post, ch2.pearls marbles":
    "leaps over it, off the dock",
  "tidefin over the corner post, ch2.pearls my-line": "stops short of it",
  "wombolder over the Long Root, c8.reveal everybody":
    "on bare earth past its bend",
  "wombolder over the fountain, ch5.night your-face": "beside it, clear of it",
  "you over the fountain, ch5.night home": "beside it, clear of it",
  "you over the lamp, ch5.opening your-reply": "beside it, clear of it",
  "you over the stand, ch5.photo autograph": "beside it, clear of it",
};
/** Really over it, and still to be mended. Add none. */
const TO_MEND: Record<string, string> = {
  // On the longest phones.
  "cindrake over the candles, ch6.landing more-string": "its tail",
  "cindrake over the nest, c8.reveal everybody": "the tip of its tail",
};

describe("a figure in a comic", () => {
  it("is drawn over nothing that is nearer, all along its way", () => {
    const over = new Set<string>();
    let measured = 0;
    for (const comic of COMICS)
      for (const page of comic.pages)
        for (const panel of page.panels)
          for (const actor of panel.actors) {
            measured++;
            for (const { what } of drawnOver(actor, panel))
              over.add(`${actor.who} over ${what}, ${comic.id} ${page.id}`);
          }
    expect(measured).toBeGreaterThan(1500);
    // (Both ways: a reason nobody needs any more goes, too.)
    expect([...over].sort()).toEqual(
      Object.keys({ ...CLEAR, ...TO_MEND }).sort(),
    );
  });
});
