/** Just enough of a Phaser image for the rig to pose its parts. */
export class RigImage {
  x = 0;
  y = 0;
  rotation = 0;
  scaleX = 1;
  scaleY = 1;
  flipX = false;
  alpha = 1;
  visible = true;
  /** As a container: what lies in it, the lowest first. */
  list: unknown[] = [];
  texture = { key: "" };
  /** Battle's textures: one pixel per art unit (rig-textures.ts). */
  frame = { source: { resolution: 1 } };
  setRotation(value: number) {
    this.rotation = value;
    return this;
  }
  setAngle(value: number) {
    return this.setRotation((value * Math.PI) / 180);
  }
  setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
    return this;
  }
  setScale(x: number, y = x) {
    this.scaleX = x;
    this.scaleY = y;
    return this;
  }
  setTexture(key: string) {
    this.texture.key = key;
    return this;
  }
  setFlipX(value: boolean) {
    this.flipX = value;
    return this;
  }
  setOrigin() {
    return this;
  }
  setDepth() {
    return this;
  }
  setVisible(value: boolean) {
    this.visible = value;
    return this;
  }
  setAlpha(value: number) {
    this.alpha = value;
    return this;
  }
  setTint() {
    return this;
  }
  setBlendMode() {
    return this;
  }
  add(child: unknown) {
    this.list.push(child);
    return this;
  }
  moveTo(child: unknown, at: number) {
    this.list.splice(this.list.indexOf(child), 1);
    this.list.splice(at, 0, child);
    return this;
  }
}
