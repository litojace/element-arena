/**
 * A spare subject, in the place of one of the ten: SWAP=plaza:den renders it
 * in (with APP_STORE_OUT, so the set stays).
 */
import { DENS } from "../../packages/shared/src/lobby-dens";
import { headline, screen, sticker, type Ctx, type Shot } from "./compose";

const den = (c: Ctx) =>
  [
    // On the iPhone the gold road ends behind this one and the dens'.
    ...(c.ipad
      ? []
      : [sticker(c, "Squad of 4", { x: 0.16, y: 0.364, rot: -5 })]),
    screen(c, {
      x: c.ipad ? 0.2 : 0.27,
      y: c.ipad ? 0.27 : 0.25,
      w: c.ipad ? 0.6 : 0.58,
      tilt: 1.5,
    }),
    headline(c, {
      text: "Your crew. Your den.",
      kicker: "Party up · 2–4 players",
      x: 0.5,
      y: 0.035,
      align: "center",
      size: c.ipad ? 8 : 9.5,
    }),
    sticker(c, `${Object.keys(DENS).length} dens`, {
      x: c.ipad ? 0.5 : 0.905,
      y: c.ipad ? 0.93 : 0.452,
      rot: c.ipad ? -4 : 6,
      kind: "gold",
    }),
  ].join("");

const PROPOSALS: Record<string, Shot> = {
  den: { scene: "party", color: "mode-room", compose: den },
};

/** What SWAP puts in this subject's place, if anything. */
export function proposalFor(scene: string): Shot | undefined {
  const name = (process.env.SWAP ?? "")
    .split(",")
    .map((pair) => pair.split(":"))
    .find(([from]) => from === scene)?.[1];
  if (!name) return undefined;
  if (!PROPOSALS[name])
    throw new Error(
      `app store shots: SWAP asks for "${name}" in place of ${scene}; it takes ${Object.keys(PROPOSALS).join(", ")}`,
    );
  return PROPOSALS[name];
}
