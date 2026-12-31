/**
 * What the effects on the court change of the picture, at this moment: the
 * same frame painted with every effect layer and without. Runs in the page
 * (loudness.spec.ts), and is sent there as text, so it needs nothing outside.
 */
export interface Loud {
  /** Pixels changed by more than SEEN, in thousandths of the screen. */
  cover: number;
  /** Of those, the mean change of brightness (0–100) and of color (0–100). */
  bright: number;
  color: number;
  /** Separate pieces of it, and px of new hard edges in it. */
  pieces: number;
  edges: number;
  /** Everything changed: color × pixels, in thousandths of a whole screen. */
  all: number;
}
export function installLoudness() {
  const /** A change of one channel (0–255) an eye takes in at a glance. */
    SEEN = 20,
    /** Two pixels side by side as far apart as this are an edge. */
    EDGE = 34,
    /** A piece smaller than this is a speck (px). */
    SPECK = 6;
  const w = window as any;
  w.__loud = async () => {
    const url = w
      .__loaded()
      .find((n: string) => /\/fx-engine\.ts(\?|$)/.test(n));
    const { fxFor } = await import(url);
    const game = w.__battle,
      scene = game.scene.scenes.find((s: any) => s.positions),
      fx = fxFor(scene),
      gl: WebGLRenderingContext = game.renderer.gl,
      [wide, tall] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const paint = () => {
      game.renderer.preRender();
      game.scene.render(game.renderer);
      game.renderer.postRender();
      const px = new Uint8Array(wide * tall * 4);
      gl.readPixels(0, 0, wide, tall, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return px;
    };
    const lit = paint(),
      shown = [...fx.layers, ...fx.pooled].filter((o: any) => o.visible);
    for (const o of shown) o.setVisible(false);
    const bare = paint();
    for (const o of shown) o.setVisible(true);
    const n = wide * tall,
      seen = new Uint8Array(n),
      luma = (p: Uint8Array, i: number) =>
        0.2126 * p[i]! + 0.7152 * p[i + 1]! + 0.0722 * p[i + 2]!;
    let count = 0,
      bright = 0,
      color = 0,
      all = 0,
      edges = 0;
    for (let k = 0; k < n; k++) {
      const i = k * 4,
        d = [0, 1, 2].map((c) => Math.abs(lit[i + c]! - bare[i + c]!)),
        far = Math.hypot(d[0]!, d[1]!, d[2]!) / Math.sqrt(3);
      all += far;
      if (Math.max(...d) <= SEEN) continue;
      seen[k] = 1;
      count++;
      bright += Math.abs(luma(lit, i) - luma(bare, i));
      color += far;
    }
    const step = (p: Uint8Array, i: number, j: number) =>
      Math.max(...[0, 1, 2].map((c) => Math.abs(p[i + c]! - p[j + c]!)));
    for (let y = 0; y < tall - 1; y++)
      for (let x = 0; x < wide - 1; x++) {
        const k = y * wide + x;
        if (!seen[k]) continue;
        const i = k * 4,
          is = Math.max(step(lit, i, i + 4), step(lit, i, i + wide * 4)),
          was = Math.max(step(bare, i, i + 4), step(bare, i, i + wide * 4));
        if (is > EDGE && was <= EDGE) edges++;
      }
    let pieces = 0;
    const todo: number[] = [];
    for (let k = 0; k < n; k++) {
      if (seen[k] !== 1) continue;
      let size = 0;
      seen[k] = 2;
      todo.push(k);
      while (todo.length) {
        const at = todo.pop()!;
        size++;
        for (const to of [at - 1, at + 1, at - wide, at + wide])
          if (seen[to] === 1) {
            seen[to] = 2;
            todo.push(to);
          }
      }
      if (size >= SPECK) pieces++;
    }
    const share = 100 / 255;
    return {
      cover: (1000 * count) / n,
      bright: count ? (share * bright) / count : 0,
      color: count ? (share * color) / count : 0,
      pieces,
      edges,
      all: (1000 * all) / 255 / n,
    };
  };
}
