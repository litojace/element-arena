/**
 * The Plaza keeps a halo off the pets (owner, 15 Dec: "nhớ là vòng nằm sau
 * pet nha"), without changing who stands in front of whom: people and pets
 * still sort by where they stand, so a pet a step behind its person is
 * hidden by them. A halo, though, is part of its person's picture (behind
 * them from the front, over them from behind), so it would cover that pet.
 *
 * So a pet drawn before its person (behind them) is also drawn on a layer
 * of its own, and when that person's halo is drawn, it is drawn on a layer
 * first and erased wherever the pets are: the halo shows round the pet,
 * never over it, and the person's body still covers the pet.
 *
 * Only when it matters: a halo wearer whose pet sorted before them. The two
 * layers are the canvas's size, made once and cleared per use.
 */
type Ctx = CanvasRenderingContext2D;

const layer = (
  canvas: HTMLCanvasElement | undefined,
  like: HTMLCanvasElement,
  make: () => HTMLCanvasElement,
) => {
  const c = canvas ?? make();
  if (c.width !== like.width || c.height !== like.height) {
    c.width = like.width;
    c.height = like.height;
  }
  return c;
};
const context = (c: HTMLCanvasElement) => c.getContext("2d")!;
/** Draw a layer onto the screen as it is, pixel for pixel. */
function blit(g: Ctx, c: HTMLCanvasElement) {
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(c, 0, 0);
  g.restore();
}
/** Start drawing on a layer: cleared, with the screen's transform. */
function begin(c: HTMLCanvasElement, g: Ctx) {
  const l = context(c);
  l.setTransform(1, 0, 0, 1, 0, 0);
  l.clearRect(0, 0, c.width, c.height);
  l.setTransform(g.getTransform());
  return l;
}

export class PlazaHaloMask {
  constructor(private make = () => document.createElement("canvas")) {}
  /** One pet as it is drawn; every pet behind a halo wearer so far. */
  private one?: HTMLCanvasElement;
  private pets?: HTMLCanvasElement;
  private halo?: HTMLCanvasElement;
  /** The people whose pets are on the pets' layer this frame. */
  private owners = new Set<object>();

  /** Each frame, before anything is drawn. */
  beginFrame() {
    this.owners.clear();
  }

  /**
   * Draw `owner`'s pet, which sorts before `owner` (it stands behind them):
   * onto the screen as usual, and kept on the pets' layer.
   */
  drawPet(g: Ctx, owner: object, draw: (to: Ctx) => void) {
    const one = (this.one = layer(this.one, g.canvas, this.make));
    draw(begin(one, g));
    blit(g, one);
    const pets = (this.pets = layer(this.pets, g.canvas, this.make));
    const p = context(pets);
    p.setTransform(1, 0, 0, 1, 0, 0);
    if (!this.owners.size) p.clearRect(0, 0, pets.width, pets.height);
    p.drawImage(one, 0, 0);
    this.owners.add(owner);
  }

  /**
   * Draw `owner`'s halo layer: erased where the pets behind halo wearers
   * stand, or straight onto the screen when their own pet isn't one.
   */
  drawHalo(g: Ctx, owner: object, draw: (to: Ctx) => void) {
    if (!this.owners.has(owner) || !this.pets) return draw(g);
    const halo = (this.halo = layer(this.halo, g.canvas, this.make));
    const l = begin(halo, g);
    draw(l);
    l.setTransform(1, 0, 0, 1, 0, 0);
    l.globalCompositeOperation = "destination-out";
    l.drawImage(this.pets, 0, 0);
    l.globalCompositeOperation = "source-over";
    blit(g, halo);
  }
}

/** The Plaza's one mask (one Plaza at a time). */
export const plazaHaloMask = new PlazaHaloMask();
