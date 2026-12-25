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
  // (A crown of gills, then the head under it.)
  "shallows-idol-steps": [
    {
      what: "the idol",
      boxes: [
        [59.2, 15, 60.5, 30],
        [67.2, 15, 69, 30],
        [56.5, 25, 59, 40],
        [69.5, 25.5, 72, 40],
        [55, 32, 73, 55],
      ],
    },
  ],
  "shallows-dusk-court": [
    {
      what: "the idol",
      boxes: [
        [49, 18, 52, 30],
        [55, 18, 57.5, 30],
        [47, 27, 60, 55],
      ],
    },
  ],
  "shallows-road": [
    {
      what: "the idol",
      boxes: [
        [57.5, 18, 58.8, 30],
        [65.8, 18, 67.3, 30],
        [55.5, 27, 58, 40],
        [67.8, 27, 70, 40],
        [54, 33.5, 71, 50],
      ],
    },
  ],
  "shallows-nightfall": [{ what: "the idol", boxes: [[50.5, 38, 56.5, 55]] }],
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
