import { rigAssets } from "/home/user/element-arena/apps/client/src/animation/assets";
import { CHARACTERS } from "/home/user/element-arena/packages/shared/src/index";
const area = (id: any, skin: any) => rigAssets(id, skin, ["down"]).reduce((n, a) => n + a.width * a.height, 0);
const own = area("voltkit", null), gm = area("voltkit", { skin: "voltkit-goldmend", stage: 3 });
const all = Object.keys(CHARACTERS).map((c) => area(c, null)); const avg = all.reduce((a, b) => a + b) / all.length, max = Math.max(...all);
const MB = (px: number) => (px * 4 / 1e6).toFixed(1);
for (const [d, m, n, cm, cn] of [["ipad13", 4, process.argv[2], 1625 * 2063, 1820 * 2288], ["ipad11", 4, process.argv[3], 1625 * 2063, 1538 * 1932], ["promax", 3, process.argv[4], 975 * 1238, 1281 * 1611], ["iphone16", 2.5, process.argv[5], 813 * 1031, 1053 * 1323], ["se", 2, process.argv[6], 650 * 825, 644 * 808]] as any)
  console.log(d, `tex ${m}→${n} | own look ${MB(own * m * m)}→${MB(own * n * n)} MB | Goldmend III (with own parts) ${MB((own + gm) * m * m)}→${MB((own + gm) * n * n)} | avg champion ${MB(avg * m * m)}→${MB(avg * n * n)} | canvas ${MB(cm)}→${MB(cn)}`);
