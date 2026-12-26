import type { Sculpture } from "./sculptor";

/**
 * A billow of the court's dust, rolling up and thinning out: a body with a
 * lit side, not a blur. uT is its life, the seed its shape.
 */
export const billow: Sculpture = {
  name: "billow",
  width: 136,
  height: 128,
  ax: 68,
  ay: 94,
  ink: [0.42, 0.31, 0.2, 0.42],
  inkWidth: 1,
  frames: [1, 2].flatMap((seed) =>
    [0.08, 0.25, 0.45, 0.66, 0.86].map((t) => ({ t, seed })),
  ),
  form: `
const vec3 LIT=vec3(.95,.86,.69),MID=vec3(.82,.69,.49),LOW=vec3(.63,.49,.34);
float map(vec3 p){
 float d=1e3,grow=.5+.62*pow(uT,.55);
 for(int i=0;i<9;i++){float f=float(i),a=f*2.4+h11(f)*1.2;
  float far=(i==0?0.:15.+10.*h11(f+4.))*grow,up=(6.+16.*h11(f+8.))*(.6+1.1*uT);
  vec3 c=vec3(cos(a)*far*1.35,sin(a)*far*.8,i==0?17.*grow+9.*uT:up);
  d=smin(d,length(p-c)-(9.+8.*h11(f+12.)+(i==0?5.:0.))*grow,3.2);}
 // It curls as it rolls, and holes eat into it as it goes.
 vec3 q=p*.06;q.z-=uT*1.4;
 d-=(noise(q)-.5)*9.+(noise(q*2.3)-.5)*2.6;
 d+=smoothstep(.4,1.,uT)*(noise(p*.055+vec3(3.,1.,-uT*2.))*30.-7.);
 gId=1.;return max(d*.7,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float l=steps(clamp(dot(n,LIGHT)*.5+.5+p.z*.0035,0.,.999),3.);
 vec3 c=l<.5?mix(LOW,MID,l*2.):mix(MID,LIT,l*2.-1.);
 return vec4(c,mix(.95,.62,uT));}`,
};
