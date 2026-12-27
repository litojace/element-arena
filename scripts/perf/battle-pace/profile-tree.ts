import type { CDPSession } from "@playwright/test";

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

/** Parts of the game a frame's work is asked by: the first that fits. */
const PARTS: [string, RegExp][] = [
  ["move", /src\/(?:skill-fx|ultimate-fx|boss-skills)\/(.+)\.ts$/],
  ["old moves", /src\/(skill-fx-[^/]+)\.ts$/],
  ["fighters' rigs", /src\/animation\/rig\.ts$/],
  ["shapes to triangles", /src\/graphics-render\.ts$/],
  ["skins and auras", /src\/skins\//],
  ["pets", /src\/pets\//],
  ["effects engine", /src\/fx-engine\.ts$/],
  ["HUD", /src\/battle\/battle-hud\.ts$/],
  ["sound", /src\/(?:skill-audio\/|audio\.ts)/],
];
/** Who asked for the work of function `name`: a move's helpers count to it. */
function asker(name: string, from: string) {
  if (from.startsWith("move ") || from === "shapes to triangles") return from;
  for (const [part, files] of PARTS) {
    const found = files.exec(name);
    if (found) return found[1] ? `${part} ${found[1]}` : part;
  }
  return from;
}

/** The browser's profiler over whatever `play` does. */
export async function profiled(cdp: CDPSession, play: () => Promise<void>) {
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.setSamplingInterval", { interval: 100 });
  await cdp.send("Profiler.start");
  await play();
  return (await cdp.send("Profiler.stop")).profile;
}

/** What a profile spent, in ms a frame: by function, and by who asked. */
export function spentBy(
  profile: Awaited<ReturnType<typeof profiled>>,
  frames: number,
) {
  const nodes = new Map((profile.nodes as Node[]).map((n) => [n.id, n])),
    own = new Map<number, number>();
  profile.samples!.forEach((id, i) =>
    own.set(id, (own.get(id) ?? 0) + profile.timeDeltas![i]! / 1000),
  );
  const nameOf = ({ callFrame: c }: Node) =>
    `${c.functionName || `(line ${c.lineNumber + 1})`} ${fileOf(c.url)}`;
  /** By function: [its own ms a frame, with all it calls]. */
  const spent: Record<string, [number, number]> = {};
  /** ms a frame by the part of the game that asked for it (asker). */
  const by: Record<string, number> = {};
  const walk = (id: number, above: Set<string>, from: string): number => {
    const node = nodes.get(id)!,
      name = nameOf(node),
      mine = own.get(id) ?? 0,
      within = new Set(above).add(name),
      asked = asker(name, from);
    by[asked] = (by[asked] ?? 0) + mine / frames;
    let total = mine;
    for (const child of node.children ?? [])
      total += walk(child, within, asked);
    const sum = (spent[name] ??= [0, 0]);
    sum[0] += mine / frames;
    // A function that calls itself counts once.
    if (!above.has(name)) sum[1] += total / frames;
    return total;
  };
  walk(profile.nodes[0]!.id, new Set(), "the rest");
  return { profile: spent, by };
}
