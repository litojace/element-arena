import * as THREE from "three";

const V = THREE.Vector3;
export type Tint = THREE.Color;
export const tint = (hex: string, k = 1) => new THREE.Color(hex).multiplyScalar(k);

/** Collects triangles for everything that grows, into one mesh. */
export class Sprout {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  /** How far each corner swings in the wind, and when. */
  private sway: number[] = [];
  private index: number[] = [];

  corner(p: THREE.Vector3, n: THREE.Vector3, c: Tint, swing: number, phase: number) {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    this.col.push(c.r, c.g, c.b);
    this.sway.push(swing, phase);
    return this.pos.length / 3 - 1;
  }

  face(...corners: number[]) {
    for (let i = 1; i < corners.length - 1; i++) this.index.push(corners[0]!, corners[i]!, corners[i + 1]!);
  }

  /** A strip along a line of points: a reed, a frond, a petal. */
  strip(line: { at: THREE.Vector3; wide: number; tint: Tint; swing: number }[], side: THREE.Vector3, normal: THREE.Vector3, phase: number) {
    let last: [number, number] | null = null;
    for (const p of line) {
      const a = this.corner(p.at.clone().addScaledVector(side, -p.wide), normal, p.tint, p.swing, phase),
        b = this.corner(p.at.clone().addScaledVector(side, p.wide), normal, p.tint, p.swing, phase);
      if (last) this.face(last[0], last[1], b, a);
      last = [a, b];
    }
  }

  /** Rings stacked up a stem: a cattail's head, a bud. */
  spindle(foot: THREE.Vector3, axis: THREE.Vector3, rings: [number, number][], paint: (t: number) => Tint, swing: (t: number) => number, phase: number, round = 6) {
    const u = new V(1, 0, 0).cross(axis).normalize(),
      w = new V().crossVectors(axis, u);
    let last: number[] | null = null;
    rings.forEach(([h, r], k) => {
      const now: number[] = [];
      for (let i = 0; i < round; i++) {
        const a = (i / round) * Math.PI * 2,
          n = new V().addScaledVector(u, Math.cos(a)).addScaledVector(w, Math.sin(a));
        now.push(this.corner(foot.clone().addScaledVector(axis, h).addScaledVector(n, r), n, paint(k / (rings.length - 1)), swing(h), phase));
      }
      if (last) for (let i = 0; i < round; i++) this.face(last[i]!, last[(i + 1) % round]!, now[(i + 1) % round]!, now[i]!);
      last = now;
    });
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("sway", new THREE.Float32BufferAttribute(this.sway, 2));
    g.setIndex(this.index);
    return g;
  }
}
