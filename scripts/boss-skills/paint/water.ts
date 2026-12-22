import type { Sculpture } from "./sculptor";

/** Tidelotl's own line, thinner than the bodies': water has soft edges. */
const INK: Sculpture["ink"] = [0.05, 0.29, 0.38, 0.72];

const WATER = /* glsl */ `
const float TURN=6.28318;
const vec3 ABYSS=vec3(.05,.33,.47),SEA=vec3(.13,.58,.71),SHALLOW=vec3(.45,.86,.91),FOAM=vec3(.95,1.,1.);
/** Water with a body: dark where it is thick, bright where light comes through. */
vec3 water(vec3 n,vec3 v,float thin,float streak){
 float rim=pow(1.-abs(dot(n,-v)),2.),l=clamp(dot(n,LIGHT)*.5+.5,0.,1.);
 float s=steps(clamp(l*.55+thin*.42+streak*.2-.04,0.,.999),4.);
 vec3 c=s<.5?mix(ABYSS,SEA,s*2.):mix(SEA,SHALLOW,s*2.-1.);
 c=mix(c,FOAM,smoothstep(.4,.85,rim)*.5);
 float spec=pow(max(dot(reflect(v,n),LIGHT),0.),22.);
 return mix(c,vec3(1.),smoothstep(.4,.55,spec)*.95);}
/** Bubbles in churned foam: 0 where two meet, 1 in a bubble's middle. */
float bubbles(vec3 p){return smoothstep(0.,.55,cells(p*.085+uT*2.).x)*.65+smoothstep(0.,.5,cells(p*.19).x)*.35;}
vec3 foam(vec3 n,vec3 p){float l=clamp(dot(n,LIGHT)*.45+.62,0.,1.)*mix(.55,1.08,bubbles(p));return mix(SEA*1.12,FOAM,smoothstep(.1,.72,l));}
/** Which finger of a ring of \`n\` this turn is in, and how far from its middle. */
vec2 finger(float a,float n){float k=a/TURN*n,i=floor(k);return vec2(mod(i,n),k-i-.5);}
`;

/** One life of a splash: the far half (seed < 0), then the near half. */
const halves = (times: number[]) =>
  [-1, 1].flatMap((half) => times.map((t) => ({ t, seed: half })));

/**
 * The crown of water a big body throws up as it bursts out: uT is its life.
 * In two halves, so the body stands inside it.
 */
export const crown: Sculpture = {
  name: "crown",
  width: 480,
  height: 490,
  ax: 240,
  ay: 345,
  ink: INK,
  inkWidth: 1.1,
  frames: halves([0.06, 0.13, 0.22, 0.32, 0.43, 0.55, 0.68, 0.82]),
  form: `${WATER}
const float N=13.;
float big(float i){return h31(vec3(i,3.,1.));}
float R(){return mix(46.,92.,1.-pow(1.-uT,2.4));}
float H(){float u=min(1.,uT/.42);return 158.*(1.-pow(1.-u,2.))*(1.-.62*smoothstep(.42,1.,uT))+8.;}
/** Where the sheet stands at height k (0 foot, 1 rim), curling out near its rim. */
float lean(float k){return R()+(16.+34.*uT)*k*k+(10.+22.*uT)*pow(k,5.);}
float map(vec3 p){
 float r=length(p.xy),a=atan(p.y,p.x)+3.14159,h=H();
 vec2 f=finger(a,N);float b=big(f.x);
 // Points that taper to nothing, no two the same height.
 float lobe=(.2+.8*b)*pow(1.-abs(f.y)*2.,1.35);
 float top=h*(.42+.58*lobe),k=clamp(p.z/h,0.,1.15);
 vec3 c=vec3(cos(a),sin(a),0.);
 float wob=(noise(vec3(c.xy*2.6,p.z*.014-uT*3.))-.5)*12.*k;
 // Thick in its fingers, thin between them.
 float body=mix(10.,3.2,k)+5.5*lobe*k;
 float d=abs(r-lean(k)-wob)-body-sin(a*N*4.+noise(vec3(c.xy*5.,p.z*.02))*4.)*.7*k;
 d=smax(d*.78,p.z-top,9.);
 // It tears as it falls: holes open between the fingers.
 float tear=noise(vec3(c.xy*5.,p.z*.035+uT*2.))-.86+.5*smoothstep(.3,.95,uT)*smoothstep(.12,.5,k);
 if(uT>.3)d=smax(d,tear*26.,6.);
 gId=1.;
 for(int o=-1;o<=1;o++){float i=floor(a/TURN*N)+float(o),ii=mod(i,N),bb=big(ii),aa=(i+.5)/N*TURN-3.14159;
  float zt=h*(.42+.58*(.2+.8*bb)),kt=zt/h;vec2 way=vec2(cos(aa),sin(aa));
  // A drop pulling loose at each point.
  vec3 q=p-vec3(way*lean(kt),zt-2.);
  float swell=(2.4+3.2*bb)*(1.-.45*smoothstep(.5,1.,uT));
  d=smin(d,length(q)-swell,6.);
  // And those that broke loose.
  for(int j=0;j<2;j++){float w=h31(vec3(ii,7.+float(j),2.)),fly=uT*(46.+66.*w)*(1.+float(j)*.5);
   vec3 e=p-vec3(way*(lean(kt)+fly)+vec2(-way.y,way.x)*(w-.5)*26.,zt*(1.-.5*uT)+(22.+40.*w)*sin(uT*3.3));
   d=min(d,length(e*vec3(1.,1.,.86))-(2.2+3.6*h31(vec3(ii,5.+float(j),2.)))*(1.-.4*uT));}}
 // Churned foam where it leaves the floor.
 float puff=noise(vec3(c.xy*5.5,uT*4.));
 float s=length(vec2(r-R()-5.*uT,(p.z-2.)*1.2))-(7.+11.*puff+5.*uT)*(1.-.35*uT);
 s-=7.*bubbles(p)-2.;
 if(s*.7<d){d=s*.7;gId=2.;}
 return max(max(d,-p.z),uSeed>0.?-p.y:p.y);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(foam(n,p),1.);
 float a=atan(p.y,p.x)+3.14159,k=clamp(p.z/H(),0.,1.);
 float streak=noise(vec3(cos(a)*11.,sin(a)*11.,p.z*.016-uT*4.))-.5;
 // Light comes through the near wall from inside, most in the thin sheet
 // between its fingers.
 float near=step(0.,uSeed),sheet=smoothstep(.08,.42,abs(finger(a,N).y));
 vec3 c=water(n,v,k+near*(.3+.3*sheet),streak*1.5);
 c=mix(c,FOAM,smoothstep(.17,.25,streak)*.55*smoothstep(.1,.6,k)+smoothstep(.62,.86,k+streak*.5)*.75);
 return vec4(c,mix(mix(1.,.86,k),mix(.82,.58,sheet)+.12*k,near));}`,
};

/**
 * A single column of water with something inside it: it climbs, opens at the
 * top and comes down outward. Two halves, like the crown.
 */
export const column: Sculpture = {
  name: "column",
  width: 450,
  height: 510,
  ax: 225,
  ay: 385,
  ink: INK,
  inkWidth: 1.1,
  frames: halves([0.06, 0.13, 0.22, 0.32, 0.44, 0.56, 0.7, 0.85]),
  form: `${WATER}
float H(){float u=min(1.,uT/.36);return 262.*(1.-pow(1.-u,2.2))*(1.-.5*smoothstep(.5,1.,uT))+14.;}
/** How far the top has opened. */
float open(){return smoothstep(.22,.8,uT);}
float R(float k){float o=open();return 50.+16.*pow(1.-k,3.)-10.*sin(k*3.14159)*(1.-o)+o*(12.*k+64.*pow(k,3.5));}
float map(vec3 p){
 float r=length(p.xy),a=atan(p.y,p.x)+3.14159,h=H(),o=open();
 vec2 f=finger(a,9.);float b=h31(vec3(f.x,4.,2.));
 float lobe=(.3+.7*b)*exp(-f.y*f.y*9.);
 vec3 c=vec3(cos(a),sin(a),0.);
 float k=clamp(p.z/h,0.,1.12);
 float twist=sin(a*7.+p.z*.03-uT*9.)*2.6+(noise(vec3(c.xy*3.,p.z*.018-uT*5.))-.5)*13.;
 float d=abs(r-R(k)-twist*(.3+k))-mix(11.,4.5,k)-4.*lobe*k;
 d=smax(d*.72,p.z-h*(.74+.26*lobe),10.);
 // Fingers that fold over the rim and come down, the heavy ones farther.
 float side=r*sin(f.y*TURN/9.);
 vec2 P0=vec2(R(.8),h*.76),P1=vec2(R(1.)+26.*o,h*(1.02+.16*o*b)),P2=vec2(R(1.)+(30.+34.*b)*o+2.,h*(1.-o*(.25+.4*b)));
 float away=1e3;for(int s=0;s<5;s++){float u0=float(s)/5.,u1=u0+.2;
  vec2 A=mix(mix(P0,P1,u0),mix(P1,P2,u0),u0),B=mix(mix(P0,P1,u1),mix(P1,P2,u1),u1),g=vec2(r,p.z)-A,e=B-A;
  float w=clamp(dot(g,e)/dot(e,e),0.,1.);
  away=min(away,length(vec3(g-e*w,side))-(5.+6.5*b)*mix(1.,.72,u0+w*.2)-2.*b*step(3.5,float(s)));}
 d=smin(d,away*.85,15.);
 float tear=noise(vec3(c.xy*4.5,p.z*.03-uT*3.))-.88+.52*smoothstep(.45,1.,uT);
 if(uT>.4)d=smax(d,tear*26.,6.);
 gId=1.;
 for(int i=-1;i<=1;i++){float g=floor(a/TURN*9.)+float(i),ii=mod(g,9.),w=h31(vec3(ii,6.,1.)),aa=(g+.5)/9.*TURN-3.14159;
  vec2 way=vec2(cos(aa),sin(aa));
  vec3 e=p-vec3(way*(R(1.)+uT*(20.+58.*w)),h*(.95-.6*uT*uT)+(14.+44.*w)*sin(uT*3.2));
  d=min(d,length(e*vec3(1.,1.,.84))-(2.6+4.4*w)*(1.-.4*uT));}
 float puff=noise(vec3(c.xy*5.,uT*4.));
 float s=length(vec2(r-66.-20.*uT,(p.z-2.)*1.1))-(9.+13.*puff+7.*uT)*(1.-.3*uT);
 s-=7.*bubbles(p)-2.;
 if(s*.7<d){d=s*.7;gId=2.;}
 return max(max(d,-p.z),uSeed>0.?-p.y:p.y);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(foam(n,p),1.);
 float a=atan(p.y,p.x)+3.14159,k=clamp(p.z/H(),0.,1.);
 float streak=noise(vec3(cos(a)*9.,sin(a)*9.,p.z*.013-uT*5.))-.5;
 vec3 c=water(n,v,k*.9,streak*1.6);
 c=mix(c,FOAM,smoothstep(.15,.23,streak)*.6+smoothstep(.8,1.,k)*.35);
 return vec4(c,mix(1.,.84,k));}`,
};
