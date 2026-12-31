// Fire as it goes (GLSL), painted on a sheet that stands across the picture: a
// white-hot throat, one great leaning tongue torn into thin licks, strings of
// lava that break into drops, sparks. No line round any of it. After NOISE.

/** Strings of lava: where from (x), how fast (x, y), how thick, in plumes. */
const STRINGS = [
  [-0.1, -0.55, 1.75, 0.02],
  [0.06, 0.95, 1.5, 0.024],
  [-0.16, -1.05, 1.15, 0.017],
  [0.15, 1.45, 1.05, 0.02],
  [0.0, 0.4, 2.0, 0.018],
  [-0.2, -1.5, 0.75, 0.014],
  [0.2, 1.75, 0.6, 0.015],
  [0.1, 0.7, 1.05, 0.014],
] as const;
const glsl = (n: number) => n.toFixed(3);

export const ERUPTION = /* glsl */ `
const vec4 STRINGS[${STRINGS.length}] = vec4[${STRINGS.length}](${STRINGS.map((s) => `vec4(${s.map(glsl).join(", ")})`).join(", ")});
/** Fire's own colors, from its dying edge to its white heart; .a is how much it hides. */
vec4 burning(float heat) {
  vec3 c = mix(vec3(0.62, 0.07, 0.07), vec3(0.96, 0.26, 0.06), smoothstep(0.0, 0.22, heat));
  c = mix(c, vec3(1.0, 0.60, 0.13), smoothstep(0.16, 0.46, heat)); c = mix(c, vec3(1.0, 0.90, 0.48), smoothstep(0.42, 0.74, heat));
  return vec4(mix(c, vec3(1.0, 0.99, 0.90), smoothstep(0.72, 1.05, heat)), smoothstep(0.0, 0.13, heat));
}
/** How hot one tongue is: it stands at 0, 1 tall, leaning to +x by lean, and tears into licks as it climbs, the thinner the larger fray is. */
float tongue(vec2 q, float wide, float lean, float seed, float fray) {
  float up = q.y, torn = smoothstep(0.05, 0.75, up);
  // The air rolls it: slow and wide low down, quicker higher.
  q.x += torn * 0.30 * (fbm2(vec2(q.x * 1.6, up * 2.3 + seed)) - 0.5) + torn * 0.10 * (noise2(vec2(q.x * 6.0, up * 5.0 + seed)) - 0.5);
  float u = (q.x - lean * up * up) / (wide * mix(1.0, 0.42, smoothstep(0.0, 1.0, up)));
  // Threads along the flow, thin and uneven, part the licks.
  float licks = 0.65 * fbm2(vec2(u * 2.6 + seed, up * 1.15)) + 0.35 * noise2(vec2(u * 7.5 + seed, up * 2.2)), body = 1.0 - pow(abs(u), 1.7);
  return min(body, 1.0) * 1.12 + (licks - 0.52) * mix(0.35, fray, torn) - 0.62 * pow(max(up, 0.0), 1.25) - 1.6 * smoothstep(0.80, 1.35, up) - 6.0 * max(-up - 0.35, 0.0);
}
/** Lava thrown in strings: whole near the throat, beads and drops farther on. */
float thrown(vec2 q) {
  float hot = 0.0;
  for (int i = 0; i < ${STRINGS.length}; i++) {
    vec4 s = STRINGS[i]; float near = 1e3, at = 0.0; vec2 a = vec2(s.x, 0.02);
    for (int k = 1; k <= 18; k++) {
      float t = float(k) / 18.0 * 1.05; vec2 b = vec2(s.x + s.y * t, 0.02 + s.z * t - 1.35 * t * t), ab = b - a;
      float h = clamp(dot(q - a, ab) / dot(ab, ab), 0.0, 1.0), d = length(q - a - ab * h); if (d < near) { near = d; at = t - (1.0 - h) * 0.0583; } a = b;
    }
    // Each drop is round ahead and thin behind.
    float beat = fract(at * (5.5 + 2.0 * hash1(float(i))) + hash1(float(i) + 3.0)), ahead = clamp((beat - 0.80) / 0.17, 0.0, 1.0), bead = beat < 0.80 ? pow(beat / 0.80, 2.4) * 0.8 : 0.8 * sqrt(1.0 - ahead * ahead), free = smoothstep(0.10, 0.34, at);
    float r = s.w * mix(0.75, 1.75 * bead * (0.6 + 0.8 * noise2(vec2(at * 9.0, float(i)))), free) * smoothstep(1.05, 0.85, at) + 0.0008;
    hot = max(hot, smoothstep(r, r * 0.25, near) * (0.86 - 0.42 * at)); if (at < 1.0) hot = max(hot, 0.10 * exp(-near * near * 900.0) * (1.0 - at));
  }
  return hot;
}
/** Sparks: small, a few to a hand's breadth, thinner the farther they fly. */
float sparks(vec2 q) {
  float hot = 0.0;
  for (int i = 0; i < 2; i++) {
    vec2 at = q * (13.0 + 9.0 * float(i)) + float(i) * 7.3, cell = floor(at), f = fract(at) - 0.5; float h = hash2(cell + 0.7), far = length(q - vec2(0.05, 0.45));
    vec2 off = 0.6 * (vec2(hash2(cell + 3.1), hash2(cell + 5.7)) - 0.5); hot = max(hot, step(0.66 + 0.40 * smoothstep(0.2, 1.3, far), h) * smoothstep(0.13 * h, 0.02, length((f - off) * vec2(1.0, 0.7))));
  }
  return hot * 0.8;
}
/** The eruption over a crater, in plumes from its middle, leaning to +x: its light, weighed, and how much it hides. */
vec4 eruption(vec2 q) {
  if (length(q - vec2(0.2, 0.5)) > 2.4) return vec4(0.0);
  float great = tongue(q / 1.34, 0.37, 0.58, 3.7, 3.2), side = tongue((q - vec2(-0.17, -0.02)) / 0.62, 0.24, -0.10, 9.1, 3.2), low = tongue((q - vec2(0.22, -0.02)) / 0.55, 0.26, 0.75, 15.3, 3.2);
  float throat = 1.25 * exp(-dot(q * vec2(2.7, 3.6), q * vec2(2.7, 3.6))), heat = max(max(great, max(side, low) * 0.86), throat);
  vec4 b = burning(heat); b.rgb *= b.a;
  float bits = max(thrown(q), sparks(q)); vec4 d = burning(bits); d.rgb *= d.a; b = b.a > 0.6 ? b : d + b * (1.0 - d.a);
  // Its glow in the air about it.
  float halo = 0.55 * exp(-dot(q - vec2(0.10, 0.30), q - vec2(0.10, 0.30)) * 3.2); return vec4(b.rgb + vec3(1.0, 0.36, 0.12) * halo * (1.0 - b.a), b.a);
}
`;
