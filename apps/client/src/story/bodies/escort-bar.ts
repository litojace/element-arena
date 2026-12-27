/**
 * The health of whoever you look after: a small bar under its feet, in the
 * party list's colors (screens/raid-party.css).
 */
import { RULES, type Snapshot } from "@arena/shared";
import { LOW_HEALTH } from "../../raid-party";
import type { BodyFrame } from "./body-drawing";

/** Its size and how far under the body's middle it is (world px). */
const BAR = { width: 50, height: 6, under: 42, rim: 2 };
const INK = 0x0d0d0f;
const FINE = 0x6fdc9a;
const LOW = 0xffa64d;

/** How much of its health it has (0–1); undefined for anyone else. */
export function escortShare(state: Snapshot, bodyId: string) {
  const escort = state.story?.escort;
  const body = state.players.find((p) => p.id === bodyId);
  if (!body || escort?.id !== bodyId) return undefined;
  return Math.max(0, Math.min(1, body.hp / escort.health));
}

export function drawEscortBar({ state, body, x, y, layerAt }: BodyFrame) {
  const share = escortShare(state, body.id);
  if (share === undefined) return;
  const { width, height, under, rim } = BAR;
  const left = x - width / 2,
    top = y + under;
  // Over everyone and every stone, as a name plate is.
  layerAt("escort-bar", RULES.height)
    .fillStyle(INK, 0.85)
    .fillRect(left - rim, top - rim, width + rim * 2, height + rim * 2)
    .fillStyle(share <= LOW_HEALTH ? LOW : FINE, 1)
    .fillRect(left, top, width * share, height);
}
