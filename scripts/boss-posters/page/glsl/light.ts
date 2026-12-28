/** Tone and air, the same way in every scene. */
export const LIGHT = /* glsl */ `
/** Light in soft steps, as the bosses are painted: k of them. */
float stepped(float v, float k) {
  v = clamp(v, 0.0, 1.0) * k;
  float at = floor(v);
  return (at + smoothstep(0.28, 0.72, v - at)) / k;
}
vec3 screened(vec3 a, vec3 b) { return 1.0 - (1.0 - clamp(a, 0.0, 1.0)) * (1.0 - clamp(b, 0.0, 1.0)); }
/** Bright colors roll off to a warm white, never clip. */
vec3 rolled(vec3 c) { vec3 over = max(c - 0.8, 0.0); return min(c, 0.8) + 0.2 * (1.0 - exp(-over * 3.2)) + vec3(0.03, 0.03, 0.02) * dot(over, vec3(1.0)) * 0.6; }
`;
