/** The moments a court is looked at in: who stands where, and for how long they fight first. */
export interface View {
  mode: "duel" | "teams" | "ffa";
  /** Your champion first (REPLAY_HEROES where none are named). */
  heroes?: string[];
  /** Where each stands as it begins (world px). */
  at: readonly (readonly [number, number])[];
  /** Nobody moves or attacks. */
  still: boolean;
  /** Everybody fights, but is put back in place each tick. */
  held?: boolean;
  /** Ticks played before the picture (30 a second). */
  ticks: number;
}

export const VIEWS: Record<string, View> = {
  // The middle, with the left lane's pillar in the picture.
  wide: {
    mode: "duel",
    at: [
      [660, 440],
      [880, 470],
    ],
    still: true,
    ticks: 40,
  },
  // The back wall, and what lies behind it.
  back: {
    mode: "duel",
    at: [
      [620, 90],
      [860, 130],
    ],
    still: true,
    ticks: 60,
  },
  // At the back wall itself: as high as the camera looks in play.
  top: {
    mode: "duel",
    at: [
      [800, 8],
      [960, 60],
    ],
    still: true,
    ticks: 60,
  },
  corner: {
    mode: "duel",
    at: [
      [70, 820],
      [250, 760],
    ],
    still: true,
    ticks: 60,
  },
  // Right behind the pillar and in front of it.
  cover: {
    mode: "duel",
    at: [
      [520, 372],
      [545, 500],
    ],
    still: true,
    ticks: 40,
  },
  // One of theirs alone in Lily Marsh's left pond: red rings and marks on water.
  pond: {
    mode: "teams",
    at: [
      [400, 420],
      [330, 240],
      [600, 310],
      [860, 400],
    ],
    still: false,
    held: true,
    ticks: 227,
  },
  // Four fighters, their skills and their ultimates.
  fight: {
    mode: "teams",
    at: [
      [640, 400],
      [700, 560],
      [900, 400],
      [860, 560],
    ],
    still: false,
    ticks: 128,
  },
};
