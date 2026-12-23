// Dev only: the stage as measured in the frame it changes, against as it settles.
import { test } from "@playwright/test";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import { openLobby, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const LEAD = "44444444-4444-4444-8444-444444444444", ME = "11111111-1111-4111-8111-111111111111";
const SEATS = [{ id: LEAD, name: "Leader", character: "tidefin", den: "club", keepers: DEN_KEEPER_IDS }, { id: ME, name: "tester", character: "voltkit" }, { id: "33333333-3333-4333-8333-333333333333", name: "Pal", character: "pyranda" }, { id: "66666666-6666-4666-8666-666666666666", name: "Bo", character: "lumoth" }];
for (const size of ["667x375", "844x390", "852x393", "1024x768", "1440x900"]) for (const still of [false, true])
  test(`${size} ${still ? "calm" : "normal"}`, async ({ browser }) => {
    test.setTimeout(200_000);
    const [w, h] = size.split("x").map(Number);
    const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 1400, hasTouch: w < 1400, reducedMotion: still ? "reduce" : "no-preference" });
    const page = await c.newPage(); await skipTour(page);
    await page.addInitScript((ids) => { (window as any).__dens = { den: "club", owned: [] }; (window as any).__keepers = { friends: ids, home: ids, waiting: [] }; }, DEN_KEEPER_IDS);
    await page.route("**/den-keepers/layer.ts*", async (route) => {
      const r = await route.fetch(); let body = await r.text();
      const at = "const seen = measureSight(stage, camera);"; if (!body.includes(at)) throw new Error("no " + at);
      body = body.replace(at, `const __t = performance.now(); ${at} (window.__seen ??= []).push({ t: performance.now(), ms: performance.now() - __t, seen, had: !!sight, same: !!(sight && seen && sameSight(sight, seen)) });`);
      await route.fulfill({ response: r, body });
    });
    await openLobby(page); if (w === 852) await setInsets(page, ISLAND);
    await page.waitForTimeout(3000);
    const go = async (n: number) => {
      await page.evaluate(([p]) => { (window as any).__seen = []; (window as any).__at = performance.now(); (window as any).__sock.fire("party", p); }, [n === 1 ? null : { code: "PARTY9", leader: LEAD, members: SEATS.slice(0, n), room: null, invites: [] }]);
      await page.waitForTimeout(1500);
      const s = await page.evaluate(() => { const w = window as any; return w.__seen.map((x: any) => ({ ...x, t: Math.round(x.t - w.__at) })); });
      const first = s[0]?.seen, last = s.at(-1)?.seen;
      const far = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
      const worst = first && last ? [far(first.view, last.view), ...first.fighters.map((f: any, i: number) => Math.max(...f.parts.map((p: number[], k: number) => far(p, last.fighters[i]?.parts[k] ?? [1e9, 1e9, 1e9, 1e9])))), "ctl", first.controls.length === last.controls.length ? Math.max(0, ...first.controls.map((p: number[], i: number) => far(p, last.controls[i]))) : `${first.controls.length}!=${last.controls.length}`, "sg", first.signs.length, last.signs.length] : ["none"];
      console.log(size, still ? "calm" : "normal", "to", n, s.map((x: any) => `${x.t}ms ${x.same ? "same" : "new"} (${x.ms.toFixed(1)}ms)`).join(", "), "| off:", worst.map((v: any) => typeof v === "number" ? Math.round(v * 10) / 10 : v).join(" "));
    };
    for (const n of [4, 1, 2, 3, 1]) await go(n);
    await c.close();
  });
