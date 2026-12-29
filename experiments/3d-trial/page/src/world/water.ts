import * as THREE from "three";
import { lightRig } from "../render/toon";
import { layout } from "./layout";
import { moment } from "./moment";
import type { Terrain } from "./terrain";

const VERTEX = /* glsl */ `
#include <fog_pars_vertex>
varying vec3 vAt;
void main() {
	vec4 w = modelMatrix * vec4( position, 1.0 );
	vAt = w.xyz;
	vec4 mvPosition = viewMatrix * w;
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`;

const FRAGMENT = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
varying vec3 vAt;
uniform float time, level; uniform sampler2D heights; uniform vec3 landAt, sun, shallow, deep, skyLow, skyHigh;
float hash( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
float noise( vec2 p ) {
	vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( hash( i ), hash( i + vec2( 1, 0 ) ), f.x ), mix( hash( i + vec2( 0, 1 ) ), hash( i + 1.0 ), f.x ), f.y );
}
float swell( vec2 p ) { return noise( p * 1.6 + vec2( time * 0.22, time * 0.1 ) ) + 0.55 * noise( p * 3.7 - vec2( time * 0.3, - time * 0.16 ) ); }
void main() {
	vec2 at = vAt.xz, uv = ( at - landAt.xy ) / landAt.z;
	float inside = step( 0.0, uv.x ) * step( uv.x, 1.0 ) * step( 0.0, uv.y ) * step( uv.y, 1.0 );
	float depth = mix( 1.6, level - texture2D( heights, uv ).r, inside );
	if ( depth < -0.02 ) discard;
	float e = 0.06, s = swell( at ), calm = 0.62 + 0.09 * distance( cameraPosition, vAt );
	vec3 n = normalize( vec3( s - swell( at + vec2( e, 0.0 ) ), calm, s - swell( at + vec2( 0.0, e ) ) ) );
	vec3 v = normalize( cameraPosition - vAt );
	vec3 c = mix( shallow, deep, smoothstep( 0.05, 0.62, depth ) );
	vec3 r = reflect( - v, n );
	float fres = 0.12 + 0.75 * pow( 1.0 - saturate( dot( n, v ) ), 3.0 );
	c = mix( c, mix( skyLow, skyHigh, smoothstep( 0.0, 0.75, r.y ) ), fres );
	// Long bands of light lying on the water, as the 2D court paints them.
	float band = noise( vec2( at.x * 0.42 + 0.35 * s, at.y * 2.7 + time * 0.07 ) );
	c += vec3( 0.95, 1.0, 0.86 ) * smoothstep( 0.6, 0.84, band ) * 0.13;
	float glint = pow( saturate( dot( r, sun ) ), 90.0 );
	c += vec3( 1.0, 0.94, 0.75 ) * smoothstep( 0.2, 0.7, glint ) * 0.75;
	// Rings that lap at the shore, and a thin bright line where water meets land.
	float lap = depth + 0.035 * ( noise( at * 5.0 + time * 0.4 ) - 0.5 );
	float ring = smoothstep( 0.028, 0.0, abs( lap - 0.13 - 0.05 * sin( time * 0.8 + at.x * 0.7 + at.y ) ) ) * 0.35;
	float shore = smoothstep( 0.05, 0.015, lap );
	c = mix( c, vec3( 0.93, 1.0, 0.9 ), max( ring, shore * 0.75 ) );
	float a = mix( 0.55, 0.96, smoothstep( 0.0, 0.42, depth ) ) * smoothstep( -0.02, 0.01, depth );
	gl_FragColor = vec4( c, a );
	#include <fog_fragment>
}`;

function water(level: number, geometry: THREE.BufferGeometry, heights: THREE.Texture, colors: [string, string]) {
  const m = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      fog: true,
      uniforms: {
        ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
        time: moment.time,
        level: { value: level },
        heights: { value: heights },
        landAt: { value: new THREE.Vector3(layout.land.x, layout.land.z, layout.land.size) },
        sun: { value: lightRig.sun },
        shallow: { value: new THREE.Color(colors[0]) },
        deep: { value: new THREE.Color(colors[1]) },
        skyLow: { value: new THREE.Color("#f3dcae") },
        skyHigh: { value: new THREE.Color("#a9d3d2") },
      },
    }),
  );
  m.position.y = level;
  m.renderOrder = -1;
  return m;
}

/** The lake round the marsh and the pond in it. */
export function waters(land: Terrain) {
  const heights = land.heightMap(),
    { pond, levels } = layout,
    lake = water(levels.lake, new THREE.PlaneGeometry(150, 150).rotateX(-Math.PI / 2), heights, ["#8fb894", "#3d7d80"]),
    pool = water(levels.pond, new THREE.CircleGeometry(pond.r + 0.5, 40).rotateX(-Math.PI / 2), heights, ["#86b79a", "#357c84"]);
  pool.position.set(pond.x, levels.pond, pond.z);
  return [lake, pool];
}
