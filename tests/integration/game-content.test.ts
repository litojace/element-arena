import { afterEach, beforeEach, expect, it } from "vitest";
import { io, type Socket } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import { fakeAccounts } from "../helpers/accounts";
import { ABILITY_IDS } from "../../packages/shared/src/index";

// On connecting, the server says which abilities it knows, so an iPhone app
// built before a new skill can say it is out of date (app-outdated.ts).
let server: ReturnType<typeof createArenaServer>, socket: Socket | undefined;
beforeEach(async () => {
  server = createArenaServer({
    accounts: fakeAccounts().provider,
    autoTick: false,
    appStoreVersion: async () => "1.4",
  });
  await new Promise<void>((r) => server.http.listen(0, "127.0.0.1", r));
});
afterEach(async () => {
  socket?.disconnect();
  await server.close();
});

it("sends every ability id it knows on connecting", async () => {
  const { port } = server.http.address() as { port: number };
  socket = io(`http://127.0.0.1:${port}`, {
    transports: ["websocket"],
    reconnection: false,
  });
  const sent = await new Promise<{ abilities: string[] }>((r) =>
    socket!.once("game-content", r),
  );
  expect(sent.abilities).toEqual([...ABILITY_IDS]);
  // Small enough to send on every connection.
  expect(JSON.stringify(sent).length).toBeLessThan(8000);
});

it("sends the App Store's version of the app and where to get it", async () => {
  const { port } = server.http.address() as { port: number };
  socket = io(`http://127.0.0.1:${port}`, {
    transports: ["websocket"],
    reconnection: false,
  });
  const sent = await new Promise<unknown>((r) => socket!.once("app-store", r));
  expect(sent).toEqual({
    version: "1.4",
    url: "https://apps.apple.com/app/id6834571864",
  });
});
