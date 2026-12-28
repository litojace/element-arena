/**
 * What stands in a story picture's sky and draws the eye: a caption is never
 * on it (caption-band.ts). A cloud, a wall or a roof may be behind the words.
 * By picture (story/comic/scenery/painted/<name>.webp), each as boxes in
 * percent of it: left, top, right, bottom, read off the painted picture.
 */
type Boxes = readonly (readonly [number, number, number, number])[];

export interface Landmark {
  what: string;
  boxes: Boxes;
}

const moon = (...box: Boxes[number]): Landmark[] => [
  { what: "the moon", boxes: [box] },
];
/** The Nest's bed, a crescent moon standing on its end. */
const BED = { what: "the bed's moon", boxes: [[45, 13, 53.5, 40]] } as const;

export const LANDMARKS: Readonly<Record<string, readonly Landmark[]>> = {
  "shallows-night": moon(32, 18, 35, 29),
  "gardens-far": moon(36, 14, 38.5, 23),
  "gardens-yard-far": moon(48, 8, 51.5, 22),
  "heights-night": moon(64, 19, 67, 32),
  "heights-slit-sky": moon(26, 11, 30, 26),
  "plaza-night-sky": moon(61.5, 11, 64, 22),
  "heights-dusk": [
    ...moon(40, 17, 42.5, 29),
    { what: "the bed's moon", boxes: [[54, 17, 58, 33]] },
  ],
  "heights-nest": [BED],
  "heights-nest-dawn": [BED],
  // (Its keep, then its towers and claws and the shell under them.)
  "shallows-idol-steps": [
    {
      what: "the idol",
      boxes: [
        [62.2, 23, 65.6, 36],
        [59.9, 30, 68, 40],
        [57, 32, 70.4, 56],
      ],
    },
  ],
  "shallows-dusk-court": [
    {
      what: "the idol",
      boxes: [
        [52.3, 24, 54.8, 33],
        [49, 29.5, 58, 46],
        [47, 46, 60, 55],
      ],
    },
  ],
  "shallows-road": [
    {
      what: "the idol",
      boxes: [
        [60.8, 25, 64, 38],
        [58.7, 32, 66.3, 40],
        [55.9, 34, 68.5, 56],
      ],
    },
  ],
  "shallows-nightfall": [{ what: "the idol", boxes: [[51.2, 40, 55.8, 55]] }],
  // (It slants: five steps down along its tube.)
  "heights-observatory": [
    {
      what: "the telescope",
      boxes: [
        [32, 14, 35.5, 34],
        [35.5, 16.5, 38.5, 36],
        [38.5, 19.5, 42, 38],
        [42, 22.5, 47, 40],
        [47, 27, 55.5, 46],
      ],
    },
  ],
  "heights-balcony": [
    {
      what: "the balloon",
      boxes: [
        [11, 0, 39, 25],
        [14, 25, 36, 38],
      ],
    },
  ],
};
