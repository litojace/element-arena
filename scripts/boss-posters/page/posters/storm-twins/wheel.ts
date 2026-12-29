// The storm behind the ring (GLSL): one great wheel of cloud, half of it gold
// and half blue, wound round the current. A few broad arms, painted soft: each
// takes the hub's light on the side that faces it and is lost in the next.

/** Needs COLORS (scene.ts). */
export const WHEEL = /* glsl */ `
const float ARMS = 3.0, WOUND = 2.05;
/** Soft swells with gentle folds between them, large ones carrying smaller. */
float swells(vec3 p) {
  float sum = 0.0, much = 0.62;
  for (int k = 0; k < 3; k++) { float n = (noise3(p) - 0.5) * 2.0; sum += much * (sqrt(n * n + 0.02) * 1.8 - 0.5); p = p.zxy * 1.9 + 5.3; much *= 0.5; }
  return sum;
}
/** How high the cloud stands at a place on the wheel, 0 between two arms. */
float armAt(vec2 at) {
  float lr = log(length(at) + 1.6), w = atan(at.y, at.x) + WOUND * lr;
  // Noise laid along the arms: it knows no seam, and streaks the way they turn.
  vec2 round_ = vec2(cos(w), sin(w));
  float slow = fbm3(vec3(round_ * 0.9, lr * 0.9)) - 0.5, fine = fbm3(vec3(round_ * 2.6, lr * 1.7) + 7.0) - 0.5;
  float arm = 0.5 + 0.5 * sin(ARMS * w + 3.4 * slow), puff = swells(vec3(round_ * 2.3, lr * 3.6) + 3.0);
  return smoothstep(0.02, 1.0, arm + 0.5 * fine + 0.16 * puff) + 0.10 * fine + 0.30 * puff * (0.35 + 0.65 * arm);
}
/** 1 on the gold half, 0 on the blue: they curl into each other at the hub. */
float gilt(vec2 at) {
  float r = length(at), a = atan(at.y, at.x) + 1.25 * log((r + 1.5) / 13.0) - 0.10;
  return smoothstep(0.34, -0.34, cos(a) + 0.7 * (fbm2(at * 0.10 + 3.0) - 0.5));
}
vec3 wheel(vec2 at) {
  float r = length(at), here = armAt(at);
  vec2 in_ = -at / max(r, 0.01);
  // It is lit where it rises away from the hub, near and wide.
  float near = here - armAt(at + in_ * (0.5 + 0.05 * r)), wide = here - armAt(at + in_ * (1.2 + 0.16 * r));
  float light = 0.20 + 0.34 * here + 0.55 * clamp(near, -0.35, 1.0) + 0.50 * clamp(wide, -0.35, 1.0);
  // Fainter arms further back, seen between the near ones.
  float back = armAt(mat2(0.62, 0.78, -0.78, 0.62) * at * 1.35 + 0.4);
  light += 0.30 * back * (1.0 - 0.8 * smoothstep(0.1, 0.8, here));
  // Bright by the hub, dark in the picture's corners.
  float key = clamp(light, 0.0, 1.0) * (0.34 + 0.86 * exp(-r * r * 0.0034)) + 0.10 * exp(-r * r * 0.03), g = gilt(at);
  vec3 c = mix(sided(g, GOLD_DEEP, BLUE_DEEP), sided(g, GOLD_MID, BLUE_MID), smoothstep(0.02, 0.44, key));
  c = mix(c, sided(g, GOLD_LIT, BLUE_LIT), smoothstep(0.36, 0.96, key));
  c = mix(c, WHITE_HOT, 0.45 * smoothstep(0.82, 1.15, key));
  // The eye of it is only light.
  c = mix(c, mix(sided(g, GOLD_LIT, BLUE_LIT), WHITE_HOT, 0.6), exp(-r * r * 0.35));
  // Violet in the deepest folds, so neither half goes to mud.
  return c + vec3(0.05, 0.02, 0.09) * (1.0 - clamp(key, 0.0, 1.0));
}
`;
