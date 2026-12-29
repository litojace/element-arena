import * as THREE from "three";

const POINTS = 2600;

/** Glowing ribbons facing the camera: bolts and trails. Drawn anew each frame. */
export class Ribbons {
  readonly mesh: THREE.Mesh;
  private pos = new Float32Array(POINTS * 6);
  private way = new Float32Array(POINTS * 8);
  private look = new Float32Array(POINTS * 8);
  private index = new Uint16Array(POINTS * 6);
  private n = 0;
  private quads = 0;

  constructor() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute("way", new THREE.BufferAttribute(this.way, 4));
    g.setAttribute("look", new THREE.BufferAttribute(this.look, 4));
    g.setIndex(new THREE.BufferAttribute(this.index, 1));
    this.mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        // way: the line's direction, and which edge; look: colour with strength, and width in w.
        vertexShader: `attribute vec4 way, look; varying vec3 vColor; varying float vSide;
void main() {
	vec4 mv = modelViewMatrix * vec4( position, 1.0 );
	vec3 d = normalize( mat3( modelViewMatrix ) * way.xyz + vec3( 1e-5 ) );
	vec3 side = normalize( cross( d, normalize( mv.xyz ) ) );
	mv.xyz += side * way.w * look.w;
	vColor = look.rgb; vSide = way.w;
	gl_Position = projectionMatrix * mv;
}`,
        fragmentShader: `varying vec3 vColor; varying float vSide;
void main() {
	float d = abs( vSide );
	float core = smoothstep( 0.24, 0.08, d ), halo = pow( 1.0 - d, 2.4 );
	float power = max( vColor.r, max( vColor.g, vColor.b ) );
	gl_FragColor = vec4( vColor * halo * 0.75 + mix( vColor, vec3( power ), 0.85 ) * core * 2.4, 1.0 );
}`,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 8;
  }

  begin() {
    this.n = this.quads = 0;
  }

  /** A ribbon through points. wide and power may change along it (0 to 1). */
  line(points: THREE.Vector3[], color: THREE.Color, wide: (t: number) => number, power: (t: number) => number) {
    const last = points.length - 1;
    if (last < 1 || this.n + points.length > POINTS) return;
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)]!,
        b = points[Math.min(last, i + 1)]!,
        t = i / last,
        k = power(t);
      for (const side of [-1, 1]) {
        const v = this.n * 2 + (side + 1) / 2;
        this.pos.set([p.x, p.y, p.z], v * 3);
        this.way.set([b.x - a.x, b.y - a.y, b.z - a.z, side], v * 4);
        this.look.set([color.r * k, color.g * k, color.b * k, wide(t)], v * 4);
      }
      if (i) {
        const v = this.n * 2;
        this.index.set([v - 2, v - 1, v, v, v - 1, v + 1], this.quads++ * 6);
      }
      this.n++;
    });
  }

  end() {
    const g = this.mesh.geometry;
    g.setDrawRange(0, this.quads * 6);
    for (const [name, size] of [["position", 6], ["way", 8], ["look", 8]] as const) {
      const a = g.getAttribute(name) as THREE.BufferAttribute;
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.n * size);
      a.needsUpdate = true;
    }
    g.index!.needsUpdate = true;
    this.mesh.visible = this.quads > 0;
  }
}

/** A lightning path from a to b: broken in halves, each middle thrown aside. */
export function jagged(a: THREE.Vector3, b: THREE.Vector3, stray: number, halvings = 4) {
  let line = [a.clone(), b.clone()];
  let throwBy = stray;
  for (let k = 0; k < halvings; k++, throwBy *= 0.52) {
    const next: THREE.Vector3[] = [line[0]!];
    for (let i = 1; i < line.length; i++) {
      const m = line[i - 1]!.clone().lerp(line[i]!, 0.42 + Math.random() * 0.16);
      m.x += (Math.random() - 0.5) * 2 * throwBy;
      m.y += (Math.random() - 0.5) * 2 * throwBy;
      m.z += (Math.random() - 0.5) * 2 * throwBy;
      next.push(m, line[i]!);
    }
    line = next;
  }
  return line;
}
