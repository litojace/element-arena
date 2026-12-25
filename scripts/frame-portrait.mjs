// The portrait inside a frame, for every frame's drawing (story-frames/,
// boss-frames/). It covers whatever a ring draws inside it, but a frame is
// also shown with no portrait at all: on a prize card, a chest, a reward
// card. So what comes "out from behind the portrait" is cut at its edge.

/** The portrait: the disc of this radius round 0,0, in a frame's units. */
export const PORTRAIT = 50;

const r = PORTRAIT;
/** Everything but the portrait: a wide box, and the disc wound against it. */
const OUTSIDE = `M-90 -90H90V90H-90ZM${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`;

/** `body` with nothing left inside the portrait. Ids are the picture's own. */
export const pastPortrait = (id, body) =>
  `<clipPath id='${id}'><path d='${OUTSIDE}'/></clipPath><g clip-path='url(#${id})'>${body}</g>`;
