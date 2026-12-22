import { describe, expect, it } from "vitest";
import { RoomRecords } from "../../apps/server/src/room-record";
import { Arena } from "../../apps/server/src/simulation";

/*
 * The room record's views must behave exactly as the WeakMap and WeakSet
 * they replaced (room-record.ts, code-health plan step S8): the same
 * answers to get, has, set, add and delete, step by step, side by side.
 */
describe("room record", () => {
  it("a value field answers as a WeakMap", () => {
    const records = new RoomRecords();
    const view = records.map("pickClocks");
    const real = new WeakMap<Arena, number>();
    const a = new Arena("AAAAAA");
    const b = new Arena("BBBBBB");
    const both = <T>(run: (m: WeakMap<Arena, number>) => T) => {
      const got = run(view);
      expect(got === view ? "self" : got).toEqual(
        ((r) => (r === real ? "self" : r))(run(real)),
      );
    };
    both((m) => m.get(a));
    both((m) => m.has(a));
    both((m) => m.delete(a));
    both((m) => m.set(a, 5));
    both((m) => m.get(a));
    both((m) => m.has(a));
    both((m) => m.has(b));
    both((m) => m.set(a, 0));
    both((m) => m.get(a));
    both((m) => m.delete(a));
    both((m) => m.delete(a));
    both((m) => m.has(a));
    both((m) => m.get(a));
  });

  it("a field set to undefined is still there, as in a WeakMap", () => {
    const records = new RoomRecords();
    const view = records.map("raidSaves");
    const a = new Arena("AAAAAA");
    view.set(a, undefined as unknown as string);
    expect(view.has(a)).toBe(true);
    expect(view.delete(a)).toBe(true);
    expect(view.has(a)).toBe(false);
  });

  it("a flag field answers as a WeakSet", () => {
    const records = new RoomRecords();
    const view = records.set("customRooms");
    const real = new WeakSet<Arena>();
    const a = new Arena("AAAAAA");
    const both = <T>(run: (s: WeakSet<Arena>) => T) => {
      const got = run(view);
      expect(got === view ? "self" : got).toEqual(
        ((r) => (r === real ? "self" : r))(run(real)),
      );
    };
    both((s) => s.has(a));
    both((s) => s.delete(a));
    both((s) => s.add(a));
    both((s) => s.add(a));
    both((s) => s.has(a));
    both((s) => s.delete(a));
    both((s) => s.delete(a));
    both((s) => s.has(a));
  });

  it("keeps each room's fields together, and rooms apart", () => {
    const records = new RoomRecords();
    const quick = records.map("quickRooms");
    const custom = records.set("customRooms");
    const a = new Arena("AAAAAA");
    const b = new Arena("BBBBBB");
    expect(records.of(a)).toEqual({});
    quick.set(a, "bot");
    custom.add(a);
    custom.add(b);
    expect(records.of(a)).toEqual({ quickRooms: "bot", customRooms: true });
    expect(records.of(b)).toEqual({ customRooms: true });
    custom.delete(a);
    expect(records.of(a)).toEqual({ quickRooms: "bot" });
    expect(Object.prototype.toString.call(quick)).toBe("[object WeakMap]");
    expect(Object.prototype.toString.call(custom)).toBe("[object WeakSet]");
  });
});
