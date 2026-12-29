import * as THREE from "three";
import { dice } from "./layout";
import { moment } from "./moment";

/** Motes of light drifting over the marsh; each swells and fades, none blinks. */
function motes(count: number) {
  const roll = dice(61),
    at: number[] = [],
    look: number[] = [];
  for (let i = 0; i < count; i++) {
    at.push((roll() * 2 - 1) * 12, 0.3 + roll() * 2.1, -11 + roll() * 20);
    look.push(roll() * 6.28, 0.5 + roll());
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("look", new THREE.Float32BufferAttribute(look, 2));
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { time: moment.time, tall: { value: 400 } },
      vertexShader: `attribute vec2 look; uniform float time, tall; varying float vGlow;
void main() {
	vec3 p = position + vec3( sin( time * 0.31 + look.x ) * 0.7, sin( time * 0.53 + look.x * 2.0 ) * 0.25, cos( time * 0.27 + look.x ) * 0.6 );
	vGlow = pow( 0.5 + 0.5 * sin( time * 0.9 * look.y + look.x * 3.0 ), 2.0 );
	gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
	gl_PointSize = tall * 0.24 * look.y / gl_Position.w;
}`,
      fragmentShader: `varying float vGlow;
void main() {
	float d = length( gl_PointCoord - 0.5 ) * 2.0;
	gl_FragColor = vec4( vec3( 1.0, 0.95, 0.55 ) * ( smoothstep( 1.0, 0.0, d ) * 0.32 + smoothstep( 0.32, 0.1, d ) * 1.3 ) * vGlow, 1.0 );
}`,
    }),
  );
  m.frustumCulled = false;
  return m;
}

const WINGS = ["#ffb74a", "#8fd3ff", "#ff9ec4", "#fff1a8", "#b9a4ff"];

/** Butterflies wandering in loops, wings beating. */
function butterflies() {
  const roll = dice(17),
    pos: number[] = [],
    col: number[] = [],
    way: number[] = [],
    c = new THREE.Color();
  const outline: [number, number][] = [[0, 0.1], [0.55, 0.85], [1, 0.75], [0.95, 0.15], [0.55, -0.05], [0.8, -0.55], [0.42, -0.8], [0, -0.28]];
  for (let i = 0; i < 7; i++) {
    const home = [(roll() * 2 - 1) * 8, -6 + roll() * 12, roll() * 6.28, 0.8 + roll() * 0.6];
    c.set(WINGS[i % WINGS.length]!);
    for (const side of [-1, 1])
      for (let k = 1; k < outline.length - 1; k++)
        for (const [u, v] of [outline[0]!, outline[k]!, outline[k + 1]!]) {
          pos.push(u * side, 0, -v);
          const edge = Math.hypot(u, v) > 0.85 ? 0.35 : 1;
          col.push(c.r * edge, c.g * edge, c.b * edge);
          way.push(...home);
        }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("way", new THREE.Float32BufferAttribute(way, 4));
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { time: moment.time },
      vertexShader: `attribute vec3 color; attribute vec4 way; uniform float time; varying vec3 vColor;
vec3 path( float t ) { return vec3( way.x + sin( t * 0.5 ) * 2.1 + sin( t * 1.3 ) * 0.4, 0.75 + 0.3 * sin( t * 1.7 ) + 0.12 * sin( t * 5.0 ), way.y + cos( t * 0.37 ) * 1.8 ); }
void main() {
	vColor = color;
	float t = time * way.w + way.z * 9.0;
	vec3 at = path( t ), go = path( t + 0.05 ) - at;
	float beat = 0.35 + 0.85 * abs( sin( t * 8.0 ) );
	vec3 p = vec3( position.x * cos( beat ), abs( position.x ) * sin( beat ), position.z ) * 0.085;
	float a = atan( go.x, go.z ) + 3.14159;
	p.xz = mat2( cos( a ), - sin( a ), sin( a ), cos( a ) ) * p.xz;
	gl_Position = projectionMatrix * modelViewMatrix * vec4( at + p, 1.0 );
}`,
      fragmentShader: "varying vec3 vColor; void main() { gl_FragColor = vec4( vColor, 1.0 ); }",
    }),
  );
  m.frustumCulled = false;
  return m;
}

export const air = () => [motes(54), butterflies()];
