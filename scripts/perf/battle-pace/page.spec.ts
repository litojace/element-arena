/**
 * What the page round the battle's canvas costs, live: its layers, the tiles
 * the browser puts together for each frame, paint and raster work, running
 * animations and who asks for frames. APART=900 puts the enemy off screen,
 * so its arrow shows.
 */
import { test } from "@playwright/test";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import { replayPage, startFight } from "../../../tests/visual/replayed-fight";
import { countFrameAsks, playLive } from "./live-fight";
import { FIGHT, record, SHOT } from "./settings";

test("page", async ({ browser }) => {
  const page = await replayPage(browser, FIGHT.level);
  await page.addInitScript(countFrameAsks);
  await skipTour(page);
  await openHub(page);
  await startFight(page, FIGHT);
  await playLive(page);
  await page.waitForTimeout(6000);
  const cdp = await page.context().newCDPSession(page);
  // Layers
  await cdp.send("DOM.enable");
  await cdp.send("DOM.getDocument", { depth: 0 });
  const paints = new Map<string, number>();
  let layers: any[] = [],
    changes = 0;
  cdp.on("LayerTree.layerTreeDidChange", (e: any) => {
    if (e.layers) {
      layers = e.layers;
      changes++;
    }
  });
  cdp.on("LayerTree.layerPainted", (e: any) =>
    paints.set(e.layerId, (paints.get(e.layerId) ?? 0) + 1),
  );
  await cdp.send("LayerTree.enable");
  await page.waitForTimeout(3000);
  const named: any[] = [];
  for (const l of layers) {
    let name = "";
    if (l.backendNodeId)
      try {
        const { node } = await cdp.send("DOM.describeNode", {
          backendNodeId: l.backendNodeId,
        });
        const a = node.attributes ?? [];
        const g = (k: string) => {
          const i = a.indexOf(k);
          return i < 0 ? "" : a[i + 1];
        };
        name =
          node.localName +
          (g("id") ? "#" + g("id") : "") +
          (g("class") ? "." + g("class").trim().replace(/\s+/g, ".") : "");
      } catch {}
    let why: string[] = [];
    try {
      why = (
        (await cdp.send("LayerTree.compositingReasons", {
          layerId: l.layerId,
        })) as any
      ).compositingReasonIds;
    } catch {}
    named.push({
      name,
      w: l.width,
      h: l.height,
      draws: l.drawsContent,
      painted: l.paintCount,
      inWindow: paints.get(l.layerId) ?? 0,
      why,
    });
  }
  await cdp.send("LayerTree.disable");
  const page1 = await page.evaluate(() => {
    const w = window as any,
      id = (e: any) =>
        e
          ? e.localName +
            (e.id ? "#" + e.id : "") +
            (e.classList?.length ? "." + [...e.classList].join(".") : "")
          : "?";
    const vis = (e: any) =>
      e.checkVisibility?.({
        opacityProperty: true,
        visibilityProperty: true,
      }) ?? true;
    return {
      body: document.body.className,
      canvases: [...document.querySelectorAll("canvas")].map((c) => ({
        at:
          id(c) +
          " in " +
          id(c.parentElement) +
          " < " +
          id(c.parentElement?.parentElement),
        w: c.width,
        h: c.height,
        vis: vis(c),
      })),
      anims: document
        .getAnimations()
        .filter((a) => a.playState === "running")
        .map(
          (a: any) =>
            `${a.animationName ?? a.transitionProperty ?? "js"} on ${id(a.effect?.target)}${a.effect?.pseudoElement ?? ""} vis=${vis(a.effect?.target)}`,
        ),
      nodes: document.querySelectorAll("*").length,
      attrs: w.__battle.renderer.gl.getContextAttributes(),
      quality: w.__arenaPerf?.quality(),
      wh: [w.__battle.renderer.width, w.__battle.renderer.height],
      scale: getComputedStyle(w.__battle.canvas).cssText.length,
    };
  });
  await page.evaluate(() => (window as any).__raf.clear());
  // A trace of 6 s of play.
  const events: any[] = [];
  cdp.on("Tracing.dataCollected", (e: any) => events.push(...e.value));
  await cdp.send("Tracing.start", {
    traceConfig: {
      includedCategories: [
        "devtools.timeline",
        "disabled-by-default-devtools.timeline",
        "cc",
        "viz",
        "disabled-by-default-viz.quads",
      ],
      recordMode: "recordAsMuchAsPossible",
    },
  } as any);
  await page.waitForTimeout(6000);
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
  await cdp.send("Tracing.end");
  await done;
  const sum: Record<string, [number, number]> = {};
  for (const e of events)
    if (e.ph === "X") {
      const s = (sum[e.name] ??= [0, 0]);
      s[0]++;
      s[1] += (e.dur ?? 0) / 1000;
    }
  // What the browser draws for each frame it shows: quads by kind, and their area in device pixels.
  const quads: any = {
    frames: 0,
    tiles: 0,
    area: 0,
    solid: 0,
    mem: 0,
    byLayer: {},
  };
  for (const e of events)
    if (/viz.quads/.test(e.cat) && e.args?.snapshot?.active_tiles) {
      const seen = new Set<string>();
      quads.frames++;
      for (const t of e.args.snapshot.active_tiles) {
        if (
          seen.has(t.id) ||
          t.combined_priority.priority_bin !== "NOW" ||
          t.combined_priority.distance_to_visible
        )
          continue;
        seen.add(t.id);
        quads.mem += t.gpu_memory_usage ?? 0;
        if (t.draw_info.is_solid_color || t.draw_info.is_transparent) {
          quads.solid++;
          continue;
        }
        const [, , w, h] = t.content_rect;
        quads.tiles++;
        quads.area += w * h;
        quads.byLayer[t.layer_id] = (quads.byLayer[t.layer_id] ?? 0) + w * h;
      }
    }
  const raf = await page.evaluate(() => [...(window as any).__raf]);
  if (SHOT) await page.screenshot({ path: SHOT, scale: "css" });
  record({
    far: FIGHT.apart,
    quads,
    layers: named,
    changes,
    page: page1,
    raf,
    trace: Object.fromEntries(
      Object.entries(sum)
        .sort((a, b) => b[1][1] - a[1][1])
        .slice(0, 70),
    ),
  });
});
