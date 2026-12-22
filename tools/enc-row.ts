// enc-row.ts <stage> <health[,health…]> [json fields for the stage]: STORY_STAGE_OVERRIDE with each foe's encoreHealth
import { STORY_CHAPTERS } from "/home/user/element-arena/packages/shared/src/story/catalog.ts";
const [id, h, extra] = process.argv.slice(2); const hs = h.split(",").map(Number);
const s = STORY_CHAPTERS.flatMap((c) => c.stages).find((x) => x.id === id)!;
console.log(JSON.stringify({ [id]: { ...JSON.parse(extra ?? "{}"), foes: s.foes.map((f: any, i: number) => ({ ...f, encoreHealth: hs[i] ?? hs[0] })) } }));
