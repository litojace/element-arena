import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";

// How the server hands out the built web client (client-files.ts), over a
// small made-up build.
let folder: string, url: string, server: ReturnType<typeof createArenaServer>;

beforeAll(async () => {
  folder = mkdtempSync(path.join(tmpdir(), "client-files-"));
  const dist = path.join(folder, "apps/client/dist");
  mkdirSync(path.join(dist, "assets"), { recursive: true });
  mkdirSync(path.join(dist, "auth"));
  for (const [file, text] of [
    ["index.html", "the app's page"],
    ["sw.js", "// worker"],
    ["manifest.webmanifest", "{}"],
    ["assets/main-AbCd1234.js", "// main"],
    ["assets/plain.js", "// no hash"],
    ["auth/callback.html", "callback"],
  ] as const)
    writeFileSync(path.join(dist, file), text);
  vi.stubEnv("INIT_CWD", folder);
  server = createArenaServer({
    accounts: fakeAccounts().provider,
    autoTick: false,
  });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  url = `http://127.0.0.1:${(server.http.address() as AddressInfo).port}`;
});
afterAll(async () => {
  vi.unstubAllEnvs();
  await server.close();
  rmSync(folder, { recursive: true });
});

const get = async (address: string) => {
  const res = await fetch(url + address, { redirect: "manual" });
  return {
    status: res.status,
    cache: res.headers.get("cache-control"),
    type: res.headers.get("content-type"),
    text: await res.text(),
  };
};

it("keeps a hashed build file for a year, and asks again for the rest", async () => {
  expect((await get("/assets/main-AbCd1234.js")).cache).toBe(
    "public, max-age=31536000, immutable",
  );
  expect((await get("/assets/plain.js")).cache).not.toContain("immutable");
  for (const address of ["/", "/index.html", "/sw.js", "/manifest.webmanifest"])
    expect((await get(address)).cache, address).toBe("no-cache");
  expect((await get("/manifest.webmanifest")).type).toContain(
    "application/manifest+json",
  );
});
it("answers a missing file with a 404, never the app's page", async () => {
  for (const address of [
    "/assets/gone-AbCd1234.js",
    "/assets/gone",
    "/old.css",
  ])
    expect(await get(address), address).toMatchObject({
      status: 404,
      cache: "no-store",
      text: "Not found",
    });
});
it("answers any other address with the app's page, without a redirect", async () => {
  for (const address of ["/room/ABCD", "/auth/", "/auth"])
    expect(await get(address), address).toMatchObject({
      status: 200,
      cache: "no-cache",
      text: "the app's page",
    });
});
it("leaves /api addresses to the API", async () => {
  expect(await get("/api/nothing")).toMatchObject({
    status: 404,
    text: JSON.stringify({ error: "Unknown API endpoint." }),
  });
});
