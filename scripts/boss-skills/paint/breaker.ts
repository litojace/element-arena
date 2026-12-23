// The Breaker Wall: a wave that stands up between two of its calm lanes. Its
// back is one round hump whose crest leans the way it goes, water runs up its
// face, it foams along its foot, and it sinks away into spray at both ends.
import type { Sculpture } from "./sculptor";
import { INK, WATER } from "./water";

/** A stretch of it (its lanes are 420 apart and 170 wide), and how it stands. */
const LONG = 250,
  HIGH = 106,
  /**
   * As a Low phone draws it when it goes up the court: seen from behind it
   * covers the floor above what it hits, so it stands lower.
   */
  SHORT = 50,
  /** What hits: this far each side of its middle. */
  HALF_DEEP = 45,
  /** Seen from its end it leans back, or it would be a ribbon. */
  SIDE_LEAN = 0.42,
  /** Room for what flies off it: less flies off the short one. */
  ROOM = 26,
  SHORT_ROOM = 10;
type Way = "near" | "far" | "side";

/** A point along the wave (x), the way it runs (y), up (z). */
const LOCAL: Record<Way, string> = {
  near: "p",
  far: "vec3(p.x,-p.y,p.z)",
  side: `vec3(p.y,p.x+${SIDE_LEAN}*p.z,p.z)`,
};
const form = (way: Way, high: number) =>
  `${WATER}
const float HALF=${LONG / 2}.,H0=${high}.,FRONT=${HALF_DEEP}.,CREST=2.,TOSS=${(high / HIGH).toFixed(3)};
vec3 local(vec3 p){return ${LOCAL[way]};}
float moment(){return uT*TURN;}
/** How much of it stands here: none at its two ends. */
float stands(float x){float e=(HALF-abs(x)+4.*sin(x*.05+moment()))/HALF;return sin(clamp(e*1.25,0.,1.)*1.5708);}
/** One great round back, that swells and sinks a little. */
float height(float x){
 float peak=.93+.05*sin(x*.045+.8+.6*sin(moment()))+.02*sin(x*.1+2.-moment());
 return H0*mix(.10,peak,pow(stands(x),1.3));}
/** Its outline across: a long hollow back, a crest, a steep hollow face. */
float across(float u){
 float back=clamp((u+FRONT)/(CREST+FRONT),0.,1.),face=clamp((FRONT-u)/(FRONT-CREST),0.,1.);
 return min(.28*back+.72*pow(back,2.6),.22*face+.78*pow(face,2.2));}
/** The crest reaches ahead of its foot. */
float lean(float k){return 20.*k*k*k;}
/** Less than nothing within what hits: its corners are rounded off, and ragged. */
float inside(vec3 p){vec2 q=max(abs(p.xy)-vec2(HALF,FRONT)+30.,0.);
 return length(q)-30.+7.*noise(vec3(p.xy*.11,uT*2.))*step(1.,q.x);}
float map(vec3 w){vec3 p=local(w);
 float h=height(p.x),k=clamp(p.z/h,0.,1.15);
 float d=(p.z-h*across(p.y-lean(k)))*.3;
 d=smax(d,inside(p)+2.,3.);gId=1.;
 // The crest breaks: foam sits on it in lumps and hangs over the face.
 float lump=noise(vec3(p.x*.10,7.,uT*3.)),tall1=stands(p.x);
 float bead=length(vec2(p.y-CREST-lean(1.)*tall1-1.-3.*lump,(p.z-h+3.+3.*lump)*.8))-(4.5+4.*lump)*smoothstep(.0,.55,tall1);
 bead=max(bead-1.4*bubbles(p*1.1)+.5,abs(p.x)-HALF+8.);
 if(bead*.7<d){d=bead*.7;gId=2.;}
 // Drops thrown ahead off the peaks, and up off both ends.
 for(int i=0;i<26;i++){float fi=float(i),fly=fract(h31(vec3(fi,2.,3.))+uT);
  vec3 r=vec3(h31(vec3(fi,5.,1.)),h31(vec3(fi,8.,4.)),h31(vec3(fi,1.,6.)));
  bool end=i<12;float side=mod(fi,2.)*2.-1.;
  vec3 c=end?vec3(side*(HALF-34.+30.*r.x+10.*fly),mix(-20.,28.,r.y),8.+TOSS*(20.+38.*r.z)*sin(fly*3.14159)*(1.2-r.x*.7))
   :vec3((r.x-.5)*LONG1,CREST+20.+20.*fly*r.y,0.);
  if(!end)c.z=height(c.x)+3.+TOSS*17.*r.z*sin(fly*3.14159)-7.*fly;
  float drop=length(p-c)-(1.1+3.*r.y*r.y)*(1.-.55*fly);
  if(drop<d){d=drop;gId=3.;}}
 // Foam heaped along the foot, thickest at the ends where it falls in.
 float heap=noise(vec3(p.x*.09,3.,uT*2.)),ends=1.-stands(p.x);
 float foot=length(vec2(p.y-FRONT+7.+4.*heap,(p.z-1.)*1.25))-(3.5+6.*heap+5.*ends);
 float rear=length(vec2(p.y+FRONT-7.,(p.z-1.)*1.4))-(1.+4.*heap+6.*ends);
 float fall=length(vec3(max(HALF-22.-abs(p.x),0.)*.8,max(abs(p.y)-26.,0.),(p.z-1.)*1.2))-(5.+7.*heap);
 foot=smax(min(min(foot,rear),fall)-4.*bubbles(p*1.1)+2.,inside(p),3.);
 if(foot*.7<d){d=foot*.7;gId=2.;}
 return max(d,-p.z);}
vec4 paint(vec3 w,vec3 n,vec3 v,float id){
 vec3 p=local(w);
 if(id>2.5)return vec4(FOAM,.95);
 if(id>1.5)return vec4(foam(n,p),1.);
 float h=height(p.x),k=clamp(p.z/h,0.,1.);bool face=p.y-lean(k)>CREST;
 // Thick and dark at its foot; toward the crest the light comes through.
 vec3 deep=vec3(.03,.27,.42),glass=vec3(.52,.93,.90);
 float up=clamp(p.z/(H0*.88),0.,1.);
 float l=steps(clamp(mix(up,k,.35)*.92+.10*sin(p.x*.062+1.)+(face?0.:.12),0.,.999),5.);
 vec3 c=l<.5?mix(deep,SEA,l*2.):mix(SEA,glass,l*2.-1.);
 // Streaks of foam drawn up it, in long curves that gather at the crest.
 float bend=p.x*(1.-.3*k)+34.*sin(k*1.5)+5.*sin(p.x*.05+k*3.),r=floor(bend/15.),own=h31(vec3(r,4.,2.));
 float mid=abs(fract(bend/15.)-.5)*2.,run=fract(k*.8-uT+own);
 float wide=(.12+.2*own)*sin(run*3.14159);
 float streak=(1.-smoothstep(wide-.06,wide+.06,mid))*step(.25,own)*smoothstep(.06,.25,k)*step(.02,wide);
 c=mix(c,FOAM,streak*(face?.8:.55));
 c=mix(c,FOAM,smoothstep(.86,1.,k+.1*(own-.5))*.8);
 float net=bubbles(vec3(p.xy*.9,p.z*.6));
 c=mix(c,FOAM,(1.-smoothstep(.0,.34,k))*smoothstep(.42,.2,net)*.75);
 // The wave hides no one behind it: above the ground it hits it is thinner.
 float over=clamp((-FRONT-(w.y-.86*w.z))/40.,0.,1.);
 return vec4(c,${way === "side" ? "1." : "mix(1.,.62,over)"});}`.replaceAll(
    "LONG1",
    `${LONG - 50}.`,
  );

const breaker = (way: Way, high = HIGH): Sculpture => {
  const side = way === "side",
    room = high === SHORT ? SHORT_ROOM : ROOM,
    deep = HALF_DEEP * 2 + 2 * room,
    up = Math.round(high * 0.86) + room;
  return {
    name: `wave-${way}-${high === SHORT ? "short-" : ""}breaker`,
    width: side ? deep + Math.round(high * SIDE_LEAN) : LONG + 2 * room,
    height: side ? LONG + up + room : HALF_DEEP * 2 + up,
    ax: side ? deep / 2 + Math.round(high * SIDE_LEAN) : LONG / 2 + room,
    ay: side ? LONG / 2 + up : HALF_DEEP + up,
    ink: INK,
    inkWidth: 0.9,
    frames: [0, 1 / 3, 2 / 3].map((t) => ({ t, seed: 3 })),
    form: form(way, high),
  };
};
/** Coming down the court, going up it, and going to its right. */
export const breakers = [
  ...(["near", "far", "side"] as const).map((way) => breaker(way)),
  breaker("far", SHORT),
];
