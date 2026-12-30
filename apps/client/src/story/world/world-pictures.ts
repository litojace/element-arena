/**
 * The painted world's pictures and places, as scripts/world-map-paint wrote
 * them (`painted/`): the world with every land awake, a veil for each land,
 * and what drifts on top. `loadWorldPictures` has them decoded before the
 * map shows, so it never comes up in pieces.
 */
import { pictureReady } from "../../art/picture-ready";
import type { StoryChapter } from "../../../../../packages/shared/src/story/types";
import painted from "./painted/world.json";

export type Spot = readonly [x: number, y: number];
/** Left, top, width and height in percent of the picture. */
export type Box = readonly [
  left: number,
  top: number,
  width: number,
  height: number,
];

interface PaintedWorld {
  /** The sea's colour at the picture's edges; the screen carries it on. */
  sea: string;
  /** Where the pins stand, in percent of the core (the part they share). */
  spots: Readonly<Record<string, Spot>>;
  veils: Readonly<Record<string, Box>>;
  /** The thin mist that moves over the eighth land's own. */
  drift: Box;
  /** Each cloud's width and height, in percent of the picture's width. */
  clouds: readonly Spot[];
  /** Where smoke rises, in percent of the picture. */
  smoke: Readonly<Record<string, Spot>>;
}
export const PLACES = painted as unknown as PaintedWorld;

const FILES = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

export function pictureUrl(name: string): string {
  const url = FILES[`./painted/${name}.webp`];
  if (!url)
    throw new Error(
      `story world: no painted picture "${name}"; run scripts/world-map-paint`,
    );
  return url;
}

/** Each chapter's land, by its place in the story's order. */
const LANDS = [
  "vale",
  "shallows",
  "gardens",
  "heights",
  "promenade",
  "peaks",
  "coilworks",
  "hidden",
] as const;
export type Land = (typeof LANDS)[number];
export const landOf = (order: StoryChapter["order"]): Land => LANDS[order - 1];
/** The eighth land, a mystery until the story is won. */
export const HIDDEN: Land = "hidden";

/**
 * The world in two sizes: phones and a plain screen take the small one, a
 * large sharp screen the other. `sizes` is how wide the picture shows
 * (story-world.css: 44/20 of the core, as large as the room beside the card).
 */
export const WORLD_SET = {
  src: pictureUrl("world"),
  srcset: `${pictureUrl("world")} 2640w, ${pictureUrl("world-large")} 3960w`,
  sizes: "min(150vw, 250vh)",
} as const;

const decoded = new Map<string, Promise<void>>();

function decode(name: string, fill: (img: HTMLImageElement) => void) {
  let job = decoded.get(name);
  if (!job) {
    const img = new Image();
    fill(img);
    job = pictureReady(img).catch((cause) => {
      // Offline, or a broken file: named here, asked for again next time.
      decoded.delete(name);
      console.error(`story world: picture "${name}" didn't load`, cause);
    });
    decoded.set(name, job);
  }
  return job;
}

/** The clouds between the world and a trail (world-flight.ts), ahead of the
 *  first flight. */
export const loadFlightPictures = () =>
  Promise.all(
    [0, 1, 2].map((n) =>
      decode(`flight-${n}`, (img) => {
        img.src = pictureUrl(`flight-${n}`);
      }),
    ),
  );

/** How long the map waits for its pictures before it shows without them. */
const PICTURES_WAIT_MS = 2500;

/** The world and these lands' veils decoded, or the wait is over. */
export function loadWorldPictures(closed: readonly Land[] = []): Promise<void> {
  const jobs = [
    decode("world", (img) => {
      img.sizes = WORLD_SET.sizes;
      img.srcset = WORLD_SET.srcset;
    }),
    ...closed.map((land) =>
      decode(`veil-${land}`, (img) => {
        img.src = pictureUrl(`veil-${land}`);
      }),
    ),
  ];
  return Promise.race([
    Promise.all(jobs).then(() => undefined),
    new Promise<void>((done) => setTimeout(done, PICTURES_WAIT_MS)),
  ]);
}
