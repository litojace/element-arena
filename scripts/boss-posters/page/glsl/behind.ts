/**
 * A scene whose arena is a painted backdrop (../behind.ts). The poster gives its
 * sky, `vec3 beyond(vec3 way)`, and `vec3 onArena(vec3 color, vec3 p, vec3 way)`:
 * what its boss and its lights do to the arena at a place.
 */
export const BEHIND = /* glsl */ `
uniform sampler2D uBehind, uBehindFar;
const float SKY_FROM = 500.0;
/** The pen has already been over it: the finish draws no line there. */
const float DRAWN = -1.0;
Seen scene(vec3 from, vec3 way) {
  vec4 b = texture(uBehind, vUv);
  ivec2 size = textureSize(uBehindFar, 0);
  float deep = texelFetch(uBehindFar, clamp(ivec2(vec2(vUv.x, 1.0 - vUv.y) * vec2(size)), ivec2(0), size - 1), 0).r;
  float far = deep / dot(way, uAhead);
  vec3 c = b.a > 0.002 ? b.rgb / b.a : vec3(0.0);
  if (deep < SKY_FROM) c = onArena(c, from + way * far, way);
  if (b.a < 0.998) c = mix(beyond(way), c, b.a);
  return Seen(c, 0.0, vec3(0.0), far, DRAWN);
}
`;
