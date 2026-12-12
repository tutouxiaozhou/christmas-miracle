attribute vec3 cloud,heart,tint;
attribute vec2 info;
uniform float lit,palette,swirl,storm;
uniform float time,spread,love,start,ratio,turn;
uniform vec2 mouse,wind;
varying vec3 light;
varying float blur;
void main(){
 float k=info.x,s=info.y,t=time,a=t+s*500.,v=(position.y+3.)/5.6;
 vec3 p=position;
 float size=1.,alpha=1.;
 if(k<2.5){
 float f=smoothstep(.3+v*.26,.68+v*.19,start);
 float spin=(1.-f)*6.+turn*(1.-love);
 p=mix(cloud*1.6,p,f);
 p=mix(p,cloud+vec3(sin(a),cos(.7*a),0.)*.23,spread);
 p=mix(p,heart*(1.+.045*pow(max(0.,sin(t*5.)),4.)),love);
 spin+=swirl*(v*11.+t*2.);p.xz*=1.+swirl*(1.5*v+.37);
 p.xz=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*p.xz;
 p.y+=.035*sin(t*1.2);
 size=k<.5?1.+s*1.8:k<1.5?1.5+s*2.65:1.4+s*1.53;
 float on=smoothstep(.62+.21*v,.75+.21*v,start);
 alpha=(.16+.84*on)*(.75+.25*sin(a*2.))*smoothstep(.18,.43,start);
 alpha*=smoothstep(v*.8-.02,.19+v*.8,lit);
 if(k>1.5)alpha*=1.3+1.1*pow(max(0.,cos(v*36.-t*1.9)),4.);
 light=mix(tint*(k<.5?.74:k<1.5?.75:1.1)*(.44+.56*smoothstep(-.8,.6,p.z)),vec3(1.6,.08,.12)*(.22+s*s),love*.93);
 if(palette>.5){
 vec3 color=palette<1.5?vec3(1.3,.32,.66):palette<2.5?vec3(.25,.72,1.4):palette<3.5?vec3(.68,.3,1.34):palette<4.5?vec3(1.65,.12,.045):vec3(.87,.98,1.15);
 light=mix(light,color*max(max(light.x,light.y),light.z),palette==4.&&k>1.5?.1:.85);
 }
 }else if(k<4.5){
 float snow=step(3.5,k);
 p.y=mod(p.y-t*(.12+s*.38)*mix(-.5,1.,snow),15.)-7.5;
 p.x+=.45*sin(a*.66)+.32*sin(t*.42);
 p.x+=storm*sin(a+t*3.)*1.2;light=tint*(1.+storm);
 alpha=(.51+.34*sin(a*1.4))*smoothstep(.78,1.,start);
 size=mix(2.,1.+s*s*2.7,snow);
 }else{
 float u=clamp((start-.035-s*.19)*3.55,0.,1.);
 p=vec3(-6.+12.*u,1.7+1.35*sin(5.*u),0.)+position*(.02+s*.49);
 size=2.+6.*pow(1.-s,10.);
 light=tint;alpha=smoothstep(0.,.1,start)*(1.-smoothstep(.31,.56,start))*(1.-s);
 }
 vec4 mv=viewMatrix*vec4(p,1.);
 vec2 delta=mv.xy-mouse*(-mv.z)/14.;
 mv.xy+=(normalize(delta+vec2(.0001))*.26+wind*step(2.5,k))*exp(-dot(delta,delta)*2.6)*step(k,4.5);
 blur=smoothstep(3.,11.,abs(p.z))*step(3.5,k)*step(k,4.5);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(size*ratio*14./(-mv.z)*(2.6+blur*2.),1.,110.);
 light*=alpha*(1.-.71*blur);
}
