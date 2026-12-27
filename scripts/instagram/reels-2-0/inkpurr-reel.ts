/**
 * Four friends against Inkpurr: five cats, and only one has a shadow. So far the
 * night it is told in, and the friends standing by: their fight comes next.
 */
import { scripted, type Fight } from "./scripted";

const STORY: Fight = {
  on: {
    boss: "gloomshade",
    cue: {
      stands: [980, 430],
      attacks: [{ kind: "split", lands: 1 }],
      travels: true,
      facesUs: true,
      chapter: { phase: 2, peril: 3 },
      plain: true,
      // It splits over one half of the court: the real one by the upper lantern,
      // a copy by the lower one, and both stay there for seven seconds.
      run: 480,
    },
  },
  seconds: 6,
  blow: 1,
  actors: [
    {
      name: "lumi",
      champion: "lumoth",
      starts: [950, 560],
      acts: [{ at: 0, look: "boss" }],
    },
    {
      name: "ember",
      champion: "pyranda",
      starts: [1040, 560],
      acts: [{ at: 0, look: "boss" }],
    },
    {
      name: "bubbles",
      champion: "tidefin",
      starts: [900, 620],
      acts: [{ at: 0, look: "boss" }],
    },
    {
      name: "shardy",
      champion: "auralynx",
      starts: [1080, 640],
      acts: [{ at: 0, look: "boss" }],
    },
  ],
  path: [[0, 1022, 455, 1090]],
};

export const INKPURR_REEL = { "inkpurr-yard": scripted(STORY) };
