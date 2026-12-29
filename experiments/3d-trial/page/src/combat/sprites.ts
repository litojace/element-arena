import * as THREE from "three";

export const SHAPES = { glow: 0, ring: 1, flare: 2, puff: 3, streak: 4, bit: 5, crack: 6 } as const;
export type Shape = keyof typeof SHAPES;

const FRAGMENT = /* glsl */ `
varying vec2 vAt; varying vec4 vColor; varying vec2 vKind;
float hash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float noise( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( hash( i ), hash( i + vec2( 1, 0 ) ), f.x ), mix( hash( i + vec2( 0, 1 ) ), hash( i + 1.0 ), f.x ), f.y ); }
void main() {
	vec2 p = vAt; float d = length( p ), k = vKind.x, seed = vKind.y, a = 0.0; vec3 c = vColor.rgb;
	if ( k < 0.5 ) a = pow( max( 0.0, 1.0 - d ), 2.2 );
	else if ( k < 1.5 ) { a = smoothstep( 0.72, 0.93, d ) * smoothstep( 1.0, 0.93, d ); a *= a; }
	else if ( k < 2.5 ) {
		float s = max( 0.0, 1.0 - d );
		float ray = 0.035 / ( abs( p.x ) + 0.035 ) + 0.035 / ( abs( p.y ) + 0.035 );
		a = pow( s, 1.6 ) * ( ray * 0.9 + 0.5 * s );
	}
	else if ( k < 3.5 ) {
		float n = noise( p * 2.3 + seed * 17.0 ) * 0.6 + noise( p * 5.1 + seed * 31.0 ) * 0.3;
		a = smoothstep( 0.95, 0.35, d + 0.55 * ( n - 0.45 ) ) * 0.85;
		c *= 0.78 + 0.45 * smoothstep( -0.7, 0.8, p.y - p.x * 0.5 + n * 0.6 );
	}
	else if ( k < 4.5 ) a = pow( max( 0.0, 1.0 - abs( p.y ) ), 1.6 ) * smoothstep( -1.0, 0.6, p.x ) * smoothstep( 1.0, 0.86, p.x );
	else if ( k < 5.5 ) { a = smoothstep( 1.0, 0.84, abs( p.y ) + p.x * p.x * 0.9 ); c *= 0.8 + 0.35 * p.y; }
	else {
		float ang = atan( p.y, p.x ), n = 7.0, s = floor( ( ang + 3.1416 ) / 6.2832 * n );
		float mid = ( s + 0.5 + 0.55 * ( hash( vec2( s, seed ) ) - 0.5 ) ) / n * 6.2832 - 3.1416;
		float off = abs( ang - mid + 0.16 * sin( d * 17.0 + s * 3.0 + seed * 9.0 ) ) * d;
		float reach = 0.55 + 0.45 * hash( vec2( s + 3.0, seed ) );
		a = smoothstep( 0.035, 0.008, off ) * smoothstep( reach, reach - 0.35, d ) + 0.55 * pow( max( 0.0, 1.0 - d * 1.5 ), 1.5 );
	}
	a *= vColor.a;
	if ( a < 0.004 ) discard;
#ifdef ADD
	gl_FragColor = vec4( c * a, 1.0 );
#else
	gl_FragColor = vec4( c, min( 1.0, a ) );
#endif
}`;

/** Flat pictures in the air or on the ground, all in one draw, set down anew each frame. */
export class Sprites {
  readonly mesh: THREE.Mesh;
  private data: Record<"at" | "right" | "up" | "color", Float32Array>;
  private n = 0;
  private camRight = new THREE.Vector3();
  private camUp = new THREE.Vector3();
  private camBack = new THREE.Vector3();

  constructor(
    private most: number,
    light: boolean,
  ) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.data = { at: new Float32Array(most * 4), right: new Float32Array(most * 4), up: new Float32Array(most * 3), color: new Float32Array(most * 4) };
    for (const [name, a] of Object.entries(this.data)) g.setAttribute(name, new THREE.InstancedBufferAttribute(a, a.length / most));
    this.mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: light ? THREE.AdditiveBlending : THREE.NormalBlending,
        defines: light ? { ADD: "", NEARER: "0.8" } : { NEARER: "0.25" },
        // at.w: the shape; right.w: a seed of its own. Each is tested for depth as if
        // it stood a little nearer, so the ground and grass don't cut a glow in half.
        vertexShader: `attribute vec4 at, right, color; attribute vec3 up; varying vec2 vAt; varying vec4 vColor; varying vec2 vKind;
void main() { vAt = position.xy; vColor = color; vKind = vec2( at.w, right.w );
	vec4 mv = viewMatrix * vec4( at.xyz + right.xyz * position.x + up * position.y, 1.0 );
	gl_Position = projectionMatrix * mv;
	vec4 nearer = projectionMatrix * ( mv + vec4( 0.0, 0.0, NEARER * min( 1.2, 0.2 + length( up ) ), 0.0 ) );
	gl_Position.z = nearer.z / nearer.w * gl_Position.w; }`,
        fragmentShader: FRAGMENT,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = light ? 9 : 7;
  }

  begin(camera: THREE.Camera) {
    this.n = 0;
    camera.matrixWorld.extractBasis(this.camRight, this.camUp, this.camBack);
  }

  private set(shape: Shape, p: THREE.Vector3, r: THREE.Vector3, u: THREE.Vector3, c: THREE.Color, alpha: number, seed: number) {
    if (this.n >= this.most) return;
    const i = this.n++;
    this.data.at.set([p.x, p.y, p.z, SHAPES[shape]], i * 4);
    this.data.right.set([r.x, r.y, r.z, seed], i * 4);
    this.data.up.set([u.x, u.y, u.z], i * 3);
    this.data.color.set([c.r, c.g, c.b, alpha], i * 4);
  }

  /** Facing the camera, turned by `turn`. */
  facing(shape: Shape, p: THREE.Vector3, size: number, c: THREE.Color, alpha: number, turn = 0, seed = 0, tall = 1) {
    const [s, k] = [Math.sin(turn) * size, Math.cos(turn) * size];
    const r = this.camRight.clone().multiplyScalar(k).addScaledVector(this.camUp, s),
      u = this.camUp.clone().multiplyScalar(k * tall).addScaledVector(this.camRight, -s * tall);
    this.set(shape, p, r, u, c, alpha, seed);
  }

  /** Lying on the ground. */
  flat(shape: Shape, p: THREE.Vector3, size: number, c: THREE.Color, alpha: number, turn = 0, seed = 0) {
    const [s, k] = [Math.sin(turn) * size, Math.cos(turn) * size];
    this.set(shape, p, new THREE.Vector3(k, 0, s), new THREE.Vector3(s, 0, -k), c, alpha, seed);
  }

  /** Drawn out along its flight. */
  along(shape: Shape, p: THREE.Vector3, way: THREE.Vector3, long: number, thin: number, c: THREE.Color, alpha: number) {
    const r = way.clone().normalize(),
      u = new THREE.Vector3().crossVectors(this.camBack, r).normalize().multiplyScalar(thin);
    this.set(shape, p, r.multiplyScalar(long), u, c, alpha, 0);
  }

  end() {
    const g = this.mesh.geometry as THREE.InstancedBufferGeometry;
    g.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    for (const name of Object.keys(this.data)) {
      const a = g.getAttribute(name) as THREE.InstancedBufferAttribute;
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.n * a.itemSize);
      a.needsUpdate = true;
    }
  }
}
