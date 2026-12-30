/** In the page: stands in for the props a shot asks for, so that a check hears
 *  what is put where without anything being painted. */
import type { Spot } from "./jumps";

export interface MadeThing {
  /** The maker's name, `ready.box`; none for what a shot draws by itself. */
  made?: string;
  at?: Spot;
}
const isSpot = (it: unknown): it is Spot =>
  typeof it === "object" && it !== null && "x" in it && "y" in it;

/** Stands in for a prop's maker: tells its name and where the prop goes. Read
 *  as a number it is 0, as a list empty. */
const toldAs = (made: string): unknown =>
  new Proxy(() => undefined, {
    get(_, key) {
      if (key === Symbol.toPrimitive) return () => 0;
      if (key === Symbol.iterator) return () => [][Symbol.iterator]();
      if (key === "toJSON") return () => ({ made });
      return toldAs(`${made}.${String(key)}`);
    },
    apply: (_, __, args: unknown[]) => ({
      made,
      at: args.find(isSpot),
      lights: [],
    }),
  });

/** What `await` asks a value for: with one, it would wait for it forever. */
const AWAITED = "then";
/** All makers of a film's props; `painted` are the ones that are really asked,
 *  because shots take what they paint apart. */
export const toldMakers = <Makers extends object>(
  painted: Partial<Makers> = {},
) =>
  new Proxy(painted, {
    get: (it, key) =>
      Reflect.get(it, key) ??
      (key === AWAITED ? undefined : toldAs(`ready.${String(key)}`)),
  }) as Makers;
