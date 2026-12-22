// Inkpurr's ink: what every one of its sculptures is made of.
import { INK as COLORS } from "../../../apps/client/src/boss-skills/inkpurr/palette";
import type { Sculpture } from "./sculptor";

const parts = (hex: number) =>
  [16, 8, 0].map((shift) => ((hex >> shift) & 255) / 255);
const color = (hex: number) =>
  `vec3(${parts(hex)
    .map((v) => v.toFixed(3))
    .join(",")})`;
const [r, g, b] = parts(COLORS.line);
export const LINE: Sculpture["ink"] = [r, g, b, 0.95];

export const INK = /* glsl */ `
const float TURN=6.28318;
const vec3 DEEP=${color(COLORS.body[0])},DARK=${color(COLORS.body[1])},BODY=${color(COLORS.body[2])},LIT=${color(COLORS.body[3])},
 LILAC=${color(COLORS.lilac)},GLOSS=${color(COLORS.gloss)},PAD=${color(COLORS.pad)},MOON=${color(COLORS.moon)},GOLD=${color(COLORS.gold)};
/** Wet ink: nearly black where it turns away, violet in the light, one hard shine. */
vec3 ink(vec3 n,vec3 v,vec3 p){
 float l=clamp(dot(n,LIGHT)*.55+.45,0.,1.),flow=noise(p*.05+vec3(0.,0.,uT*2.));
 float s=steps(clamp(l*.9+(flow-.5)*.35,0.,.999),4.)*3.;
 vec3 c=s<1.?mix(DEEP,DARK,s):s<2.?mix(DARK,BODY,s-1.):mix(BODY,LIT,s-2.);
 // The moon behind it: a cool edge on the side away from the light.
 float rim=pow(1.-abs(dot(n,-v)),2.5)*clamp(.55-dot(n.xy,LIGHT.xy),0.,1.);
 c=mix(c,LILAC,smoothstep(.12,.3,rim)*.85);
 float spec=pow(max(dot(reflect(v,n),LIGHT),0.),26.);
 return mix(c,GLOSS,smoothstep(.35,.5,spec)*.95);}
float ball(vec3 p,vec3 c,vec3 r){vec3 q=(p-c)/r;return (length(q)-1.)*min(r.x,min(r.y,r.z));}
float rod(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 g=p-a,e=b-a;float k=clamp(dot(g,e)/dot(e,e),0.,1.);return length(g-e*k)-mix(ra,rb,k);}
/** A tongue that bends from A by way of B to C: thick at its root, thin in its neck, heavy at its tip. */
float tongue(vec3 p,vec3 A,vec3 B,vec3 C,float root,float tip){float d=1e3;vec3 a=A;
 for(int i=1;i<=7;i++){float u=float(i)/7.,o=float(i-1)/7.;vec3 b=mix(mix(A,B,u),mix(B,C,u),u);
  float ra=mix(root,tip*.62,smoothstep(0.,.8,o)),rb=mix(root,tip*.62,smoothstep(0.,.8,u));
  d=smin(d,rod(p,a,b,ra,rb),1.5);a=b;}
 return smin(d,length(p-C)-tip,tip*1.4);}
/** Drops flung from a ring, each on its own arc; \`far\` and \`high\` are the most. */
float drops(vec3 p,float from,float far,float high,float t){float d=1e3;
 for(int i=0;i<11;i++){float f=float(i),w=h31(vec3(f,3.,uSeed+7.)),a=f*2.39996+uSeed;
  vec3 c=vec3(vec2(cos(a),sin(a))*(from+far*(.4+.6*w)*t),high*(.45+.55*fract(w*7.))*4.*t*(1.-t)+2.);
  d=min(d,length(p-c)-(1.8+4.4*w*w)*(1.-.55*t));}
 return d;}
`;
