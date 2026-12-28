// The light the dark pictures of Inkpurr share: his eyes and his gold keep
// their own light, whatever falls on the ink round them.
export const OWN_LIGHT = /* glsl */ `
/** 1 on the gold of his eyes and his moon, 0 on ink, porcelain and paint. */
float golden(vec3 own) { return smoothstep(0.55, 0.80, own.r) * smoothstep(0.22, 0.42, own.r - own.b); }
`;
