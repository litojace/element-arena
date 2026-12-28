/** The shapes the scenes are built of: distances to them, and how they join. */
export const SOLIDS = /* glsl */ `
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
float ring(vec3 p, float R, float r) { return length(vec2(length(p.xz) - R, p.y)) - r; }
/** An upright cylinder, y from 0 to h. */
float drum(vec3 p, float r, float h, float soft) {
  vec2 d = vec2(length(p.xz) - r, abs(p.y - h * 0.5) - h * 0.5) + soft;
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - soft;
}
/** A line that is ra thick at a and rb at b. */
float taper(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 ab = b - a; float k = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(p - a - ab * k) - mix(ra, rb, k);
}
/** How far along the line from a (0) to b (1) is nearest p. */
float along_(vec3 p, vec3 a, vec3 b) { vec3 ab = b - a; return clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0); }
float hexagon(vec2 p, float r) { p = abs(p); return max(p.x * 0.866 + p.y * 0.5, p.y) - r; }
`;
