// What Prismell's light is cut from: clear glass that the fight tints in any
// of its colors, and the black glass of its Ascendant form.
import {
  GLASS as COLORS,
  SPECTRUM,
} from "../../../apps/client/src/boss-skills/prismell/palette";
import { color, outline } from "./color";
import { CRYSTAL } from "./crystal";
import { FACING } from "./forms";
import type { Sculpture } from "./sculptor";

const LINE = outline(COLORS.line, 0.85);

const GLASS = /* glsl */ `${CRYSTAL}
const float TURN=6.28318;
const vec3 SHADE=${color(COLORS.clear[0])},MID=${color(COLORS.clear[1])},PALE=${color(COLORS.clear[2])},WHITE=${color(COLORS.clear[3])},
 BLACK=${color(COLORS.smoke[0])},UMBRA=${color(COLORS.smoke[1])},DUSK=${color(COLORS.smoke[2])},VIOLET=${color(COLORS.smoke[3])},
 GOLD0=${color(COLORS.gold[0])},GOLD1=${color(COLORS.gold[1])},GOLD2=${color(COLORS.gold[2])},GOLD3=${color(COLORS.gold[3])};
float level(vec3 n){return steps(clamp(dot(n,LIGHT)*.62+.44,0.,.999),6.);}
/** Clear glass: each face its own gray, the light that went in leaving by its edges. */
vec3 clear(vec3 p,vec3 n,vec3 v){
 float l=level(n)*3.;
 vec3 c=l<1.?mix(SHADE,MID,l):l<2.?mix(MID,PALE,l-1.):mix(PALE,WHITE,l-2.);
 // What is seen through it is broken up: faces deeper in.
 vec2 in1=cells(p*.052+n*2.7);
 c=mix(c,in1.y>.55?WHITE:SHADE,.26*step(.22,abs(in1.y-.5)));
 c=mix(c,WHITE,(1.-smoothstep(.02,.05,in1.x))*.45);
 return mix(c,WHITE,smoothstep(.93,.97,l/3.));}
vec3 metal(vec3 n){float l=level(n)*3.;return l<1.?mix(GOLD0,GOLD1,l):l<2.?mix(GOLD1,GOLD2,l-1.):mix(GOLD2,GOLD3,l-2.);}
${FACING}
`;

/** A cut gem that hangs in the air, turning: a quarter of a side a frame. */
export const gem: Sculpture = {
  name: "gem",
  width: 50,
  height: 84,
  ax: 25,
  ay: 40,
  ink: LINE,
  inkWidth: 1.2,
  frames: [0, 1, 2, 3].map((i) => ({ t: i / 4, seed: 5 })),
  form: `${GLASS}
float map(vec3 p){vec3 q=facing(p,0.);q.xz=rot(uT*TURN/6.+.2)*q.xz;gId=1.;
 vec2 a=abs(q.xz);float across=max(a.x*.866+a.y*.5,a.y);
 // A short girdle, a long point below and a cut-off one above.
 return max(across-15.,max(across*.78+q.y*.42-15.2,max(across*.8-q.y*.52-15.6,-q.y-27.)))*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(clear(p,n,v),.94);}`,
};

/**
 * A prism standing on its foot in a gold shoe: clear (0), then with the light
 * in it (1), white where it enters at the tip and six colors at the foot.
 */
export const prism: Sculpture = {
  name: "prism",
  width: 84,
  height: 84,
  ax: 42,
  ay: 68,
  ink: LINE,
  inkWidth: 1.3,
  frames: [0, 1].map((t) => ({ t, seed: 8 })),
  form: `${GLASS}
const vec3 RAY[6]=vec3[6](${SPECTRUM.map((c) => color(c)).join(",")});
/** Its own place: x across, y down from its tip, z toward us. */
vec3 own(vec3 p){vec3 q=facing(p,0.);q.y+=56.;q.xz=rot(-.3)*q.xz;return q;}
float map(vec3 p){vec3 q=own(p);
 float d=max(abs(q.x)*.875-q.y*.485,max(q.y-54.,abs(q.z)-8.));gId=1.;
 float shoe=max(max(abs(q.x)-32.,abs(q.z)-10.5),abs(q.y-53.)-3.6);
 if(shoe<d){d=shoe;gId=2.;}
 return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(metal(n),1.);
 vec3 q=own(p),c=clear(p*.8,n,v);
 float l=level(n),down=clamp(q.y/52.,0.,1.),fan=clamp((q.x/max(q.y*.55,1.)+1.)*3.,0.,5.99);
 vec3 ray=mix(RAY[int(fan)],WHITE,.18+.3*step(.72,l));
 vec3 lit=mix(WHITE,ray*mix(.86,1.08,l),smoothstep(.2,.42,down));
 return vec4(mix(c,lit,uT*.92),.96);}`,
};

/** Broken panes and splinters, four of them. */
export const shard: Sculpture = {
  name: "shard",
  width: 52,
  height: 56,
  ax: 26,
  ay: 28,
  ink: LINE,
  inkWidth: 1.1,
  frames: [11, 12, 14, 17].map((seed, i) => ({ t: i / 4, seed })),
  form: `${GLASS}
float map(vec3 p){vec3 q=facing(p,0.);q.xz=rot(.5+uT*2.)*q.xz;q.yz=rot(.35)*q.yz;gId=1.;
 float d=abs(q.z)-3.4+abs(q.x)*.06;
 // Three breaks, or four: long and pointed, never square.
 for(int i=0;i<4;i++){float f=float(i),a=f*TURN/4.+(h11(f)-.5)*1.1;d=max(d,dot(q.xy,vec2(cos(a),sin(a)))-(i%2==0?5.+3.*h11(f+3.):12.+5.*h11(f+3.)));}
 return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(clear(p*1.5,n,v),.96);}`,
};

/** Glass driven up through the floor: a few tall crystals, leaning out. */
export const teeth: Sculpture = {
  name: "teeth",
  width: 104,
  height: 118,
  ax: 52,
  ay: 84,
  ink: LINE,
  inkWidth: 1.3,
  frames: [31, 34, 38].map((seed, i) => ({ t: i / 3, seed })),
  form: `${GLASS}
/** A spike of six sides, drawn out to a needle's point. */
float spike(vec3 q,float r,float h){vec2 a=abs(q.xy);float across=max(a.x*.866+a.y*.5,a.y);
 return max((across-r*min(1.,(h-q.z)/(h*.62)))*.92,-q.z-6.);}
float map(vec3 p){float d=1e3;
 // Five of them open like a hand of cards: the middle one tallest, a clear gap between their tips.
 for(int i=0;i<5;i++){float f=float(i),k=f-2.,s=k*.3+(h11(f)-.5)*.12;
  vec3 q=p-vec3(k*6.5,4.-abs(k)*3.,0.);
  q.xz=rot(-s)*q.xz;q.xy=rot(.5+h11(f+7.))*q.xy;
  d=min(d,spike(q,8.2-abs(k)*1.1,(66.-15.*abs(k))*(.88+.2*h11(f+3.))));}
 gId=1.;return max(d,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 // Whole faces, each one tone: darker where it leaves the floor, white at its tip.
 float l=level(n)*3.;
 vec3 c=l<1.?mix(SHADE,MID,l):l<2.?mix(MID,PALE,l-1.):mix(PALE,WHITE,l-2.);
 c*=mix(.8,1.,smoothstep(0.,16.,p.z));
 return vec4(mix(c,WHITE,smoothstep(26.,54.,p.z)*.6),.97);}`,
};

/** A feather of cut glass on a gold quill, lying, its tip up the picture. */
export const plume: Sculpture = {
  name: "plume",
  width: 66,
  height: 146,
  ax: 33,
  ay: 134,
  ink: LINE,
  inkWidth: 1.2,
  frames: [{ t: 0, seed: 21 }],
  form: `${GLASS}
/** Its half width, \`u\` of the way to its tip. */
float wide(float u){return 24.*pow(clamp(u,0.,1.),.5)*pow(clamp(1.-u,0.,1.),.62)*2.05;}
float map(vec3 p){float along=-p.y-4.,u=along/114.;p.z-=6.;
 // Barbs, each cut to a point: they slope up and out from the quill.
 float cut=abs(fract((along-abs(p.x)*.85)/11.)-.5),w=wide((along-abs(p.x)*.2)/114.)-4.5*fract((along-abs(p.x)*.85)/11.)*smoothstep(.12,.3,u);
 float d=max(abs(p.x)-w,abs(p.z-(2.6-abs(p.x)*.12)-cut*3.2)-2.4);d=max(d,max(-along,along-114.));gId=1.;
 vec3 q=p-vec3(0.,-clamp(along,-3.,104.)-4.,4.5);float quill=length(q)-mix(2.7,1.1,clamp(u,0.,1.));
 if(quill<d){d=quill;gId=2.;}
 return d*.6;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return id>1.5?vec4(metal(n),1.):vec4(clear(p*.9,n,v)*mix(.8,1.,mod(floor((-p.y-4.-abs(p.x)*.85)/11.),2.)),.92);}`,
};

/** A six-sided pane of the shield over its heart, as it is blown off: three turns. */
export const pane: Sculpture = {
  name: "pane",
  width: 60,
  height: 60,
  ax: 30,
  ay: 30,
  ink: LINE,
  inkWidth: 1.2,
  frames: [-0.5, 0.15, 0.85].map((t, i) => ({ t, seed: 41 + i })),
  form: `${GLASS}
float map(vec3 p){vec3 q=facing(p,0.);q.xz=rot(uT)*q.xz;q.yz=rot(uT*.6)*q.yz;
 vec2 a=abs(q.xy);float across=max(a.x*.866+a.y*.5,a.y);
 // Cut to a slope all round, in a thin setting of gold.
 float d=max(across-21.,abs(q.z)-4.+max(0.,across-13.)*.36);gId=1.;
 float set=max(abs(across-21.)-1.7,abs(q.z)-2.6);if(set<d){d=set;gId=2.;}
 return d*.75;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return id>1.5?vec4(metal(n),1.):vec4(clear(p,n,v),.86);}`,
};

/** The moon that takes the sun: black glass, cut round; then cracked through with light. */
export const moon: Sculpture = {
  name: "moon",
  width: 106,
  height: 112,
  ax: 53,
  ay: 56,
  ink: outline(COLORS.smoke[0], 0.95),
  inkWidth: 1.4,
  frames: [0, 1].map((t) => ({ t, seed: 51 })),
  form: `${GLASS}
float map(vec3 p){vec3 q=facing(p,0.);float d=length(q)-45.;gId=1.;
 for(int i=0;i<60;i++){float f=float(i),z=1.-(f+.5)/60.*2.,a=f*2.39996,r=sqrt(max(0.,1.-z*z));
  d=max(d,dot(q,normalize(vec3(cos(a)*r,sin(a)*r,z)))-43.4);}
 return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float l=level(n),rim=1.-abs(dot(n,v));
 vec3 c=mix(BLACK,UMBRA,smoothstep(.2,.75,l));c=mix(c,DUSK,smoothstep(.72,.95,l));
 c=mix(c,VIOLET,smoothstep(.55,.95,rim)*.6);
 vec2 k=cells(p*.032+3.);c=mix(c,mix(GOLD2,WHITE,1.-smoothstep(0.,.05,k.x)),(1.-smoothstep(.06,.12,k.x))*uT);
 return vec4(c,1.);}`,
};

/** Smoked glass grown round a raider: whole, then three times clearer. Seen through. */
export const cage: Sculpture = {
  name: "cage",
  width: 112,
  height: 140,
  ax: 56,
  ay: 98,
  ink: outline(COLORS.smoke[1], 0.9),
  inkWidth: 1.5,
  frames: [0, 1, 2, 3].map((i) => ({ t: i / 4, seed: 61 })),
  form: `${GLASS}
float map(vec3 p){vec2 a=vec2(p.x,p.y*1.1);a=rot(.26)*a;float k=TURN/8.,g=atan(a.y,a.x);g=mod(g+k*.5,k)-k*.5;float r=length(a)*cos(g);
 // Eight sides, wider at its waist, closed to a cut-off point.
 float d=max(r-(30.+.3*p.z),r*.8+p.z*.6-58.);d=max(d,p.z-84.);gId=1.;return max(d,-p.z)*.75;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 // Which of its panes this is, and whether the light has cleared it.
 float side=floor(atan(n.y,n.x)/TURN*8.+.5),row=n.z>.3?1.:0.,mine=fract(side*.375+row*.5+.13);
 if(n.z>.97)mine=.6;
 float cleared=step(mine,uT),l=level(n);
 vec3 dark=mix(BLACK,DUSK,smoothstep(.3,.95,l)),lit=mix(GOLD3,WHITE,l);
 vec2 in1=cells(p*.05+n);float vein=1.-smoothstep(.02,.06,in1.x);
 float alpha=mix(.46,.12,cleared);vec3 c=mix(dark,lit,cleared);
 c=mix(c,mix(VIOLET,WHITE,cleared),vein*.55);
 return vec4(c,max(alpha,vein*.4));}`,
};
