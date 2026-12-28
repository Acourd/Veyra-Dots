#version 330
uniform vec4 info;
out vec4 result;
float sat(float v){return clamp(v,0.,1.);}
float S(float a,float b,float v){float p=sat((v-a)/(b-a));return p*p*(3.-2.*p);}
float ga(float x){return exp(-x*x);}
float hash(vec2 p){vec3 u=fract(p.xyx*.1031);u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);}
vec3 blue=vec3(.036,.28,1.),gold=vec3(1.,.23,.047),ice=vec3(.5,.84,1.);
vec3 sky(vec3 d,float t){
 float a=d.x*.84+d.y*.5-.52*sin(t*.94),b=d.y+.52*d.x;
 vec3 c=blue*(.08+.41*ga((a+.3)*3.6))+gold*ga((a-.48)*4.);
 c+=vec3(1.,.86,.68)*(3.*ga((a-.35)*25.)+.68*ga((a-.38)*9.));
 c+=ice*(1.4*ga((b+.4)*13.)+1.8*ga((a+.6)*41.));
 return c;
}
const vec3 sz=vec3(.255,1.19,.295);
vec2 slab(vec3 ro,vec3 rd){
 vec3 a=(-sz-ro)/rd,b=(sz-ro)/rd,l=min(a,b),h=max(a,b);
 return vec2(max(max(l.x,l.y),l.z),min(min(h.x,h.y),h.z));
}
vec3 axis(vec3 p){
 vec3 a=abs(p)/sz;
 return sign(p)*step(max(a.yzx,a.zxy),a);
}
vec3 shade(vec3 ro,vec3 rd,vec3 h,float time,float ph){
 vec3 n=axis(h),k=sz-abs(h);
 float edge=min(min(k.x+abs(n.x),k.y+abs(n.y)),k.z+abs(n.z));
 vec3 bevel=normalize(sign(h)*max(.042-k,0.));
 float x=h.x+h.z*.83;
 float rib=sin(128.*x);
 vec3 nn=normalize(bevel+.116*rib*vec3(n.z,0.,-n.x));
 vec3 refl=reflect(rd,nn);
 float fres=pow(1.-abs(dot(nn,rd)),4.);
 vec3 color=sky(refl,time)*(.13+fres*.88);
 vec3 r=refract(rd,nn,.655);
 vec3 atten=vec3(.88,.87,.96),p=h;
 for(int i=0;i<4;i++){
   float d=slab(p,r).y;
   p+=r*d;
   vec3 an=axis(p);
   float u=p.y+.44*p.x+.16*sin(8.*p.z+time),q=u+.5*sin(time*1.52+ph);
   float v=sin((p.x+p.z)*140.+ph);
   vec3 tint=mix(blue,gold,S(-.44,.59,u+.68*sin(time+ph)));
   float a=ga(q*3.7),peak=ga((q+.31)*30.);
   vec3 body=tint*(.028+.76*a+.17*ga((u-.72)*6.))*(.62+.29*v);
   body+=peak*(1.2+v)*vec3(1.,.75,.46);
   body+=ice*ga((q+.6)*9.)*.4;
   body+=sky(reflect(r,an),time+.3)*(.04+.24*abs(an.y));
   color+=body*atten;atten*=vec3(.57,.51,.69);
   r=reflect(r,an);
 }
 color*=.52+.22*sin(2.*h.y+ph+time)+.08*rib;
 color+=sky(refl,time)*(.27+1.5*ga((edge-.015)*80.))*S(.07,.018,edge);
 color+=ga((edge-.039)*350.)*ice*.54+ga(edge*220.)*vec3(2.);
 return color;
}
vec3 scene(vec2 uv,float t){
 bool tall=info.x<info.y,end=t>20.;
 float s=end?t-29.5:t;
 float p=S(.12,1.62,s),e=end?0.:S(3.25,4.11,s);
 float az=mix(-1.29,.46,p)+.19*sin(s*1.7)+e*1.26;
 float el=mix(-.52,.19,p)+.08*sin(s*1.61)-e*.48;
 float spin=mix(.59,-.14,p)+e*.75+.07*sin(s*2.);
 float zoom=mix(1.05,tall?.259:.272,p)+1.09*e;
 vec2 center=mix(vec2(.05,.2),tall?vec2(0.,-.22):vec2(.412,.014),p)*(1.-e);
 vec2 pt=uv-center;
 vec2 v=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*pt;
 vec3 eye=vec3(cos(el)*sin(az),sin(el),cos(el)*cos(az))*5.9;
 vec3 right=vec3(cos(az),0.,-sin(az)),up=normalize(cross(eye,right));
 vec3 rd=normalize(-eye+(v.x*right+v.y*up)/zoom);
 vec3 col=vec3(.001,.003,.009)+blue*.118*ga(length(pt*vec2(1.5,2.)) *1.4);
 col+=gold*.24*ga(length((pt-vec2(.25,.12))*vec2(4.,2.8)));
 col+=blue*.36*ga(length((pt+vec2(.22,.24))*vec2(5.,6.)));
 float near=1e3;
 for(int i=0;i<2;i++){
   float ph=float(i)*2.-1.;
   vec3 ro=eye-vec3(ph*(.423+(1.-p)*.24),ph*(.039*sin(t*1.9)+(1.-p)*1.48),0.);
   vec2 d=slab(ro,rd);
   if(d.x<d.y&&d.x>0.&&d.x<near){near=d.x;col=shade(ro,rd,ro+rd*d.x,t,ph);}
 }
 if(near>90.){
   for(int i=0;i<4;i++){
     float m=float(i),z=m*.48+1.;
     vec2 q=(pt+vec2(.025*t,.034*t)*z)*24./z;
     vec2 id=floor(q);float a=hash(id);
     float dd=length(fract(q)-vec2(.1+.8*hash(id-4.),.1+.8*hash(id+6.)));
     col+=mix(ice,gold,hash(id+2.))*ga(dd*mix(47.,12.,m/3.))*S(.83,1.,a)*(.55+.45*sin(a*200.+t))*.69/z;
   }
   float w=pt.y-.16*sin(pt.x*4.+s*1.64);
   col+=ice*ga(88.*w)*ga(pt.x*2.)*ga((s-1.18)*3.)*.23;
 }
 return col;
}
void main(){
 vec3 rgb=vec3(0.);int q=int(info.w);
 for(int i=0;i<q;i++)for(int j=0;j<q;j++){
 vec2 uv=(gl_FragCoord.xy+(vec2(i,j)+.5)/info.w-.5-info.xy*.5)/min(info.x,info.y);
 rgb+=scene(uv*vec2(1.,-1.),info.z);}
 vec3 c=rgb/(info.w*info.w);
 c=pow((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),vec3(.4545));
 result=vec4(c+(hash(gl_FragCoord.xy)-.5)*.018,1.);
}
