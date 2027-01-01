import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  PICTURE_AGAIN_MS,
  PICTURE_STILL_MS,
  PICTURE_TOTAL_MS,
  downloadPicture,
  pictureBytes,
} from "../../apps/client/src/art/picture-download";

/** A connection the test feeds: what each request gets, byte by byte. */
interface Line {
  signal: AbortSignal;
  answer(status?: number): void;
  refuse(why: string): void;
  send(bytes: number): void;
  breakOff(why: string): void;
  end(): void;
}
let lines: Line[];
const run = (ms: number) => vi.advanceTimersByTimeAsync(ms);

beforeEach(() => {
  vi.useFakeTimers();
  lines = [];
  vi.stubGlobal(
    "fetch",
    (_url: string, { signal }: { signal: AbortSignal }) =>
      new Promise<Response>((answered, refused) => {
        let body!: ReadableStreamDefaultController<Uint8Array>;
        const stream = new ReadableStream<Uint8Array>({
          start: (c) => void (body = c),
        });
        signal.addEventListener("abort", () => {
          refused(signal.reason);
          try {
            body.error(signal.reason);
          } catch {
            // It had ended.
          }
        });
        lines.push({
          signal,
          answer: (status = 200) =>
            answered(
              new Response(stream, {
                status,
                headers: { "content-type": "image/webp" },
              }),
            ),
          refuse: (why) => refused(new TypeError(why)),
          send: (bytes) => body.enqueue(new Uint8Array(bytes)),
          breakOff: (why) => body.error(new TypeError(why)),
          end: () => body.close(),
        });
      }),
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** Its end, whichever way, without an unhandled rejection meanwhile. */
const asked = () => {
  const seen: { blob?: Blob; error?: Error } = {};
  void downloadPicture("/court.webp").then(
    (blob) => (seen.blob = blob),
    (error: Error) => (seen.error = error),
  );
  return seen;
};

it("waits for a slow picture as long as bytes come, and counts them", async () => {
  const before = pictureBytes();
  const got = asked();
  lines[0].answer();
  // 30 s in all: twice what a picture once had.
  for (let i = 0; i < 3; i++) {
    await run(10_000);
    expect(got).toEqual({});
    lines[0].send(1000);
    await run(0);
    expect(pictureBytes() - before).toBe(1000 * (i + 1));
  }
  lines[0].end();
  await run(0);
  expect(got.blob).toMatchObject({ size: 3000, type: "image/webp" });
  expect(lines).toHaveLength(1);
});

it("asks again when the connection breaks off, from the start", async () => {
  const got = asked();
  lines[0].refuse("Failed to fetch");
  await run(PICTURE_AGAIN_MS);
  lines[1].answer();
  lines[1].send(700);
  await run(0);
  lines[1].breakOff("network error");
  await run(PICTURE_AGAIN_MS);
  lines[2].answer(503);
  await run(PICTURE_AGAIN_MS);
  lines[3].answer();
  lines[3].send(900);
  lines[3].end();
  await run(0);
  expect(got.blob?.size).toBe(900);
});

it("gives up once nothing at all comes, and says why", async () => {
  const got = asked();
  await run(PICTURE_STILL_MS - 1);
  expect(got).toEqual({});
  await run(1);
  expect(got.error?.message).toBe(`nothing came for ${PICTURE_STILL_MS} ms`);
  expect(lines[0].signal.aborted).toBe(true);
  // Offline: every try fails at once.
  const offline = asked();
  for (let i = 1; !offline.error && i < 60; i++) {
    lines[i]?.refuse("Failed to fetch");
    await run(PICTURE_AGAIN_MS);
  }
  expect(offline.error?.message).toBe(
    `nothing came for ${PICTURE_STILL_MS} ms (Failed to fetch)`,
  );
  const tries = lines.length;
  await run(60_000);
  expect(lines).toHaveLength(tries);
});

it("gives up on a trickle that would hold the match for good", async () => {
  const got = asked();
  lines[0].answer();
  for (let t = 0; t < PICTURE_TOTAL_MS; t += 5000) {
    expect(got, `at ${t} ms`).toEqual({});
    lines[0].send(10);
    await run(5000);
  }
  expect(got.error?.message).toBe(`not whole after ${PICTURE_TOTAL_MS} ms`);
});

it("doesn't ask again for a picture that isn't there", async () => {
  const got = asked();
  lines[0].answer(404);
  await run(0);
  expect(got.error?.message).toBe("HTTP 404");
  await run(60_000);
  expect(lines).toHaveLength(1);
});
