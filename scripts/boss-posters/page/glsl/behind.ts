/**
 * A scene whose arena is a painted backdrop (../behind.ts). The poster gives,
 * before this, `vec3 beyond(vec3 way)`, what it paints itself behind the arena,
 * and `vec3 onArena(vec3 color, vec3 p, vec3 way)`, what its boss and its lights
 * do to the arena at a place. Its scene starts from `arena(from, way)`.
 */
export const BEHIND = /* glsl */ `
uniform sampler2D uBehind, uBehindFar;
/** From here on it is the sky's distance. */
const float SKY_FROM = 500.0;
/** The pen has already been over it: the finish draws no line there. */
const float DRAWN = -1.0;
Seen arena(vec3 from, vec3 way) {
  vec4 b = texture(uBehind, vUv);
  ivec2 size = textureSize(uBehindFar, 0);
  float deep = texelFetch(uBehindFar, clamp(ivec2(vec2(vUv.x, 1.0 - vUv.y) * vec2(size)), ivec2(0), size - 1), 0).r;
  float far = deep / dot(way, normalize(uAhead));
  vec3 c = b.a > 0.002 ? b.rgb / b.a : vec3(0.0);
  if (deep < SKY_FROM) c = onArena(c, from + way * far, way);
  if (b.a < 0.998) c = mix(beyond(way), c, b.a);
  return Seen(c, 0.0, vec3(0.0), far, DRAWN);
}
`;
/** After BEHIND's uniforms: the sky painted with the arena, clouds and all. */
export const PAINTED_SKY = /* glsl */ `
uniform sampler2D uBehindSky;
vec3 paintedSky() { return texture(uBehindSky, vUv).rgb; }
`;
