/** Just enough of a Phaser image for the rig to pose its parts. */
export class RigImage {
  x = 0;
  y = 0;
  rotation = 0;
  scaleX = 1;
  scaleY = 1;
  alpha = 1;
  texture = { key: "" };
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
  setOrigin() {
    return this;
  }
  setDepth() {
    return this;
  }
  setVisible() {
    return this;
  }
  setAlpha(value: number) {
    this.alpha = value;
    return this;
  }
  setTint() {
    return this;
  }
  add() {
    return this;
  }
}
