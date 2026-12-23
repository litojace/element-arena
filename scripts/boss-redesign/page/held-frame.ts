// In the running client's page, its clock stopped: one frame of the fight,
// drawn again with the real Inkpurr's shadow in it or left out.
interface Shown {
  name: string;
  visible: boolean;
  list?: Shown[];
  setAlpha(alpha: number): void;
}
const SETTLES = 12;
const withInside = (list: Shown[]): Shown[] =>
  list.flatMap((o) => [o, ...withInside(o.list ?? [])]);

/** Stops the game here; returns how to draw this frame again. */
export function holdFrame(game: any) {
  game.loop.sleep();
  let shown = true;
  const step = () => {
    // Its pieces are laid once a frame, by this count: at the same one they'd pile up.
    game.loop.frame++;
    game.step(game.loop.time, 0);
  };
  // Until what eases from frame to frame has come to rest.
  for (let i = 0; i < SETTLES; i++) step();
  const shadows = game.scene
    .getScenes(true)
    .flatMap((scene: any) => withInside(scene.children.list))
    // One picture, or the cells it is kept in (boss-redesign/kit/split.ts).
    .filter((o: Shown) => /^vector-part-shadow\b/.test(o.name) && o.visible);
  // The rig sets its strength on every frame, this one among them.
  for (const shadow of shadows) {
    const asked = shadow.setAlpha.bind(shadow);
    shadow.setAlpha = (alpha: number) => asked(shown ? alpha : 0);
  }
  return (now: boolean) => {
    shown = now;
    step();
    return shadows.length;
  };
}
