/**
 * Which of our functions a frame's time goes to: the same fight stepped on a
 * stopped clock under the browser's profiler, a function's own time and what
 * it calls, in ms a frame.
 */
import { test } from "@playwright/test";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import {
  replayPage,
  settleFight,
  startFight,
  stepFight,
} from "../../../tests/visual/replayed-fight";
import { FIGHT, PLAY_SECONDS, record } from "./settings";

interface Node {
  id: number;
  callFrame: { functionName: string; url: string; lineNumber: number };
  children?: number[];
}

/** A file's place in its checkout, so that two builds' names pair up. */
const fileOf = (url: string) =>
  url
    .replace(/\?.*/, "")
    .replace(/^https?:\/\/[^/]+\//, "")
    .replace(/^.*\/(?=(apps|packages|tests|node_modules)\/)/, "");

test("profile", async ({ browser }) => {
  const page = await replayPage(browser, FIGHT.level, { perf: true });
  await page.clock.install();
  await skipTour(page);
  await openHub(page);
  await startFight(page, FIGHT);
  await settleFight(page);
  // Every skill once first, so the profile sees code already warm.
  await stepFight(page, 60);
  const drawn = () =>
    page.evaluate(() => (window as any).__battle.loop.frame as number);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.setSamplingInterval", { interval: 100 });
  const from = await drawn();
  await cdp.send("Profiler.start");
  await stepFight(page, PLAY_SECONDS * 30);
  const { profile } = await cdp.send("Profiler.stop"),
    frames = (await drawn()) - from;
  const nodes = new Map((profile.nodes as Node[]).map((n) => [n.id, n])),
    own = new Map<number, number>();
  profile.samples!.forEach((id, i) =>
    own.set(id, (own.get(id) ?? 0) + profile.timeDeltas![i]! / 1000),
  );
  const nameOf = ({ callFrame: c }: Node) =>
    `${c.functionName || `(line ${c.lineNumber + 1})`} ${fileOf(c.url)}`;
  /** name: [its own ms a frame, with all it calls]. */
  const spent: Record<string, [number, number]> = {};
  const walk = (id: number, above: Set<string>): number => {
    const node = nodes.get(id)!,
      name = nameOf(node),
      mine = own.get(id) ?? 0,
      within = new Set(above).add(name);
    let total = mine;
    for (const child of node.children ?? []) total += walk(child, within);
    const sum = (spent[name] ??= [0, 0]);
    sum[0] += mine / frames;
    // A function that calls itself counts once.
    if (!above.has(name)) sum[1] += total / frames;
    return total;
  };
  walk(profile.nodes[0]!.id, new Set());
  const fought = await page.evaluate(() => (window as any).__fought);
  record({ profile: spent, frames, fought });
});
