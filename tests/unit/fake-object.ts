/**
 * Any Phaser object, for a rig in a unit test: every call answers with
 * itself. `own` gives it calls and values of its own.
 */
export function fakeObject(own: Record<string, unknown> = {}) {
  Object.assign(own, { x: 0, y: 0, rotation: 0 });
  Object.assign(own, { scaleX: 1, scaleY: 1, alpha: 1 });
  own.visible = true;
  own.texture ??= { key: "" };
  own.frame = { source: { resolution: 1 } };
  const object: any = new Proxy(own, {
    get: (_, name: string) => {
      if (name in own) return own[name];
      if (name === "setFrame" || name === "then") return undefined;
      return (...args: any[]) => {
        if (name === "setTexture") own.texture = { key: args[0] };
        if (name === "setVisible") own.visible = args[0];
        if (name === "setAlpha") own.alpha = args[0];
        return object;
      };
    },
  });
  return object;
}
