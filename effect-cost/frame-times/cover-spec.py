"""cover-spec.py REPO: write tests/visual/zz-cover.spec.ts there: effect-budget's own casts of every champion
(all 18, one at a time, High), where each shape drawn with a kept cut is also cut by earcut, and the two are
held together at a grid of points in the shape's box: how many triangles of each lie over every point."""
import sys
r=sys.argv[1]; s=open(f"{r}/tests/visual/effect-budget.spec.ts").read()
SEEN=r'''
const COVER = `
export function keptCuts(earcut) {
  const seen = (globalThis.__cuts ??= { drawn: 0, asked: 0, points: 0, differ: 0, shapes: 0, worst: [] });
  const cutOf = keptOnly((flat) => (seen.asked++, earcut(flat)));
  const over = (flat, cut, x, y) => {
    let n = 0;
    for (let i = 0; i < cut.length; i += 3) {
      const a = cut[i] * 2, b = cut[i + 1] * 2, c = cut[i + 2] * 2,
        p = (flat[b] - flat[a]) * (y - flat[a + 1]) - (flat[b + 1] - flat[a + 1]) * (x - flat[a]),
        q = (flat[c] - flat[b]) * (y - flat[b + 1]) - (flat[c + 1] - flat[b + 1]) * (x - flat[b]),
        r = (flat[a] - flat[c]) * (y - flat[c + 1]) - (flat[a + 1] - flat[c + 1]) * (x - flat[c]);
      if ((p > 0 && q > 0 && r > 0) || (p < 0 && q < 0 && r < 0)) n++;
    }
    return n;
  };
  return (flat) => {
    const before = seen.asked, cut = cutOf(flat);
    seen.drawn++;
    if (seen.asked !== before) return cut;
    const own = earcut(flat);
    let x0 = 1/0, x1 = -1/0, y0 = 1/0, y1 = -1/0, differ = 0;
    for (let i = 0; i < flat.length; i += 2) {
      x0 = Math.min(x0, flat[i]); x1 = Math.max(x1, flat[i]);
      y0 = Math.min(y0, flat[i + 1]); y1 = Math.max(y1, flat[i + 1]);
    }
    const N = 24;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = x0 + ((i + 0.4837) / N) * (x1 - x0), y = y0 + ((j + 0.5291) / N) * (y1 - y0);
      if (over(flat, cut, x, y) !== over(flat, own, x, y)) differ++;
    }
    seen.points += N * N;
    if (differ) {
      seen.differ += differ; seen.shapes++;
      seen.worst.push({ differ, who: globalThis.__skill, flat: [...flat], kept: [...cut], own: [...own] });
      seen.worst.sort((a, b) => b.differ - a.differ); seen.worst.length = Math.min(seen.worst.length, 12);
    }
    return cut;
  };
}`;
'''
a="async function instrument(page: Page) {\n"; assert a in s
s=s.replace(a,SEEN+a+'''  await page.route(/graphics-list\\/kept-cuts\\.ts/, async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    expect(body).toContain("export function keptCuts(");
    await route.fulfill({
      response,
      body: body.replace("export function keptCuts(", "function keptOnly(") + COVER,
    });
  });
''',1)
a="      const rows = Object.entries(results)"; assert a in s
s=s.replace(a,'''      console.log("COVER " + (await page.evaluate(() => JSON.stringify((window as any).__cuts))));
'''+a,1)
s=s[:s.index("/**\n * Four-player free-for-all")]
open(f"{r}/tests/visual/zz-cover.spec.ts","w").write(s)
