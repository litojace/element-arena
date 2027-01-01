/** The Shop's stage as the page lays it out: `room` px wide, its canvas
 *  `width` × `height` px in the middle of it, with nothing over it. */
export function fitStageEl(
  room: number,
  width: number,
  height: number,
  dataset: Record<string, string> = {},
) {
  const box = (w: number) => ({
    left: (room - w) / 2,
    right: (room + w) / 2,
    top: 0,
    bottom: height,
    width: w,
    height,
  });
  return {
    dataset,
    getBoundingClientRect: () => box(width),
    closest: () => ({ getBoundingClientRect: () => box(room) }),
  } as unknown as HTMLElement;
}
