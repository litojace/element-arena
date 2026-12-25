// A cut crystal, for amber and for glass alike.
export const CRYSTAL = /* glsl */ `
/** A crystal: six sides and a point. */
float crystal(vec3 q,float r,float h){vec2 a=abs(q.xy);
 float across=max(a.x*.866+a.y*.5,a.y);
 return max(max(across-r,(q.z-h)*.5+across*.82-r*.1),-q.z-4.);}
`;
