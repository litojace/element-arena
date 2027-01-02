// The glasshouse's two door leaves, thrown open toward the hall, one on each
// side of the picture: green iron, clear panes, a fan of colored glass in each
// round head, as the windows round the Sun Atrium's floor (GLSL).
export const DOORS = /* glsl */ `
/** Half a leaf's width, where its round head begins, and its foot (so it stands on the hall's floor). */
const float LEAF_HALF = 1.55, LEAF_HEAD = 4.9, LEAF_FOOT = -1.43;
/** Drawn as if by the stage, then brought toward the eye to stand clear of it. */
const float NEARER = 1.62;
/** From a leaf's free edge to its hinge. */
const vec3 LEAF_WAY = vec3(0.80, 0.0, -0.60);
/** On the leaf on p's side: across from its middle, up, and how far off its face. */
vec3 onLeaf(vec3 p) {
  p = uEye + (p - uEye) * NEARER;
  vec3 q = vec3(abs(p.x) - uDoors, p.y, p.z + 3.2);
  return vec3(dot(q, LEAF_WAY) - LEAF_HALF, q.y, dot(q, vec3(0.60, 0.0, 0.80)));
}
/** A leaf's outline: under 0 on it. */
float leafEdge(vec2 at) { return at.y < LEAF_HEAD ? abs(at.x) - LEAF_HALF : length(at - vec2(0.0, LEAF_HEAD)) - LEAF_HALF; }
/** Its iron: the rim, the bars, the fan's spokes and the panel at its foot. */
float leafIron(vec2 at) {
  float edge = leafEdge(at), iron = abs(edge + 0.13) - 0.13;
  vec2 up = at - vec2(0.0, LEAF_HEAD); float r = length(up);
  if (up.y < 0.0) {
    iron = min(iron, abs(at.x) - 0.055);
    iron = min(iron, abs(mod(at.y - LEAF_HEAD, 1.16) - 0.58) - 0.045);
    iron = min(iron, at.y - 0.1);
  } else {
    float part = 3.14159 / 5.0, a = mod(atan(up.y, up.x), part);
    iron = min(iron, max(r * sin(min(a, part - a)) - 0.045, 0.45 - r));
    iron = min(iron, abs(r - 0.45) - 0.05);
  }
  iron = min(iron, abs(up.y) - 0.10);
  return max(iron, edge);
}
/** 8 iron, 2 bronze. */
vec2 doors(vec3 p) {
  vec3 at = onLeaf(p);
  if (abs(at.z) > 1.2) return vec2((abs(at.z) - 0.6) / NEARER, 8.0);
  float iron = max(max(leafIron(at.xy), abs(at.z) - 0.10), LEAF_FOOT - at.y);
  // The panel at its foot is framed, and its handle is a bronze ring.
  float panel = box(at - vec3(0.0, -0.66, 0.0), vec3(LEAF_HALF - 0.36, 0.46, 0.15), 0.03);
  vec3 h = at - vec3(-LEAF_HALF + 0.13, 2.0, -0.20);
  float bronze = min(length(vec2(length(h.xy) - 0.20, h.z)) - 0.045, length(h - vec3(0.0, 0.20, 0.06)) - 0.09);
  return nearer(vec2(min(iron, panel) * 0.8 / NEARER, 8.0), vec2(bronze / NEARER, 2.0));
}
/** What a ray sees through a leaf's panes: the hall, a little of their color, a slanting gleam. */
vec3 throughDoors(vec3 from, vec3 way, float far, vec3 c) {
  for (int i = 0; i < 2; i++) {
    float s = float(i) * 2.0 - 1.0;
    vec3 n = vec3(0.60 * s, 0.0, 0.80), hinge = uEye + (vec3(uDoors * s, 0.0, -3.2) - uEye) / NEARER;
    float t = dot(hinge - from, n) / dot(way, n);
    vec3 p = from + way * t;
    if (t < 0.0 || t > far || p.x * s < 0.0) continue;
    vec2 at = onLeaf(p).xy;
    if (leafEdge(at) > 0.0 || at.y < 0.1) continue;
    vec2 up = at - vec2(0.0, LEAF_HEAD);
    vec3 glass = up.y > 0.0 ? stained(floor(atan(up.y, up.x) / 3.14159 * 5.0) + (length(up) < 0.45 ? 2.0 : 0.0)) : vec3(0.86, 0.95, 0.88);
    float gleam = smoothstep(0.10, 0.0, abs(fract((at.x + at.y * 0.8) * 0.21) - 0.5) - 0.10);
    c = up.y > 0.0 ? mix(c * glass, glass, 0.55) : c * mix(vec3(1.0), glass, 0.6);
    c = screened(c, vec3(1.0, 0.97, 0.86) * gleam * 0.16);
  }
  return c;
}
`;
