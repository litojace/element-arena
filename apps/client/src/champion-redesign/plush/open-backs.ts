/**
 * Looks whose lower back is bare: the coat runs on into the tail with no line
 * over its root. On every other costume something lies over the root (its
 * `overTail`, skins/tailored/over-tail/), so the tail is drawn whole under it.
 */
export const OPEN_BACKS: Readonly<Record<string, readonly string[]>> = {
  voltkit: ["birthstone", "midnight", "peach-fizz", "mint-static", "wayfarer"],
  pyranda: ["birthstone", "snowy", "cinnamon", "plum", "wayfarer"],
  coilemur: ["birthstone", "sifaka", "copper-wire", "blackout", "wayfarer"],
  auralynx: [
    "birthstone",
    "snowshoe",
    "desert",
    "twilight",
    "wayfarer",
    "wa-no-kokoro",
  ],
  cindrake: ["birthstone", "ashen", "coral", "lime-flame"],
  // (The ranger's pouch hangs where its tail comes out.)
  shadopus: ["birthstone", "coral-reef", "deep-blue", "mimic", "tide-pool"],
  tidefin: ["birthstone", "bubblegum", "abyss", "sandbar", "wayfarer"],
};
/** Whether clothes lie over the root of a champion's tail, seen from behind. */
export const coversRoot = (champion: string, skin: string | null) => {
  const look = skin?.replace(`${champion}-`, "");
  return !!look && !OPEN_BACKS[champion]?.includes(look);
};
