/** A dark place's one light in a comic's panel (comic-panel.ts builds the panel). */
import type { Backdrop } from "./backdrops/backdrop";
import type { ComicPanel } from "./comic-types";
import { el } from "./panel-nodes";

/**
 * A dark place's one light, over the cast (story-lamp.css): its glow, the
 * dark round its edge, the dark when it is out, and the light itself. Each
 * only fades. It lies as the place's middle picture does.
 */
export function lampNode(
  place: Backdrop,
  at: NonNullable<Backdrop["lamp"]>,
  { from, to = from, at: when = 0, ms = 0 }: NonNullable<ComicPanel["lamp"]>,
) {
  const node = el("div", "sc-dark", {
    "--across": `${place.layers.mid?.[0]?.across ?? 50}%`,
    "--x": `${at.x}%`,
    "--y": `${100 - at.bottom}%`,
    "--lit0": String(from),
    "--lit1": String(to),
    "--at": `${when}ms`,
    "--ms": `${ms}ms`,
  });
  for (const part of ["glow", "edge", "out", "lamp"])
    node.append(el("i", `is-${part}`));
  node.setAttribute("aria-hidden", "true");
  return node;
}
