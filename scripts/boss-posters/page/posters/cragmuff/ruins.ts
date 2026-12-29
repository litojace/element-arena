// What time and wind have left on Cragmuff's pillars (GLSL): a carved band of
// suns, ivy (down from a whole pillar's top, up from the stump's foot), and a torn
// banner on a pole still wedged in the tallest.
export const RUINS = /* glsl */ `
/** The pole's foot and how far the wind carries its banner. */
uniform vec4 uBanner;
/** How deep the carving is at a place on a pillar: a row of suns between two fillets. */
float carved(vec3 q, float middle) {
  float up = q.y - middle; if (abs(up) > 0.42) return 0.0;
  float along = abs(q.x) > abs(q.z) ? q.z : q.x, one = fract(along / 0.53) - 0.5; float r = length(vec2(one * 0.53, up));
  float fillet = smoothstep(0.025, 0.0, abs(abs(up) - 0.34) - 0.02);
  float sun_ = max(smoothstep(0.02, 0.0, abs(r - 0.185) - 0.012), smoothstep(0.02, 0.0, r - 0.075));
  float rays = smoothstep(0.02, 0.0, abs(r - 0.13) - 0.03) * step(0.35, fract(atan(one * 0.53, up) / 6.28318 * 8.0));
  return max(fillet, max(sun_, rays)) * 0.045;
}
/** One face's ivy: strands that wander from their root, down (way_ 1) or up (-1), a leaf to each side in turn. */
float strands(vec2 at, float out_, float root, float way_, float longest, float seed) {
  float d = 1e3;
  for (float k = 0.0; k < 4.0; k++) {
    float n = hash2(vec2(k + 1.0, seed)), long_ = longest * (0.28 + 0.72 * hash2(vec2(seed, k + 5.0))), x = -0.85 + 0.5 * k + 0.3 * n;
    float down = clamp((root - at.y) * way_, 0.0, long_), one = floor(down / 0.21), small = 1.0 - 0.45 * down / long_;
    for (float j = 0.0; j < 2.0; j++) {
      float i = one + j; if (i * 0.21 > long_) continue;
      float y = root - way_ * 0.21 * i, side = mod(i, 2.0) < 0.5 ? 1.0 : -1.0, way = x + 0.13 * sin(i * 0.9 + n * 6.0);
      vec3 q = vec3(at.x - way - side * 0.11 * small, at.y - y, out_ - 0.05); q.xy = turn(side * (0.7 + 0.5 * hash2(vec2(i, k + seed)))) * q.xy;
      q.z += 0.25 * abs(q.x);
      d = min(d, (length(q / vec3(0.105, 0.165, 0.045) / small) - 1.0) * 0.045 * small);
    }
  }
  return d;
}
/** 8: ivy on a pillar's face toward us and on its left one. */
float ivy(vec3 q, float half_, float high, float seed) {
  bool broken = high < 6.0; float root = broken ? 1.25 : high - 0.1, way_ = broken ? -1.0 : 1.0, longest = broken ? 1.9 : 3.5, d = 1e3;
  if (abs(q.x) < half_ + 0.3) d = strands(q.xy, -q.z - half_, root, way_, longest, seed);
  if (abs(q.z) < half_ + 0.3) d = min(d, strands(q.zy, -q.x - half_, root, way_, longest, seed + 3.0));
  return d;
}
/** 9: the banner; 1: its pole. */
vec2 banner(vec3 p) {
  vec3 q = p - uBanner.xyz; float round_ = length(q - vec3(uBanner.w * 0.5, 1.9, 0.0)) - uBanner.w * 0.5 - 2.0; if (round_ > 0.8) return vec2(round_, 9.0);
  float pole = taper(q, vec3(-0.12, -0.8, 0.0), vec3(0.16, 3.1, 0.0), 0.075, 0.055); pole = min(pole, length(q - vec3(0.17, 3.2, 0.0)) - 0.13);
  // It snaps in the wind: free at its end, held at the pole.
  float x = q.x - 0.13, along = clamp(x / uBanner.w, 0.0, 1.0);
  float wave = 0.34 * sin(x * 2.3 - 0.8 + 0.7 * q.y) * sqrt(along) + 0.10 * sin(x * 5.1 + q.y) * along, sag = 0.34 * along + 0.10 * sin(x * 2.0) * along;
  float up = q.y + sag - 2.18, end_ = uBanner.w * (0.80 - 0.26 * smoothstep(0.55, 0.0, abs(up)) + 0.24 * (noise2(vec2(up * 5.0, 3.0)) - 0.5) + 0.10 * noise2(vec2(up * 17.0, 1.0)));
  float cloth = max(max(abs(q.z - wave) - 0.02, abs(up) - 0.74 + 0.10 * along + 0.05 * noise2(vec2(x * 6.0, sign(up)))), max(-x, x - end_));
  // Two holes the weather wore.
  cloth = max(cloth, 0.14 - length((vec2(x, up) - vec2(uBanner.w * 0.50, 0.36)) * vec2(0.8, 1.2)));
  return vec2(min(pole, cloth * 0.55), pole < cloth * 0.55 ? 1.5 : 9.0);
}
`;
