/** A dark place's one light in a comic's panel (comic-panel.ts builds the panel). */
import type { Backdrop } from "./backdrops/backdrop";
import type { ComicPanel } from "./comic-types";
import { el } from "./panel-nodes";

/**
 * How brightly a panel's lamp burns, for all it lights: the dark over the
 * cast, the shadows (story-lamp.css). Full when the panel doesn't say.
 */
export const lampVars = (
  { from, to = from, at = 0, ms = 0 }: NonNullable<ComicPanel["lamp"]> = {
    from: 1,
  },
) => ({
  "--lamp-from": String(from),
  "--lamp-to": String(to),
  "--lamp-at": `${at}ms`,
  "--lamp-ms": `${ms}ms`,
});

/**
 * A dark place's one light, over the cast (story-lamp.css): its glow, the
 * dark round its edge, the dark when it is out, and the light itself, unless
 * somebody carries it. Each
 * only fades. It lies as the place's middle picture does.
 */
export function lampNode(place: Backdrop, at: NonNullable<Backdrop["lamp"]>) {
  const node = el("div", "sc-dark", {
    "--across": `${place.layers.mid?.[0]?.across ?? 50}%`,
    "--x": `${at.x}%`,
    "--y": `${100 - at.bottom}%`,
    ...(at.glow !== undefined && { "--glow": String(at.glow) }),
  });
  const parts = at.behind ? ["out"] : ["glow", "edge", "out"];
  for (const part of parts) node.append(el("i", `is-${part}`));
  if (!at.carried && !at.behind)
    node.append(
      el("i", at.comes ? "is-lamp is-coming" : "is-lamp", {
        ...(at.comes && {
          "--comes-at": `${at.comes.at}ms`,
          "--comes-over": `${at.comes.over}ms`,
        }),
      }),
    );
  node.setAttribute("aria-hidden", "true");
  return node;
}
