// Tidal Wave, in stretches that meet: a low round swell, and a high wave that
// curls over. All their lines are sums of whole turns along the wave, so a
// stretch ends exactly as it began and its three moments loop.
import type { Sculpture } from "./sculptor";

const INK: Sculpture["ink"] = [0.05, 0.29, 0.38, 0.5];

/** How long a stretch is: four fit the court's width, two its height. */
export const WAVE_SPAN = { along: 382, side: 414 };

const FLOW = /* glsl */ `
const float TURN=6.28318;
const vec3 ABYSS=vec3(.03,.25,.39),DEEP=vec3(.05,.40,.55),SEA=vec3(.12,.60,.73),SHALLOW=vec3(.48,.87,.91),FOAM=vec3(.96,1.,1.);
/** Where a point is along the wave, as an angle, and the moment as one. */
float S(float x){return x/SPAN*TURN;}
float M(){return uT*TURN;}
/** A slow swell along the wave (-1 to 1), another for each \`k\`. */
float sway(float s,float k){return .5*sin(s*2.+k*1.7+M())+.3*sin(s*3.-k*2.3)+.2*sin(s*7.+k*4.1-M());}
/** Froth: bubbles of many sizes (0 a hole, 1 thick). \`q\`: along, across (px). */
float froth(vec2 q){float r=SPAN/TURN,a=S(q.x);
 vec3 c=vec3(vec2(cos(a),sin(a))*r,q.y);
 vec2 big=cells(c*.16+vec3(0.,0.,uT*.6)),small=cells(c*.37+9.);
 return clamp(big.x*1.5*.65+small.x*1.3*.45,0.,1.);}
/** Light that lies in long lines along the wave. */
float lines(float s,float u,float k){
 float v=sin(u*.46+1.1*sin(s*2.+k)+.4*sin(s*5.-k*2.)+M());
 return smoothstep(.84,.93,v)*smoothstep(-.15,.5,sin(s*3.+u*.06+k*3.)+.4*sin(s*8.+k));}
/** Tones with an edge, as the game is drawn, but the edges stay soft. */
float tones(float l){return mix(l,steps(clamp(l,0.,.999),4.),.72);}
vec3 body(float l){l=tones(l);return mix(mix(DEEP,SEA,smoothstep(0.,.5,l)),SHALLOW,smoothstep(.45,1.,l)*.85);}
`;

/** The parts both waves share: the foam at the front foot, and torn behind. */
const FOOT = /* glsl */ `
float foot(float x,float u){float s=S(x);
 float reach=8.+3.*sway(s,3.)+2.5*sin(s*13.+M())*sin(s*4.);
 return smoothstep(0.,5.,u-(FRONT-reach))*smoothstep(.12,.3,froth(vec2(x,u))+.75*smoothstep(FRONT-5.,FRONT,u));}
float torn(float x,float u){float s=S(x);
 return smoothstep(-19.+5.*sway(s,6.),-34.,u)*smoothstep(.3,.42,froth(vec2(x*1.,u*1.6)))*.9;}
`;

const LOW = /* glsl */ `
float H(float s){return H0*(.9+.12*sway(s,1.));}
float crest(float s){return 3.+5.*sway(s,2.);}
float map(vec3 w){vec3 p=local(w);float s=S(p.x),u=p.y,c=crest(s);
 float back=smoothstep(-FRONT-2.,c,u),front=1.-smoothstep(c,FRONT+4.,u);
 float d=(p.z-H(s)*min(back,front)*(.75+.25*back*front)-1.6)*.55;
 d=smax(d,abs(u)-FRONT+.6*sin(s*17.),2.);gId=1.;
 return max(d,-p.z);}
vec4 paint(vec3 w,vec3 n,vec3 v,float id){
 vec3 p=local(w);float s=S(p.x),u=p.y,c=crest(s);
 // Rounded: light on its back, light coming through its top, dark in front.
 float l=smoothstep(-FRONT,c-4.,u)*(1.-.8*smoothstep(c-2.,c+24.,u));
 vec3 col=body(l+.05*sway(s*1.,7.));
 col=mix(col,FOAM,lines(s,u,1.)*mix(.75,.25,smoothstep(c,c+14.,u)));
 col=mix(col,ABYSS,.25*smoothstep(c+8.,c+18.,u));
 float f=max(foot(p.x,u),torn(p.x,u));
 return vec4(mix(col,mix(SHALLOW,FOAM,.55+.45*froth(vec2(p.x+2.,u+2.))),f),1.);}`;

const HIGH = /* glsl */ `
float H(float s){return H0*(.93+.1*sway(s,1.));}
const float LIP=5.;
/** Its tongues stand this far ahead of its lip (px): seen over it from behind. */
const float OVER=9.;
/** The hollow under the lip: its middle, and its size. */
vec3 barrel(float h){float r=h*ROUND;return vec3(AHEAD,h-r-LIP*1.6,r);}
/** How far round the lip has come (an angle; 0 is level with the middle). */
float reach(float s){return .02-.42*sway(s,4.);}
float map(vec3 w){vec3 p=local(w);float s=S(p.x),u=p.y,z=p.z,h=H(s)*stands(p.x);
 vec3 b=barrel(h);vec2 q=vec2(u-b.x,z-b.y);
 // Its back, rising in one long curve, cut away in front.
 float d=(z-h*smoothstep(-FRONT-RAMP,b.x+4.-STEEP,u))*.6;
 d=smax(d,u-b.x-2.,8.);d=smax(d,b.z-length(q),5.);
 // The foot of the hollow runs out to the front.
 d=smin(d,max(max(z-(3.+10.*(1.-smoothstep(0.,26.,u)))*min(1.,stands(p.x)*1.5),u-FRONT+2.),-u),8.);
 d=smax(d,abs(u)-FRONT,2.);
 // The lip.
 float a=atan(q.y,q.x),e=reach(s),k=clamp((1.7-a)/(1.7-e),0.,1.);
 float arc=abs(length(q)-b.z-LIP*.5)-LIP*mix(1.,.62,k);
 arc=smax(arc,(e-a)*b.z,4.);
 arc=smax(arc,(a-2.4)*b.z,4.);
 if(a<-1.6)arc=1e3;
 d=smin(d,arc,5.);gId=1.;
 // Its edge breaks into foam, thicker here and thinner there.
 vec2 tip=vec2(cos(e),sin(e))*(b.z+LIP*.5);
 float bead=length(q-tip)-(3.6+1.8*sway(s,9.)+2.2*froth(vec2(p.x,z*1.3)))*FOAMS;
 if(bead<d){d=bead;gId=2.;}
 d=smax(d,ends(p),3.);
 // Tongues of water flicked up off the crest: the wind hooks them all one way.
 if(TONGUES>0.){float near=1e3;
  for(int i=-1;i<=1;i++){float g=floor(p.x/SPAN*TONGUES+.5)+float(i);
   vec3 r=h33(vec3(mod(g,TONGUES),2.,9.));
   float x=(g+(r.x-.5)*.45)/TONGUES*SPAN,top=H(S(x))*stands(x);
   if(stands(x)<.5)continue;
   float flick=1.+.25*sin((uT+r.y)*6.28318),tall=(11.+15.*r.y)*flick;
   vec3 A=vec3(x-6.,b.x+OVER*.4,top-7.),B=vec3(x-1.,b.x+OVER,top+tall*1.2),C=vec3(x+13.+10.*r.y,b.x+OVER,top+tall*.8);
   for(int k=0;k<5;k++){float u0=float(k)/5.,u1=u0+.2;
    vec3 m=mix(mix(A,B,u0),mix(B,C,u0),u0),e=mix(mix(A,B,u1),mix(B,C,u1),u1)-m;
    float w=clamp(dot(p-m,e)/dot(e,e),0.,1.);
    near=min(near,length(p-m-e*w)-(5.2+3.*r.z)*mix(1.,.3,u0+w*.2));}}
  d=smin(d,near,7.);}
 // Spray off the top, blown back.
 for(int i=0;i<SPRAY;i++){float n=26.+float(i)*7.,g=floor(p.x/SPAN*n+.5),gi=mod(g,n);
  vec3 r=h33(vec3(gi,float(i)*3.,5.));
  float fly=fract(r.z+uT);
  vec3 c=vec3((g+(r.x-.5)*.7)/n*SPAN,b.x-6.-26.*fly*r.y,h+1.+20.*r.x*sin(fly*3.14159)+3.*fly);
  float drop=length(p-c)-(.6+1.9*r.y*r.y)*(1.-.6*fly);
  if(drop<d&&stands(c.x)>.4){d=drop;gId=3.;}}
 return max(d*.8,-z);}
vec4 paint(vec3 w,vec3 n,vec3 v,float id){
 vec3 p=local(w);float s=S(p.x),u=p.y,z=p.z,h=H(s)*stands(p.x);vec3 b=barrel(h);
 // Above the ground it hits it thins toward the top: only the band is danger.
 float over=ALONG>0.?(-FRONT-(w.y-.86*w.z))/(h*.86-4.):0.,thin=mix(1.,THIN,smoothstep(.0,.9,over));
 if(id>2.5)return vec4(FOAM,.95);
 if(id>1.5)return vec4(mix(SHALLOW,FOAM,.45+.55*froth(vec2(p.x+2.,z+2.))),mix(1.,thin,.6));
 vec2 q=vec2(u-b.x,z-b.y);float in0=length(q);
 vec3 col;float f=0.;
 // Inside the curl: what faces its middle, and the foot that runs out of it.
 bool inside=in0<b.z+2.&&dot(local(n).yz,q)<0.;
 if(inside||u>b.x+4.&&z<14.){
  // The hollow: darkest under the lip, paler where it draws water up its foot.
  // \`up\`: how far from the foot to the lip, as the camera sees it.
  float lip=b.x+b.z*.9-SEEN*b.y,seen=u-SEEN*z;
  float up=clamp((FRONT-6.-seen)/(FRONT-6.-lip),0.,1.);
  col=mix(mix(DEEP,SEA,.35),ABYSS*.62,tones(smoothstep(.0,1.,up)));
  float pull=sin(s*23.+2.5*sin(s*5.)+up*1.6)+.8*sin(s*37.+4.*sin(s*3.)-up*2.);
  col=mix(col,SEA,.3*smoothstep(.9,1.5,pull)*(1.-up*.6));
  // Water falling from the lip: threads that break into drops on the way.
  for(int i=0;i<2;i++){float n=i==0?15.:27.,g=floor(p.x/SPAN*n+.5),gi=mod(g,n);
   vec3 r=h33(vec3(gi,float(i)+2.,8.));
   float fall=seen-lip,down=1.-up,end=mix(.35,1.05,r.y);
   if(down>end)continue;
   float x=(g+(r.x-.5)*.8)/n*SPAN+1.1*sin(up*4.+r.y*6.),tall=6.5+4.*r.z;
   float y=(fract(fall/tall-uT+r.y)-.5)*tall,run=tall*mix(.5,.04,smoothstep(0.,end*.75,down));
   float wide=(i==0?1.5:.85)*(.6+.6*r.z)*mix(1.,.65,down/end);
   float drop=length(vec2(p.x-x,max(abs(y)-run,0.)))-wide;
   f=max(f,(1.-smoothstep(-.25,.35,drop))*.85);}
  // From behind only its foam shows ahead of it, over a low shoulder.
  f=max(f,CRESTED);
 }else{
  // Its back and the outside of the lip: light comes through near the top.
  float k=clamp(z/h,0.,1.);
  float turn=u>b.x?smoothstep(1.4,-.1,atan(q.y,q.x)):0.;
  col=body(k*(1.-.62*turn)+.05*sway(s,7.));
  col=mix(col,FOAM,lines(s,u<b.x?u*.7+z*.3:-z*.8,2.)*.8*(1.-smoothstep(0.,.3,over))*(1.-CRESTED));
  // Water drawn up it in long curves, and a crest that has broken all along.
  float bend=(p.x*(1.-.25*k)+30.*sin(k*1.5)+4.*sin(p.x*.05+k*3.))/13.,own=h31(vec3(floor(bend),4.,2.));
  float run=fract(k*.8-uT+own),wide=(.1+.2*own)*sin(run*3.14159);
  float pull=(1.-smoothstep(wide-.05,wide+.05,abs(fract(bend)-.5)*2.))*step(.3,own)*smoothstep(.1,.35,k);
  f=max(f,CRESTED*max(pull*.75,smoothstep(.93,1.,k+.16*(froth(vec2(p.x*1.2,z*1.4))-.5)+.05*sin(p.x*.13))));
 }
 f=max(f,max(foot(p.x,u)*(1.-smoothstep(9.,16.,z)),torn(p.x,u)));
 f=max(f,spent(p));
 return vec4(mix(col,mix(SHALLOW,FOAM,.55+.45*froth(vec2(p.x+2.,u+2.))),f),max(thin,CRESTED*f*.92));}`;

/**
 * Seen from its end a wave would be a ribbon: the high one leans back, so its
 * crest, its lip and the hollow under it show within what hits.
 */
export const SIDE_LEAN = 0.34;
export type Way = "near" | "far" | "side";
interface Measures {
  way: Way;
  /** How tall it stands, how long a stretch is, how far each way it hits (px). */
  tall: number;
  span: number;
  front: number;
}
/** What every wave's form is written in, and which way it lies. */
const measures = ({ way, tall, span, front }: Measures, lean: number) => `
const float H0=${tall.toFixed(1)},SPAN=${span.toFixed(1)},HALF=${(span / 2).toFixed(1)},FRONT=${front.toFixed(1)},ALONG=${way === "side" ? "0." : "1."};
/** How far up the picture a px of height goes, across the wave. */
const float SEEN=${way === "side" ? SIDE_LEAN : 0.86};
/** Along the wave (x), the way it runs (y), up (z). */
vec3 local(vec3 p){return ${
  way === "near"
    ? "p"
    : way === "far"
      ? "vec3(p.x,-p.y,p.z)"
      : `vec3(p.y,p.x+${lean.toFixed(2)}*p.z,p.z)`
};}
`;
/** One with no ends: a stretch runs on into the next. */
const ENDLESS = `
float stands(float x){return 1.;}
float ends(vec3 p){return -1e3;}
float spent(vec3 p){return 0.;}
`;
/** How the high wave curls. */
const CURL = {
  /** The hollow: its size (a share of the height), and how far ahead (px). */
  ROUND: 0.33,
  AHEAD: 1,
  /** Its back: how far behind what hits it starts, how much sooner it is up. */
  RAMP: 8,
  STEEP: 0,
  /** How thick the foam on its lip is. */
  FOAMS: 1,
  /** Tongues of water flicked off its crest, so many to a stretch. */
  TONGUES: 0,
  /** 1: its whole crest is white, with water drawn up its back. */
  CRESTED: 0,
};
/** A wave that curls over the way it runs, a dark hollow under its lip. */
export const curl = (
  o: Measures & {
    /** Rows of drops blown back off its top. */
    spray: number;
    /** How much of it shows where it covers floor it doesn't hit. */
    thin?: number;
    /**
     * How it ends (GLSL): \`stands(x)\` how much of it is up, \`ends(p)\` cuts it
     * off, \`spent(p)\` how much of it is foam there (each 0 to 1 but \`ends\`).
     */
    ends?: string;
    curls?: Partial<typeof CURL>;
  },
) =>
  `${measures(o, SIDE_LEAN)}
const int SPRAY=${o.spray};
const float THIN=${(o.thin ?? 0.4).toFixed(2)};
${Object.entries({ ...CURL, ...o.curls })
  .map(([name, n]) => `const float ${name}=${n.toFixed(2)};\n`)
  .join("")}${FLOW}${FOOT}${o.ends ?? ENDLESS}${HIGH}`;
/**
 * How tall each stands (px). Low's phones draw the short one, not the high,
 * and no spray off its top: a picture costs its whole box.
 */
const TALL = { low: 24, high: 80, short: 50 };
/**
 * A stretch of a wave, its middle on the ground point: what hits runs 35 px
 * each side of it, and the foam at its foot ends exactly on the front edge.
 */
const wave = (way: Way, height: keyof typeof TALL): Sculpture => {
  const tall = TALL[height],
    high = height !== "low",
    front = 35,
    // How far up the screen it reaches past the ground it stands on.
    over = Math.round(tall * 0.86 * 1.05) + (high ? 22 : 4),
    span = way === "side" ? WAVE_SPAN.side : WAVE_SPAN.along,
    deep = front * 2 + 8;
  return {
    name: `wave-${way}-${height}`,
    width: way === "side" ? deep + 50 : span,
    height: way === "side" ? span : deep + over,
    ax: way === "side" ? deep / 2 + 25 : span / 2,
    ay: way === "side" ? span / 2 : deep / 2 + over,
    ink: INK,
    inkWidth: 0.8,
    endless: true,
    frames: [0, 1 / 3, 2 / 3].map((t) => ({ t, seed: 3 })),
    form: high
      ? curl({
          way,
          tall,
          span,
          front,
          spray: height === "high" ? 3 : 0,
          // Seen from behind: a back with no way through to the hollow.
          curls: way === "far" ? { RAMP: 0, STEEP: 22 } : {},
        })
      : `${measures({ way, tall, span, front }, 0)}${FLOW}${FOOT}${LOW}`,
  };
};
export const waves = [
  ...(["near", "far", "side"] as const).flatMap((way) => [
    wave(way, "low"),
    wave(way, "high"),
  ]),
  wave("near", "short"),
  wave("far", "short"),
];
