/**
 * As much of Phaser as a rehearsal's stand-in scene makes
 * (rehearsal/stand-in-scene.ts), drawing nothing: a test mocks
 * phaser-runtime with it.
 */

import { fakeStrip } from "./fake-strip";

/** Every object made and not yet destroyed. */
export const alive = new Set<object>();
/** Every emitter that still listens. */
export const listening = new Set<Emitter>();

/** What an object's drawing calls go to. */
type Paper = Record<string | symbol, unknown>;
/** Layers or sprites that take every call, on a `paper` of their own each. */
const unseen = (paperIn: (scene: unknown) => Paper) =>
  class Unseen {
    constructor(readonly scene: unknown) {
      const gone: (() => void)[] = [],
        paper = paperIn(scene),
        object: object = new Proxy(this as object, {
          get: (_t, key) => {
            if (key === "scene") return scene;
            if (key === "once")
              return (_event: string, done: () => void) => gone.push(done);
            if (key === "destroy")
              return () => {
                alive.delete(object);
                gone.forEach((done) => done());
              };
            const call = paper[key];
            return typeof call === "function"
              ? (...args: unknown[]) => {
                  call.apply(paper, args);
                  return object;
                }
              : call;
          },
        });
      alive.add(object);
      return object as Unseen;
    }
  };

type Call = (...a: unknown[]) => void;
class Emitter {
  private heard = new Map<string, [Call, unknown][]>();
  constructor() {
    listening.add(this);
  }
  on(event: string, call: Call, on?: unknown) {
    this.heard.set(event, [...(this.heard.get(event) ?? []), [call, on]]);
  }
  once = this.on;
  off(event: string, call: unknown) {
    this.heard.set(
      event,
      (this.heard.get(event) ?? []).filter(([c]) => c !== call),
    );
  }
  emit(event: string, ...args: unknown[]) {
    for (const [call, on] of this.heard.get(event) ?? []) call.apply(on, args);
  }
  removeAllListeners() {
    listening.delete(this);
  }
}

/** The library: `layer` is what a Graphics draws on, `other` all the rest. */
export function unseenPhaser(
  other: () => Paper,
  layer: (scene: unknown) => Paper = other,
) {
  const Other = unseen(other);
  return {
    GameObjects: {
      Graphics: unseen(layer),
      Image: Other,
      Rectangle: Other,
      Rope: unseen(() => fakeStrip(() => undefined)),
    },
    Events: { EventEmitter: Emitter },
  };
}

/** The battle's own scene: nothing of it but what a stand-in may borrow. */
export function battle(
  renderer = 1,
  textures: object = { exists: () => true },
) {
  const asked: string[] = [];
  const scene = new Proxy(
    {
      sys: { game: { renderer: { type: renderer } } },
      textures,
      cameras: { main: { width: 844, height: 390, zoom: 1 } },
    } as Record<string, unknown>,
    {
      get: (own, key) => {
        if (!(key in own)) asked.push(String(key));
        return own[key as string];
      },
    },
  );
  return { scene: scene as never, asked };
}
