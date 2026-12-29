import * as THREE from "three";
import { lightRig } from "../render/toon";

export const HAZE = new THREE.Color("#d8d8a8");

const SKY = /* glsl */ `
varying vec3 vDir; uniform vec3 sun, haze;
void main() {
	vec3 d = normalize( vDir );
	float h = d.y;
	vec3 c = mix( haze * 1.02, vec3( 0.98, 0.72, 0.42 ), smoothstep( 0.02, 0.16, h ) );
	c = mix( c, vec3( 0.42, 0.63, 0.74 ), smoothstep( 0.14, 0.6, h ) );
	float s = max( dot( d, normalize( vec3( - 0.35, 0.16, - 0.92 ) ) ), 0.0 );
	c += vec3( 1.0, 0.8, 0.42 ) * ( pow( s, 60.0 ) * 0.9 + pow( s, 7.0 ) * 0.3 );
	gl_FragColor = vec4( c, 1.0 );
}`;

/** Rows of trees across the lake, each paler than the one before it. */
const TREES = /* glsl */ `
varying vec2 vUv; uniform vec3 dark, haze; uniform float far, seed;
float hash( float n ) { return fract( sin( n * 91.17 + seed ) * 43758.5453 ); }
float crowns( float x, float n ) {
	float i = floor( x * n ), top = 0.0;
	for ( float k = -1.0; k <= 1.0; k++ ) {
		float c = i + k, r = 0.5 + 0.45 * hash( c );
		float d = ( x * n - c - 0.5 - 0.3 * ( hash( c + 7.0 ) - 0.5 ) ) / r;
		top = max( top, sqrt( max( 0.0, 1.0 - d * d ) ) * ( 0.32 + 0.38 * hash( c + 3.0 ) ) );
	}
	return top;
}
void main() {
	float big = crowns( vUv.x, 64.0 ), small = crowns( vUv.x + 0.013, 150.0 ) * 0.62;
	float top = 0.2 + max( big, small );
	float w = fwidth( vUv.y ) + 0.012;
	float a = smoothstep( top + w, top - w, vUv.y );
	if ( a < 0.02 ) discard;
	float leaf = smoothstep( 0.32, 0.0, top - vUv.y );
	vec3 c = mix( dark, dark * 1.5 + vec3( 0.12, 0.1, 0.0 ), leaf );
	c = mix( c, haze, far + ( 1.0 - far ) * 0.55 * smoothstep( 0.35, 0.0, vUv.y ) );
	gl_FragColor = vec4( c, a );
}`;
const PLAIN = "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }";

export function backdrop() {
  const all = new THREE.Group(),
    haze = { value: HAZE };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(140, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }",
      fragmentShader: SKY,
      uniforms: { sun: { value: lightRig.sun }, haze },
    }),
  );
  sky.renderOrder = -10;
  all.add(sky);
  for (const [r, tall, far, dark, seed] of [[66, 11, 0.66, "#5d7d49", 1], [50, 7, 0.42, "#55793a", 5]] as const) {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, tall, 48, 1, true),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        transparent: true,
        vertexShader: PLAIN,
        fragmentShader: TREES,
        uniforms: { haze, far: { value: far }, seed: { value: seed }, dark: { value: new THREE.Color(dark) } },
      }),
    );
    m.position.y = tall / 2 - 1;
    m.renderOrder = -9 + seed / 10;
    all.add(m);
  }
  all.traverse((o) => (o.frustumCulled = false));
  return all;
}
