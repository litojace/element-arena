/** Tone and air, the same way in every scene. */
export const LIGHT = /* glsl */ `
/** Light in soft steps, as the bosses are painted: k of them. */
float stepped(float v, float k) {
  v = clamp(v, 0.0, 1.0) * k;
  float at = floor(v);
  return (at + smoothstep(0.28, 0.72, v - at)) / k;
}
vec3 screened(vec3 a, vec3 b) { return 1.0 - (1.0 - clamp(a, 0.0, 1.0)) * (1.0 - clamp(b, 0.0, 1.0)); }
/** Bright colors roll off softly under white, never clip. */
vec3 rolled(vec3 c) { vec3 over = max(c - 0.9, 0.0); return min(c, 0.9) + 0.1 * (1.0 - exp(-over * 10.0)); }
/** Worn stone: broad stains, then chips and scratches a brush would leave. */
float worn(vec3 p) {
  float chips = fbm3(p * 5.5), scratch = noise3(p * vec3(3.0, 19.0, 3.0) + 5.0);
  return 0.72 + 0.5 * fbm3(p * 1.4) + 0.16 * smoothstep(0.52, 0.62, chips) - 0.16 * smoothstep(0.42, 0.34, chips) + 0.08 * (scratch - 0.5);
}
`;
