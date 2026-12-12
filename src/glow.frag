varying vec3 light;
varying float blur;
void main(){
 vec2 p=gl_PointCoord-.5;
 float d=length(p);
 float a=mix(exp(-d*d*58.)+.16*exp(-d*d*11.),exp(-d*d*18.),blur);
 gl_FragColor=vec4(light*a,1.);
}
