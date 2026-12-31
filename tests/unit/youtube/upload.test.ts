import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { CHUNK, sendFile } from "../../../scripts/youtube/upload.mjs";

// The resumable upload against a real local server, because the protocol
// leans on what fetch does with a 308, a Range header and a cut connection.
const SIZE = CHUNK * 2 + 1000;
const bytes = new Uint8Array(SIZE).map((_, i) => i % 251);
let server: Server;
afterEach(() => server?.close());

type Step = "take" | "take, then cut" | "cut" | "fail" | "gone" | "stall";

/** A session that keeps what it gets; `steps` says how each chunk goes ("take" after them). */
async function upload(steps: Step[]) {
  const kept: Buffer[] = [];
  const ranges: string[] = [];
  const held = () => kept.reduce((n, b) => n + b.length, 0);
  server = createServer(async (req, res) => {
    const parts: Buffer[] = [];
    for await (const part of req) parts.push(part);
    const range = req.headers["content-range"]!;
    ranges.push(range);
    const answer = () => {
      if (held() === SIZE) return res.writeHead(201).end('{"id":"vid1"}');
      const headers = held() ? { range: `bytes=0-${held() - 1}` } : {};
      return res.writeHead(308, headers).end();
    };
    if (range.startsWith("bytes */")) return answer();
    const step = steps.shift() ?? "take";
    if (step.startsWith("take")) {
      expect(range.startsWith(`bytes ${held()}-`)).toBe(true);
      kept.push(Buffer.concat(parts));
    }
    if (step.endsWith("cut")) return req.socket.destroy();
    if (step === "fail") return res.writeHead(503).end();
    if (step === "gone") return res.writeHead(404).end();
    return answer();
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const { port } = server.address() as AddressInfo;
  const result = sendFile({
    fetch,
    headers: {},
    session: `http://127.0.0.1:${port}/`,
    bytes,
    log: { say() {} },
    wait: async () => {},
  } as any);
  return { result, ranges, whole: () => Buffer.concat(kept).equals(bytes) };
}

describe("sending a film", () => {
  it.each<[string, Step[]]>([
    ["in one go", []],
    ["over a cut that lost a chunk", ["take", "cut"]],
    ["over a cut that kept the chunk", ["take, then cut"]],
    ["over a server error", ["fail", "take", "fail"]],
    ["when the last answer is lost", ["take", "take", "take, then cut"]],
  ])("arrives whole %s", async (_, steps) => {
    const { result, whole } = await upload(steps);
    expect(await result).toBe("vid1");
    expect(whole()).toBe(true);
  });

  it("asks the session how far it got after a cut", async () => {
    const { result, ranges } = await upload(["cut"]);
    await result;
    expect(ranges[1]).toBe(`bytes */${SIZE}`);
  });

  it.each<[string, Step, RegExp]>([
    ["the session is gone", "gone", /404.*Look at the channel/],
    ["it never goes through", "cut", /gave up.*Look at the channel/],
    ["it answers but keeps nothing", "stall", /gave up.*Look at the channel/],
  ])("stops when %s", async (_, step, why) => {
    const { result } = await upload(Array(50).fill(step));
    await expect(result).rejects.toThrow(why);
  });
});
