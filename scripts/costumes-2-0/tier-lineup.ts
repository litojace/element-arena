// A champion in one skin of each rarity, side by side, at Shop size and at
// battle size, to see that a skin fits its rank
// (docs/fashion-collections.md, "The rarity ladder").
//   npx tsx scripts/costumes-2-0/tier-lineup.ts <out.png> <champion>…
// SKINS=wayfarer,hero-squad picks collections; the first of a rarity otherwise.
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { picture, saveSheet } from "../champion-redesign/sheet";

// The sheet is for a review: what waits for its yes is shown as it will be.
offerWaiting();

const RANKS = ["common", "rare", "epic", "legendary", "mythical"] as const;
type Rank = (typeof RANKS)[number];
/** Drawn for the 2.0 bodies already, so the ones to measure others against. */
const MARKS = ["hon-viet"];
const SHOP_PX = 330,
  BATTLE_PX = 78,
  VIEW = "-22 -26 244 222";

const [, , out, ...champions] = process.argv;
const asked = [...(process.env.SKINS?.split(",") ?? []), ...MARKS];

const skinOf = (id: string, rank: Rank) => {
  const own = CHAMPION_SKINS.filter(
    (s) => s.rarity === rank && s.id.startsWith(`${id}-`),
  );
  // The first asked for wins, also over a mark of the same rarity.
  const skin =
    asked.flatMap((name) => own.filter((s) => s.id === `${id}-${name}`))[0] ??
    own[0];
  if (!skin) throw new Error(`tier-lineup: ${id} has no ${rank} skin`);
  return skin.id;
};
const figure = (id: CharacterId, skin: string, px: number, caption = "") =>
  `<figure style="width:${px}px">${picture(id, POLISHED[id]!, {
    look: { skin, stage: 3 },
    viewBox: VIEW,
  })}${caption && `<figcaption>${caption}</figcaption>`}</figure>`;
const lineup = (id: CharacterId) => {
  const skins = RANKS.map((rank) => ({ rank, skin: skinOf(id, rank) }));
  return `<h2>${id}</h2><div class="row">${skins
    .map(({ rank, skin }) =>
      figure(id, skin, SHOP_PX, `${rank}: ${skin.slice(id.length + 1)}`),
    )
    .join("")}</div><div class="row small">${skins
    .map(({ skin }) => `<div>${figure(id, skin, BATTLE_PX)}</div>`)
    .join("")}</div>`;
};
void saveSheet(
  out!,
  champions.map((id) => lineup(id as CharacterId)).join(""),
  `main{padding:10px}h2{margin:4px 0;text-transform:capitalize}.small div{width:${SHOP_PX}px;display:grid;place-items:center}`,
);
