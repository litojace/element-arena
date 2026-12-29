import * as THREE from "three";

/** What every plant and wave reads each frame. Written by the game loop only. */
export const moment = {
  time: { value: 0 },
  /** Where the hero stands: grass leans away from him. */
  hero: { value: new THREE.Vector3(0, 0, 0) },
  /** A gust along the ground: centre x, centre z, how far it has run, how strong it still is. */
  gust: { value: new THREE.Vector4(0, 0, 0, 0) },
};

export const WIND = /* glsl */ `
uniform float time; uniform vec3 heroAt; uniform vec4 gust;
vec2 wind( vec2 at ) {
	float a = sin( at.x * 0.55 + at.y * 0.32 + time * 1.5 ) * 0.5 + sin( at.x * 1.7 - at.y * 1.1 + time * 2.6 ) * 0.22 + 0.32;
	return vec2( a, a * 0.35 );
}
vec2 blown( vec2 at ) {
	vec2 d = at - gust.xy;
	float l = length( d ) + 0.001;
	float w = 1.0 - smoothstep( 0.0, 1.1, abs( l - gust.z ) );
	return d / l * w * gust.w;
}`;
export const windUniforms = { time: moment.time, heroAt: moment.hero, gust: moment.gust };
