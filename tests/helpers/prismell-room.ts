import { io } from "socket.io-client";
import { createArenaServer } from "../../apps/server/src/server";
import type { PrismatailArena } from "../../apps/server/src/raid-prismatail";
import {
  blankInput,
  unpackSnapshot,
  type Input,
  type Reply,
  type Snapshot,
  type WireSnapshot,
} from "../../packages/shared/src/index";
import { PRISMATAIL } from "../../packages/shared/src/raid-prismatail";
import { fakeAccounts } from "./accounts";

export type PrismellRoom = Awaited<ReturnType<typeof prismellRoom>>;

/**
 * One raider in a Prismell fight, through a real socket. The boss never
 * attacks and the test plays each tick, so nothing depends on the clock.
 */
export async function prismellRoom() {
  const accounts = fakeAccounts();
  const server = createArenaServer({
    accounts: accounts.provider,
    autoTick: false,
  });
  await new Promise<void>((resolve) =>
    server.http.listen(0, "127.0.0.1", resolve),
  );
  const address = server.http.address();
  if (!address || typeof address === "string") throw Error("No server address");
  const socket = io(`http://127.0.0.1:${address.port}`, {
    auth: { accessToken: accounts.add(false).token },
    transports: ["websocket"],
    reconnection: false,
  });
  await new Promise<void>((resolve, reject) => {
    socket.once("connect", resolve);
    socket.once("connect_error", reject);
  });
  let seen: Snapshot | undefined,
    seq = 0;
  socket.on("state", (s: WireSnapshot) => (seen = unpackSnapshot(s)));
  const request = (event: string, data: unknown) =>
    new Promise<Reply>((resolve, reject) =>
      socket
        .timeout(2000)
        .emit(event, data, (error: Error | null, reply: Reply) =>
          error ? reject(error) : resolve(reply),
        ),
    );
  const room = await request("create", {
    name: "One",
    mode: "raid",
    boss: "prismatail",
  });
  if (!room.ok) throw Error(`No Prismell room: ${room.error}`);
  const arena = server.rooms.get(room.code!) as PrismatailArena;
  arena.start();
  arena.phase = "playing";
  arena.deadline = 1e9;
  Object.assign(arena, { nextAttack: Infinity });
  const me = arena.players.find((p) => p.id === room.id)!;

  /** The app's next input, not sent yet. */
  const input = (
    aim: { x: number; y: number },
    extra: Partial<Input> = {},
  ): Input => ({
    ...blankInput(),
    seq: ++seq,
    aimX: aim.x,
    aimY: aim.y,
    ...extra,
  });
  /** Everything sent so far reaches the server, which plays one tick. */
  const tick = async () => {
    await request("rtt", {});
    server.step();
    await request("rtt", {});
  };
  const play = async (
    aim: { x: number; y: number },
    extra?: Partial<Input>,
  ) => {
    socket.emit("input", input(aim, extra));
    await tick();
  };
  return {
    arena,
    me,
    input,
    tick,
    play,
    emit: (event: string, data: unknown) => void socket.emit(event, data),
    seen: () => seen!,
    seq: () => seq,
    angles: () => arena.raid.mirrors!.map((m) => m.angle),
    /** Stand above or below a mirror, away from the others, at the button's edge. */
    async standBy(index: number) {
      const m = PRISMATAIL.mirrors[index],
        away = m.y < 450 ? -1 : 1;
      Object.assign(me, {
        x: m.x - 11.23,
        y: m.y + away * 143.37,
        vx: 0,
        vy: 0,
      });
      // The app sees where it stands (snapshots go out every other tick).
      for (let i = 0; i < 4; i++) await play({ x: 1300, y: 450 });
      return seen!.players.find((p) => p.id === me.id)!;
    },
    async close() {
      socket.disconnect();
      await server.close();
    },
  };
}
