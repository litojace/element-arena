/**
 * The premiere's time, all of it: how long each picture stands and when its
 * notes sound, ms. The film is cut to its music, so every note the film sings
 * lies on a beat and its pictures change on one; what follows a note in a
 * picture (somebody looks up, a caption) film.ts counts from here.
 *
 * Two of its pictures are drawn to these notes too: the waves
 * (scripts/comic-blender/song_wash/stage.py) and the pot's steam
 * (soup_hearth/steam.py). tests/unit/story-premiere-film.test.ts holds them
 * together.
 */

/** `first`: the first note's moment in its picture; `every`: to the next. */
interface Notes {
  first: number;
  every: number;
}

interface FilmTimes {
  meadow: { ms: number; hums: Notes; bird: number; sheep: number };
  sea: { ms: number; waves: Notes };
  soup: { ms: number; toots: Notes };
  seven: { ms: number; lights: Notes; ringTo: number };
  wrong: { ms: number; hums: Notes; at: number };
  suspect: { ms: number };
  off: { ms: number };
  /** Under the title. */
  title: { sol: number; mi: number; do: number };
}

/** At 120 beats a minute: a note a beat. */
export const TIMES: FilmTimes = {
  meadow: {
    ms: 6000,
    hums: { first: 1000, every: 500 },
    bird: 3200,
    sheep: 4000,
  },
  sea: { ms: 4000, waves: { first: 1000, every: 500 } },
  soup: { ms: 4000, toots: { first: 1000, every: 500 } },
  seven: { ms: 5000, lights: { first: 500, every: 500 }, ringTo: 4450 },
  wrong: { ms: 7000, hums: { first: 500, every: 500 }, at: 3000 },
  suspect: { ms: 5000 },
  off: { ms: 5000 },
  title: { sol: 1000, mi: 1500, do: 2000 },
};
