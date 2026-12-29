/**
 * GLSL for foam or cloud lying among a scene's things, soft all through and
 * with no line of its own. `thick(p)` is how thick it is at a place (over 0
 * in it). Makes `vec4 <name>On(from, way, far, start)`: its color, already
 * weighed by how much it hides, and how much that is. `start` (0 to 1) shifts
 * the first step, a different way for each pixel, or its steps would show.
 * With `stride`, a body small and finely torn: it walks that far at a time in
 * it and leaps what is empty, for which `thick` must be, outside, about minus
 * the way there; its edge is crisper and its hollows darker.
 */
export const softBody = ({
  name,
  thick,
  lit,
  shade,
  sun,
  near = 3,
  past,
  stride,
}: {
  name: string;
  thick: string;
  lit: string;
  shade: string;
  /** The way to the light, of length 1. */
  sun: string;
  /** None of it lies nearer than this, or farther than `past`. */
  near?: number;
  past: number;
  stride?: number;
}) =>
  stride
    ? /* glsl */ `
vec4 ${name}On(vec3 from, vec3 way, float far, float start) {
  const float STRIDE = ${stride.toFixed(3)}; float t = ${near.toFixed(1)}, end = min(far, ${past.toFixed(1)}), clear_ = 1.0, leapt = 0.0; vec3 sum = vec3(0.0);
  for (int i = 0; i < 420 && clear_ > 0.02 && t < end; i++) {
    vec3 p = from + way * t; if (p.y < -0.1 && way.y <= 0.0) break; float here = ${thick}(p); if (here <= 0.0) { leapt = clamp(-0.5 * here, STRIDE, 1.2); t += leapt; continue; }
    // Back to where it went in, or each pixel would start at a depth of its own: grain.
    if (leapt > 0.0) { float out_ = t - leapt, in_ = t; for (int k = 0; k < 6; k++) { float mid = 0.5 * (out_ + in_); if (${thick}(from + way * mid) > 0.0) in_ = mid; else out_ = mid; } t = in_ + 0.5 * STRIDE; leapt = 0.0; p = from + way * t; here = max(${thick}(p), 0.0); }
    float sunny = exp(-4.6 * max(0.0, ${thick}(p + ${sun} * 0.22)) - 3.0 * max(0.0, ${thick}(p + ${sun} * 0.7)) - 1.8 * max(0.0, ${thick}(p + ${sun} * 1.7))), hides = 1.0 - exp(-smoothstep(0.0, 0.16, here) * STRIDE * 14.0);
    sum += clear_ * hides * mix(${shade}, ${lit}, sunny); clear_ *= 1.0 - hides; t += STRIDE;
  }
  return vec4(sum, 1.0 - clear_);
}
`
    : /* glsl */ `
vec4 ${name}On(vec3 from, vec3 way, float far, float start) {
  const int STEPS = 110; const float NEAR = ${near.toFixed(1)}; float step_ = (min(far, ${past.toFixed(1)}) - NEAR) / float(STEPS), t = NEAR + step_ * start, clear_ = 1.0; vec3 sum = vec3(0.0); if (step_ <= 0.0) return vec4(0.0);
  for (int i = 0; i < STEPS && clear_ > 0.02; i++, t += step_) {
    vec3 p = from + way * t; if (p.y < -0.1 && way.y <= 0.0) break; float here = ${thick}(p); if (here <= 0.0) continue;
    float sunny = exp(-2.6 * max(0.0, ${thick}(p + ${sun} * 0.6)) - 1.8 * max(0.0, ${thick}(p + ${sun} * 1.6))), hides = 1.0 - exp(-smoothstep(0.0, 0.42, here) * step_ * 5.5);
    sum += clear_ * hides * mix(${shade}, ${lit}, sunny); clear_ *= 1.0 - hides;
  }
  return vec4(sum, 1.0 - clear_);
}
`;
