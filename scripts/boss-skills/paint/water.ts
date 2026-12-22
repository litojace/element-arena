import type { Sculpture } from "./sculptor";

/** Tidelotl's own line, and the lagoon's water. */
const INK: Sculpture["ink"] = [0.05, 0.29, 0.38, 0.8];

const WATER = /* glsl */ `
const vec3 ABYSS=vec3(.04,.30,.42),SEA=vec3(.12,.56,.68),SHALLOW=vec3(.42,.84,.89),FOAM=vec3(.95,1.,1.),PEARL=vec3(1.,.93,.95);
/** Water with a body: dark where it is thick, bright where light comes through. */
vec3 water(vec3 n,vec3 v,float thin,float streak){
 float rim=pow(1.-abs(dot(n,-v)),2.),l=clamp(dot(n,LIGHT)*.5+.5,0.,1.);
 float s=steps(clamp(l*.62+thin*.34+streak*.22-.06,0.,.999),4.);
 vec3 c=s<.5?mix(ABYSS,SEA,s*2.):mix(SEA,SHALLOW,s*2.-1.);
 c=mix(c,FOAM,smoothstep(.35,.8,rim)*.55);
 float spec=pow(max(dot(reflect(v,n),LIGHT),0.),26.);
 return mix(c,vec3(1.),smoothstep(.45,.6,spec)*.95);}
`;
const TURN = "6.28318";

/**
 * The crown of water a big body throws up as it bursts out: uT is its life,
 * the far half first (seed < 0), then the near half, so the body stands inside.
 */
export const crown: Sculpture = {
  name: "crown",
  width: 340,
  height: 330,
  ax: 170,
  ay: 205,
  ink: INK,
  inkWidth: 1.4,
  frames: [-1, 1].flatMap((half) =>
    [0.06, 0.16, 0.28, 0.42, 0.58, 0.76].map((t) => ({ t, seed: half })),
  ),
  form: `${WATER}
float lobe(float a){float n=15.,k=a/${TURN}*n,i=floor(k),f=fract(k)-.5;
 float big=h31(vec3(mod(i,n),3.,1.));
 return (.35+.65*big)*exp(-f*f*(16.-8.*big));}
float R(){return mix(44.,96.,1.-pow(1.-uT,2.2));}
float H(){return 178.*sin(min(1.,uT*1.55+.12)*3.14159*.62+.0)*(1.-smoothstep(.5,1.,uT)*.75);}
float map(vec3 p){
 float r=length(p.xy),a=atan(p.y,p.x)+3.14159;
 float h=H(),z=p.z,lb=lobe(a),top=h*(.34+.66*lb);
 float k=clamp(z/max(h,1.),0.,1.2);
 float wob=(noise(vec3(cos(a)*3.,sin(a)*3.,z*.016-uT*3.))-.5)*9.*k;
 float lean=R()+pow(k,1.7)*(38.+34.*uT)+wob;
 float body=mix(8.,3.6,k)+2.4*lb*k;
 float ripples=sin(a*46.+noise(vec3(a*6.,z*.03,2.))*5.)*1.1*k;
 float sheet=abs(r-lean)-body-ripples*.5;
 sheet=smax(sheet*.8,z-top,7.);
 // Late on it tears: holes grow from its thin parts.
 float hole=noise(vec3(cos(a)*7.,sin(a)*7.,z*.05))-.78+uT*.42*smoothstep(.0,.6,k);
 if(uT>.35)sheet=smax(sheet,hole*22.*smoothstep(.35,.8,uT),5.);
 gId=1.;float d=sheet;
 // Beads on its points, and drops thrown clear.
 float n=15.;for(int o=-1;o<=1;o++){float i=floor(a/${TURN}*n)+float(o),ii=mod(i,n),big=h31(vec3(ii,3.,1.)),aa=(i+.5)/n*${TURN}-3.14159;
  float zt=h*(.34+.66*(.35+.65*big)),kt=zt/max(h,1.),rr=R()+pow(kt,1.7)*(38.+34.*uT);
  vec3 c=vec3(cos(aa)*rr,sin(aa)*rr,zt);
  d=smin(d,length(p-c)-(4.5+5.*big)*(1.-uT*.35),7.);
  float fly=uT*(60.+70.*h31(vec3(ii,7.,2.)));
  vec3 e=c+vec3(cos(aa)*fly*.75,sin(aa)*fly*.75,(28.+46.*h31(vec3(ii,9.,2.)))*sin(uT*3.6));
  float dd=length((p-e)*vec3(1.,1.,.8))-(2.+4.4*h31(vec3(ii,5.,2.)))*(1.-uT*.4);
  if(dd<d){d=dd;}}
 // Churned foam round its foot.
 vec3 q=vec3(r-R()-6.*uT,0.,z-3.);
 float foam=length(q*vec3(1.,1.,1.25))-(9.+9.*noise(vec3(cos(a)*7.,sin(a)*7.,uT*5.))+4.*uT);
 if(foam<d){d=foam;gId=2.;}
 return max(max(d,-z),uSeed>0.?-p.y:p.y);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float a=atan(p.y,p.x)+3.14159,h=H(),k=clamp(p.z/max(h,1.),0.,1.);
 if(id>1.5){float l=steps(clamp(dot(n,LIGHT)*.5+.55,0.,.999),3.);return vec4(mix(SHALLOW*.92,FOAM,l),1.);}
 float streak=noise(vec3(cos(a)*16.,sin(a)*16.,p.z*.02-uT*4.))-.5;
 vec3 c=water(n,v,k,streak*1.6);
 float lip=smoothstep(.0,.12,k-(.34+.66*lobe(a))+.14);
 c=mix(c,FOAM,max(lip*.85,smoothstep(.16,.24,streak)*.5*k));
 return vec4(c,mix(.96,.8,k));}`,
};
