// Inkpurr's ink where it runs and lands: the stroke its lunge leaves, the
// pools it melts into and rises from, and what splashes.
import { INK, LINE } from "./ink";
import type { Sculpture } from "./sculptor";

/** How long one stretch of the stroke is (px). */
export const STROKE_LONG = 190;
/** Flat on the floor, turned any way: no light from one side. */
const FLAT = `${INK}
float map(vec3 p){gId=1.;return p.z-.5;}`;

/**
 * A brush stroke seen from above, one stretch of it after another (four, the
 * last one its end), wet and then drying: bristle marks, a ragged edge.
 */
export const stroke: Sculpture = {
  name: "stroke",
  width: STROKE_LONG,
  height: 84,
  ax: STROKE_LONG / 2,
  ay: 42,
  ink: LINE,
  inkWidth: 0,
  endless: true,
  frames: [0, 1].flatMap((t) => [0, 1, 2, 3].map((seed) => ({ t, seed }))),
  form: `${FLAT}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float x=p.x+uSeed*${STROKE_LONG}.,y=p.y/34.;
 float hair=noise(vec3(p.y*.42,3.,x*.007)),fine=noise(vec3(p.y*1.1,8.,x*.011));
 float half_=.86+.12*noise(vec3(x*.03,2.,y>0.?1.:5.))+.1*noise(vec3(x*.11,7.,y>0.?3.:9.))-.1;
 // It runs out of ink toward its end; dry, more of the floor comes through.
 float end=uSeed>2.5?smoothstep(-70.,95.,p.x):0.;
 float begun=uSeed<.5?smoothstep(-66.,-95.,p.x):0.;
 float a=smoothstep(half_+.03,half_-.03,abs(y));
 a*=smoothstep(.12,.3,hair*.6+fine*.4+.42-.55*max(end,begun)-.42*uT);
 float edge=smoothstep(.5,.98,abs(y)/half_);
 vec3 c=mix(mix(DARK,BODY,smoothstep(.5,.66,hair)*.8),DEEP,edge*.8);
 c=mix(c,LILAC,smoothstep(.9,.97,abs(y)/half_)*.6*(1.-uT));
 float shine=smoothstep(.62,.7,noise(vec3(x*.016,y*9.,6.)))*smoothstep(.75,.4,abs(y))*(1.-uT);
 c=mix(c,mix(LILAC,GLOSS,.5),shine*.6);
 return vec4(mix(c,DEEP,uT*.45),a*mix(.97,.8,uT));}`,
};

/** A pool of ink with a wet, lobed edge. */
export const pool: Sculpture = {
  name: "pool",
  width: 200,
  height: 150,
  ax: 100,
  ay: 75,
  ink: LINE,
  inkWidth: 1.4,
  frames: [1, 2].map((seed) => ({ t: 0, seed })),
  form: `${INK}
float map(vec3 p){
 float a=atan(p.y*1.35,p.x),r=length(p.xy*vec2(1.,1.35));
 float R=80.+7.*sin(a*3.+uSeed*2.)+4.*sin(a*5.-uSeed)+2.5*sin(a*9.+uSeed*4.);
 gId=1.;float d=length(vec2(max(0.,r-R),p.z*1.5))-3.;
 for(int i=0;i<5;i++){float f=float(i),w=h31(vec3(f,uSeed,3.)),b=f*2.39996+uSeed;
  d=min(d,length((p-vec3(vec2(cos(b),sin(b)*.74)*(90.+6.*w),0.))*vec3(1.,1.3,1.4))-(2.5+3.5*w));}
 return max(d*.6,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float r=length(p.xy*vec2(1.,1.35)),flat_=smoothstep(.9,.99,n.z);
 float swirl=noise(vec3(p.xy*.03+vec2(noise(vec3(p.xy*.02,uSeed)),0.)*2.5,2.));
 vec3 c=mix(ink(n,v,p),mix(DEEP,DARK,smoothstep(.4,.6,swirl)),flat_);
 // The sky in it: a long pale shine along one side.
 float sky=smoothstep(3.,0.,abs(r-66.))*smoothstep(.35,.8,-(p.x*.6+p.y)/80.);
 return vec4(mix(c,LILAC,flat_*sky*.8),1.);}`,
};

/** How big a drop is painted, across (px). */
const DROP = 12;
/** One drop in the air: of ink, or of the moon's gold. */
export const drop: Sculpture = {
  name: "drop",
  width: 24,
  height: 24,
  ax: 12,
  ay: 12,
  ink: LINE,
  inkWidth: 0.7,
  frames: [0, 1].map((t) => ({ t, seed: 1 })),
  form: `${INK}
// Seen from above and in front at once, a true ball would look like an egg.
float map(vec3 p){gId=1.;return (length(p*vec3(1.,1.4142,1.4142))-${DROP / 2}.)*.7;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float l=dot(n,LIGHT);
 vec3 gold=mix(mix(GOLD,DEEP,.35),mix(GOLD,GLOSS,.35),smoothstep(-.2,.7,l));
 gold=mix(gold,GLOSS,smoothstep(.93,.97,dot(reflect(v,n),LIGHT)));
 return vec4(uT<.5?ink(n,v,p*4.):gold,1.);}`,
};

/** The full moon as a pool shows it: whole, then broken by a ripple. */
export const moon: Sculpture = {
  name: "moon",
  width: 108,
  height: 76,
  ax: 54,
  ay: 38,
  ink: LINE,
  inkWidth: 0,
  frames: [0, 0.5, 1].map((t) => ({ t, seed: 1 })),
  form: `${FLAT}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 p.y*=1.3;
 // Ripples cross it in bows, no two alike, and leave it in floating pieces.
 float wild=noise(vec3(p.xy*vec2(.05,.08),3.)),bow=length(vec2(p.x*.62,p.y+44.));
 float crest=smoothstep(-.25,.45,sin(bow*.42+wild*5.));
 float pieces=smoothstep(.34,.56,noise(vec3(p.x*.075,p.y*.13,9.)));
 p.x+=sin(bow*.42+wild*4.)*5.*uT;
 float r=length(p.xy)/31.,gap=mix(1.,crest*pieces*smoothstep(1.1,.55,r),smoothstep(0.,.8,uT));
 float seas=smoothstep(.55,.66,noise(vec3(p.xy*.075,4.)));
 float disc=smoothstep(1.,.95,r);
 vec3 c=mix(mix(GLOSS,MOON,smoothstep(.2,.9,r)),mix(MOON,LILAC,.45),seas*.7);
 float halo=smoothstep(1.45,1.,r)*.3*(1.-uT*.6);
 return vec4(mix(LILAC,c,disc),max(disc*clamp(gap,0.,1.),halo));}`,
};

/** How far the light of a moonlit pool reaches, as painted (px). */
export const GLADE = 100;
/**
 * A pool of moonlight at night, from above: the whole moon in its middle, and
 * its light, that ripples and thins away to nothing at the edge.
 */
export const glade: Sculpture = {
  name: "glade",
  width: GLADE * 2,
  height: GLADE * 2,
  ax: GLADE,
  ay: GLADE,
  ink: LINE,
  inkWidth: 0,
  frames: [{ t: 0, seed: 1 }],
  form: `${FLAT}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float r=length(p.xy)/${GLADE}.,soft=pow(clamp(1.-r,0.,1.),1.15);
 // Ripples run round it, broken here and there as on water.
 float ring=sin(r*34.+2.*noise(vec3(p.xy*.03,2.)))*.5+.5;
 float broken=smoothstep(.42,.62,noise(vec3(p.xy*.035,8.)));
 vec3 c=mix(vec3(.62,.7,.98),vec3(.9,.94,1.),smoothstep(.9,.35,r));
 float a=soft*(.62+.34*smoothstep(.72,.95,ring)*broken);
 vec2 q=p.xy/vec2(41.,34.);vec2 w=rot(.7)*p.xy*.055;w+=1.6*vec2(noise(vec3(w,1.)),noise(vec3(w,6.)));
 float m=length(q),seas=smoothstep(.5,.6,noise(vec3(w,4.)));
 float halo=smoothstep(1.7,1.,m)*.35,disc=smoothstep(1.02,.97,m);
 vec3 face=mix(mix(GLOSS,MOON,smoothstep(.2,.9,m)),mix(MOON,LILAC,.45),seas*.7);
 return vec4(mix(mix(c,MOON,halo),face,disc),max(disc,clamp(a+halo*.5,0.,1.)));}`,
};

/**
 * Ink that wells up out of a pool as something stands up in it: a round
 * swell, that opens into petals, that fall back. In two halves, for what
 * stands in its middle: one behind it, one in front.
 */
const well = (half: "far" | "near"): Sculpture => ({
  name: `well-${half}`,
  width: 270,
  height: 290,
  ax: 135,
  ay: 186,
  ink: LINE,
  inkWidth: 1.5,
  frames: [0.08, 0.2, 0.34, 0.5, 0.68, 0.86].map((t) => ({ t, seed: 2 })),
  form: `${INK}
float map(vec3 p){
 float r=length(p.xy),a=atan(p.y,p.x)+3.14159,late=smoothstep(.55,1.,uT),open=smoothstep(.12,.75,uT);
 float rise=smoothstep(0.,.3,uT)*(1.-.85*late);
 float d=1e3;gId=1.;
 // Petals: a wall of ink with tongues along its top, that opens and curls over.
 float k=a/TURN*9.,i=floor(k),fold=0.,high=(52.+10.*sin(a*2.+1.))*rise;
 float lean=mix(3.,30.,open),z=clamp(p.z/max(high,1.),0.,1.);
 float wall=abs(r-mix(27.,50.,open)-lean*z*z)-mix(9.,4.,z)*(1.-.5*late);
 wall=smax(wall*.8,p.z-high*(.62+.2*cos((k-i-.5)*TURN)),7.);d=wall;
 for(int j=-1;j<=1;j++){float f=mod(i+float(j)+9.,9.),w=h31(vec3(f,5.,uSeed)),b=(f+.5)/9.*TURN-3.14159;vec2 way=vec2(cos(b),sin(b));
  float R0=mix(27.,50.,open)+lean*.3,far=R0+lean*(1.2+.7*w),up=high*(1.05+.55*w);
  d=smin(d,tongue(p,vec3(way*R0,high*.45),vec3(way*(R0+lean*.5),up*1.15),vec3(way*far,up*(1.-.6*open*w)+2.),8.,3.6+3.2*w),7.);}
 float R=mix(30.,68.,open)*(1.+.05*sin(a*7.));
 d=smin(d,(length(vec2(r-R,p.z*1.3))-mix(12.,5.,late))*.8,10.);
 d=min(d,drops(p,30.,74.,120.,uT));
 return max(d*.85,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(ink(n,v,p),p.y*${half === "near" ? "1." : "-1."}<0.?-1.:1.);}`,
});
export const wellFar = well("far"),
  wellNear = well("near");

/** A tongue of ink thrown up from the floor, the same from every side. */
export const lick: Sculpture = {
  name: "lick",
  width: 100,
  height: 124,
  ax: 50,
  ay: 96,
  ink: LINE,
  inkWidth: 1.5,
  frames: [1, 2].flatMap((seed) =>
    [0.15, 0.4, 0.65, 0.88].map((t) => ({ t, seed })),
  ),
  form: `${INK}
float map(vec3 p){
 float late=smoothstep(.5,1.,uT),rise=smoothstep(0.,.35,uT)*(1.-.8*late),d=1e3;gId=1.;
 for(int i=0;i<4;i++){float f=float(i),w=h31(vec3(f,2.,uSeed)),x=(f-1.5)*15.;
  float high=(26.+38.*w)*rise,lean=(x*.35+8.*(w-.5));
  vec3 A=vec3(x*.8,4.*(w-.5),0.),B=vec3(x+lean*.5,0.,high*.7),C=vec3(x+lean*1.4,2.,high);
  d=smin(d,tongue(p,A,B,C,11.,3.+2.6*w),8.);}
 d=smin(d,ball(p,vec3(0.),vec3(37.,11.,5.)),9.);
 d=min(d,drops(p,8.,30.,62.,uT));
 return max(d*.85,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(ink(n,v,p),1.);}`,
};

/** A rolling ring of ink, as sculpted: how far out it is, and in how many arcs. */
export const RING = { radius: 230, arcs: 16 };
/**
 * One arc of it, the `n`-th from the far side round to the near one: a thick
 * lip that tips outward, with tongues. The ring's other side mirrors these.
 */
const swell = (n: number): Sculpture => {
  const step = (2 * Math.PI) / RING.arcs,
    at = (-Math.PI / 2 + n * step).toFixed(5);
  return {
    name: `swell-${n}`,
    width: 150,
    height: 170,
    ax: 75,
    ay: 96,
    ink: LINE,
    inkWidth: 1.5,
    frames: [{ t: 0.4, seed: 1 }],
    form: `${INK}
const float AT=${at},R=${RING.radius.toFixed(1)};
float map(vec3 p){
 gId=1.;p.xy+=R*vec2(cos(AT),sin(AT));
 // From its far side round, the same on the left as on the right.
 float a=abs(atan(p.x,-p.y)),out_=length(p.xy)-R,along=a*R;
 float top=21.+5.*sin(a*7.+1.)+3.*sin(a*17.),lean=clamp(p.z/30.,0.,1.);
 vec3 q=vec3(0.,out_+9.-9.*lean*lean,p.z);
 float d=ball(q,vec3(0.),vec3(1e3,13.-3.*lean,top));
 for(int i=0;i<3;i++){
  float each=TURN*.5*R/27.,g=floor(along/each)+float(i-1),f=g<0.?-1.-g:g>26.?53.-g:g,w=h31(vec3(f,4.,2.)),c=(f+.5+.5*(w-.5))*each;
  // The first and the last have their mirror image beside them.
  c=g<0.?-c:g>26.?TURN*R-c:c;
  float high=top*(1.2+.75*w);
  d=smin(d,tongue(vec3(along,out_,p.z),vec3(c,-8.,top*.5),vec3(c,-3.,high),vec3(c,5.+7.*w,high*.84),8.,3.2+2.4*w),7.);}
 return max(d*.7,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec2 c=p.xy+R*vec2(cos(AT),sin(AT));
 // A hair past its share each way, so that no seam shows.
 float off=abs(atan(sin(atan(c.y,c.x)-AT),cos(atan(c.y,c.x)-AT)));
 return vec4(ink(n,v,p),off>${(step / 2 + 0.012).toFixed(5)}?-1.:1.);}`,
  };
};
export const swells = Array.from({ length: RING.arcs / 2 + 1 }, (_, n) =>
  swell(n),
);

/** A cat of ink come down flat: a splash that reaches 105 out, paws and all. */
export const splat: Sculpture = {
  name: "splat",
  width: 264,
  height: 250,
  ax: 132,
  ay: 136,
  ink: LINE,
  inkWidth: 1.5,
  frames: [0.08, 0.22, 0.4, 0.62, 0.86].map((t) => ({ t, seed: 3 })),
  form: `${INK}
float map(vec3 p){
 float r=length(p.xy),a=atan(p.y,p.x)+3.14159,go=1.-pow(1.-min(1.,uT/.45),2.),late=smoothstep(.5,1.,uT);
 float d=1e3;gId=1.;
 for(int i=0;i<13;i++){float f=float(i),w=h31(vec3(f,1.,uSeed)),b=(f+.4*w)/13.*TURN;vec2 way=vec2(cos(b),sin(b)),side=vec2(-way.y,way.x);
  float far=mix(34.,(64.+34.*w),go),high=(20.+34.*w)*sin(min(1.,uT*1.25)*3.14159);
  d=smin(d,tongue(p,vec3(way*24.,0.),vec3(way*far*.62+side*10.*(w-.5),high),vec3(way*far,high*.25+2.),11.*(1.-.4*late),4.+4.4*w*w),9.);}
 float R=mix(26.,64.,go)*(1.+.08*sin(a*5.+1.)+.05*sin(a*8.));
 d=smin(d,(length(vec2(max(0.,r-R),p.z*1.5))-3.5)*.7,10.);
 d=min(d,drops(p,40.,66.,60.,uT));
 return max(d*.8,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float flat_=smoothstep(.93,.995,n.z)*step(p.z,6.);
 return vec4(mix(ink(n,v,p),mix(DEEP,DARK,smoothstep(.4,.6,noise(vec3(p.xy*.05,2.)))),flat_*.8),1.);}`,
};

/** A wet pawprint. */
export const print: Sculpture = {
  name: "print",
  width: 76,
  height: 72,
  ax: 38,
  ay: 40,
  ink: LINE,
  inkWidth: 1.3,
  frames: [{ t: 0, seed: 1 }],
  form: `${INK}
float map(vec3 p){vec3 q=p*vec3(1.,1.,1.6);gId=1.;
 float d=ball(q,vec3(0.,9.,0.),vec3(19.,14.,5.));
 d=smin(d,min(ball(q,vec3(-10.,14.,0.),vec3(9.,8.,4.)),ball(q,vec3(10.,14.,0.),vec3(9.,8.,4.))),5.);
 for(int i=0;i<4;i++){float x=float(i)-1.5;d=min(d,ball(q,vec3(x*14.5,-19.+4.4*x*x*1.1,0.),vec3(6.4,8.6,4.)));}
 return max(d*.6,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(ink(n,v,p),1.);}`,
};

/** Ink that climbs a lantern's post and closes a paw over its lamp. */
export const climb: Sculpture = {
  name: "climb",
  width: 100,
  height: 150,
  ax: 50,
  ay: 112,
  ink: LINE,
  inkWidth: 1.5,
  frames: [0.12, 0.35, 0.58, 0.8, 1].map((t) => ({ t, seed: 1 })),
  form: `${INK}
float map(vec3 p){
 float up=smoothstep(0.,.8,uT)*68.,shut=smoothstep(.62,1.,uT),d=1e3;gId=1.;
 float a=atan(p.y,p.x),R=26.+4.*sin(a*3.)+3.*sin(a*5.+1.);
 d=(length(vec2(max(0.,length(p.xy)-R*(.7+.3*uT)),p.z*1.4))-3.)*.7;
 // Two arms that wind round the post.
 for(int k=0;k<2;k++){vec3 A=vec3(0.);
  for(int i=0;i<=9;i++){float u=float(i)/9.,h=u*up,b=u*5.4+float(k)*3.14159+.6,w=mix(15.,mix(9.,15.,smoothstep(40.,62.,h)),smoothstep(0.,.35,u));
   vec3 B=vec3(cos(b)*w,sin(b)*w,h);if(i>0)d=smin(d,rod(p,A,B,mix(8.,5.5,u),mix(8.,5.5,u+.1)),4.);A=B;}
  if(uT>.3)d=smin(d,length(p-A)-7.5,4.);}
 // The paw that shuts over the lamp.
 if(shut>0.){vec3 c=vec3(0.,1.,mix(84.,72.,shut));d=smin(d,ball(p,c,vec3(23.,18.,17.)*(.4+.6*shut)),6.);
  for(int i=0;i<4;i++){float x=float(i)-1.5;d=smin(d,ball(p,c+vec3(x*11.,13.,-9.-4.*shut+2.*x*x*.6),vec3(6.8,7.5,11.)*(.4+.6*shut)),3.);}}
 return max(d*.85,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(ink(n,v,p),1.);}`,
};

/** How long one stretch of the night's edge is (px). */
export const NIGHT_LONG = 320;
/** The front of the night as it pours in, from above: ragged ink, stars in it. */
export const night: Sculpture = {
  name: "night",
  width: NIGHT_LONG,
  height: 62,
  ax: NIGHT_LONG / 2,
  ay: 50,
  ink: LINE,
  inkWidth: 0,
  endless: true,
  frames: [0, 0.5].map((t) => ({ t, seed: 1 })),
  form: `${FLAT}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float u=p.x/${NIGHT_LONG}.*TURN;vec2 c=vec2(cos(u),sin(u));
 // The dark comes from the top of its box; its fingers reach down to y = 0.
 float reach_=noise(vec3(c*2.6,uT*3.))*30.+noise(vec3(c*7.,uT*4.+3.))*14.-38.;
 float in_=reach_-p.y,a=smoothstep(-2.,5.,in_);
 vec3 k=mix(DARK,DEEP,smoothstep(0.,24.,in_));
 k=mix(k,LILAC,smoothstep(-2.,2.,in_)*smoothstep(9.,3.,in_)*.85);
 vec2 cell=floor(vec2(p.x,p.y)/13.),q=fract(vec2(p.x,p.y)/13.)-.5;float w=h31(vec3(mod(cell.x,20.),cell.y,2.));
 vec2 o=(vec2(fract(w*7.),fract(w*13.))-.5)*.6;float star=smoothstep(.1+.05*w,.03,length(q-o))*step(.6,w)*smoothstep(7.,14.,in_);
 k=mix(k,MOON,star);
 return vec4(k,a*mix(.95,0.,smoothstep(14.,46.,in_)));}`,
};
