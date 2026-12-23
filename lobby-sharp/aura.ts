import { CHARACTERS } from "/home/user/element-arena/packages/shared/src/index";
import { auraScale } from "/home/user/element-arena/apps/client/src/aura-size";
import * as G from "/home/user/element-arena/apps/client/src/ground";
import * as F from "/home/user/element-arena/apps/client/src/fighter-art";
import { SELECTION_PREVIEW as S, stageGroundPoint, lobbyPad, SHOP_PREVIEW as P, previewAuraScale } from "/home/user/element-arena/apps/client/src/shop-preview-layout";
const fs = (G as any).menuFootprintScale ?? (F as any).menuFootprintScale;
let w = { side: 1e9, top: 1e9, down: 1e9, c: "" } as any; let max = 0; const rows: any[] = [];
for (const c of Object.keys(CHARACTERS) as any[]) for (const [n, floor, pad] of [["lobby friend", G.LOBBY_FLOOR_Y, lobbyPad()], ["lobby you", G.LOBBY_FLOOR_Y, lobbyPad({}, true)], ["roster/pick", G.STAGE_FLOOR_Y, { x: 0, top: 0, bottom: 0 }]] as any[]) {
  const s = auraScale(2) * fs(c), raise = F.stageLift(c, floor), g = stageGroundPoint(S, c, raise, true);
  rows.push([n, c, s.toFixed(2), Math.round(Math.min(g.x, S.width - g.x) + pad.x - 70 * s), Math.round(g.y + pad.top - 96 * s), Math.round(S.height + pad.bottom - g.y - 20 * s)]); }
for (const n of ["lobby friend", "lobby you", "roster/pick"]) for (const [k, i] of [["side", 3], ["top", 4], ["down", 5]] as any) { const r = rows.filter((r) => r[0] === n).sort((a, b) => a[i] - b[i])[0]; console.log(n, k, "least room left", r[i], "framing px", r[1], "scale", r[2]); }
