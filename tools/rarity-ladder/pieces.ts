import { LOOK_ITEMS, CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
export interface Piece { id: string; slot: "entrance" | "victory"; tier: string; name: string; from: "shop" | "earned" | "skin"; price?: number }
export const pieces = (): Piece[] => [
  ...[...LOOK_ITEMS, ...RAID_REWARDS, ...REWARD_ITEMS].filter((i: any) => i.slot === "entrance" || i.slot === "victory").map((i: any): Piece => ({
    id: i.id, slot: i.slot, tier: cosmeticTier(i.id), name: i.name, from: LOOK_ITEMS.includes(i) ? "shop" : "earned", price: i.price })),
  ...CHAMPION_SKINS.filter((s) => s.champion === "voltkit" && ["legendary", "mythical"].includes(s.rarity)).flatMap((s) =>
    (["entrance", "victory"] as const).map((slot): Piece => ({ id: s.id, slot, tier: cosmeticTier(s.id), name: s.name, from: "skin", price: (s as any).price }))),
];
