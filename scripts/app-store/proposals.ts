/**
 * Subjects proposed for 2.0, each in the place of one of today's ten, for the
 * owner to judge beside it. SWAP=roulette:weekly,plaza:den renders them in
 * (with APP_STORE_OUT, so today's set stays); the scenes are in
 * proposal-scenes.ts.
 */
import type { CharacterId } from "../../packages/shared/src/index";
import { SPIRE_WEEKLY_FLOORS } from "../../packages/shared/src/spire-weekly";
import { DENS } from "../../packages/shared/src/lobby-dens";
import { weekly as WORDS } from "../../apps/client/src/i18n/areas/weekly/en";
import { headline, screen, sticker, type Ctx, type Shot } from "./compose";
import { ACTS, actor, mirrored, speedLines, type Actor } from "./figures";

/** Three of the weekly rules, each acted out by a champion, and its name under it. */
const RULES: {
  name: string;
  id: CharacterId;
  /** On the iPhone, and what differs on the iPad. */
  act: Actor;
  ipad: Partial<Actor>;
  tag: { x: number; y: number; rot: number };
  ipadTag: { x: number; y: number };
}[] = [
  {
    name: WORDS["weekly.rule.big-friends.name"],
    id: "terradon",
    act: { x: 0.68, y: 0.975, h: 46, mood: "happy", pose: ACTS.stomp },
    ipad: { x: 0.665, h: 29 },
    tag: { x: 0.68, y: 0.44, rot: -5 },
    ipadTag: { x: 0.7, y: 0.48 },
  },
  {
    name: WORDS["weekly.rule.zoomies.name"],
    id: "auralynx",
    act: {
      x: 0.885,
      y: 0.975,
      h: 30,
      mood: "normal",
      pose: mirrored(ACTS.tuck),
      rot: 12,
      air: 8,
    },
    ipad: { x: 0.885, h: 22, air: 6 },
    tag: { x: 0.885, y: 0.47, rot: 5 },
    ipadTag: { x: 0.897, y: 0.59 },
  },
];

const weekly = (c: Ctx) =>
  [
    screen(c, { x: 0.045, y: c.ipad ? 0.3 : 0.27, w: 0.5, tilt: -2 }),
    speedLines(c, {
      x: c.ipad ? 0.8 : 0.82,
      y: 0.86,
      angle: -8,
      len: c.ipad ? 7 : 9,
      n: 3,
    }),
    ...RULES.map(({ id, act, ipad }) =>
      actor(c, id, { ...act, ...(c.ipad ? ipad : {}), z: 6 }),
    ),
    ...RULES.map(({ name, tag, ipadTag }) =>
      sticker(c, name, { ...tag, ...(c.ipad ? ipadTag : {}), kind: "gold" }),
    ),
    headline(c, {
      text: "New rule.\nEvery Monday.",
      kicker: `Spire weekly challenge · ${SPIRE_WEEKLY_FLOORS} floors`,
      x: 0.96,
      y: c.ipad ? 0.06 : 0.05,
      align: "right",
      size: c.ipad ? 8 : 9.5,
      rot: 2,
    }),
    sticker(c, "New", {
      x: c.ipad ? 0.13 : 0.09,
      y: c.ipad ? 0.26 : 0.25,
      rot: -10,
      kind: "new",
    }),
  ].join("");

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
  weekly: { scene: "weekly", color: "mode-spire", compose: weekly },
  den: { scene: "party", color: "mode-room", compose: den },
};

/** What SWAP puts in this subject's place, if anything. */
export function proposalFor(scene: string): Shot | undefined {
  const name = (process.env.SWAP ?? "")
    .split(",")
    .map((pair) => pair.split(":"))
    .find(([from]) => from === scene)?.[1];
  if (!name) return undefined;
  const shot = PROPOSALS[name];
  if (!shot)
    throw new Error(
      `app store shots: SWAP asks for "${name}" in place of ${scene}; the proposals are ${Object.keys(PROPOSALS).join(", ")}`,
    );
  return shot;
}
