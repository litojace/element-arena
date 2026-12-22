/**
 * Where a chapter's painting stands in front of its road: the walked line
 * is drawn over the painting, so it leaves out these stretches and passes
 * behind. Each is [from, to] along the trail, in the road art's hundredths
 * of the trail's height (trail-view.ts roadMarks);
 * tests/unit/story-trail-cover.test.ts holds them to the painting.
 */
type Stretch = readonly [from: number, to: number];

const COVERED: Readonly<Record<string, Stretch>> = {
  // The West Arch's near pier.
  c5: [9.3, 15.7],
};

/** The clip that keeps a chapter's line out of its stretch, if it has one. */
export function roadClip(chapter: string, width: number) {
  const covered = COVERED[chapter];
  if (!covered) return { attribute: "", markup: "" };
  const [from, to] = covered;
  return {
    attribute: ` clip-path="url(#wt-cover)"`,
    markup: `<clipPath id="wt-cover"><path d="M0 0H${from}V100H0ZM${to} 0H${width}V100H${to}Z"/></clipPath>`,
  };
}

export const coveredStretch = (chapter: string) => COVERED[chapter];
