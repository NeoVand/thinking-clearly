/* An original relief-print animation. Build and export with make.sh.
   The rolling die is a three-dimensional rounded cube, sampled by perspective
   rays. The markings are evaluated on the local face at every intersection.
   Opposing numbers (1,6), (5,2), (3,4) are fixed on the same rigid object. */
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <vector>
#include <thread>
#include <atomic>
#include <png.h>
using namespace std;
using F=float;
constexpr F pi=3.14159265359f, R=.195f;
inline F sat(F a){return max(0.f,min(1.f,a));}
inline F sq(F a){return a*a;}
inline F fract(F k){return k-floorf(k);}
inline F mix(F a,F b,F t){return a+(b-a)*t;}
inline F ease(F x){x=sat(x);return sq(x)*(3-2*x);}
inline F seedAt(int i,int j){
 unsigned k=0x9e3779b9u*(unsigned)i+0x811c9dc5u*(unsigned)j+0x638c439eu;
 k ^= k>>16; k*=0x7feb352du;k ^= k>>15;k*=0x846ca68bu;k^=k>>16;
 return F(k>>8)*(1.f/16777216.f);
}
inline F ns(F x,F y){
 int i=floorf(x),j=floorf(y);x-=i;y-=j;
 return mix(mix(seedAt(i,j),seedAt(i+1,j),x),mix(seedAt(i,j+1),seedAt(i+1,j+1),x),y);
}
struct V{
 F x,y,z;
 V operator+(const V &v)const{return{x+v.x,y+v.y,z+v.z};}
 V operator-(const V &v)const{return{x-v.x,y-v.y,z-v.z};}
 V operator*(F k)const{return{x*k,y*k,z*k};}
 V inv()const{return{1/x,1/y,1/z};}
 F len2()const{return x*x+y*y+z*z;}
 V unit()const{return *this*(1.f/sqrtf(max(.0000001f,len2())));}
 V fillet()const{return{x-clamp(x,-1+R,1-R),y-clamp(y,-1+R,1-R),z-clamp(z,-1+R,1-R)};}
 F dot(const V&v)const{return x*v.x+y*v.y+z*v.z;}
 V cross(const V&v)const{return{y*v.z-z*v.y,z*v.x-x*v.z,x*v.y-y*v.x};}
};
struct M{
 V x,y,z;
 V operator*(const V &v)const{return x*v.x+y*v.y+z*v.z;}
 V local(const V &v)const{return{x.dot(v),y.dot(v),z.dot(v)};}
};
M orientation(F z,F yaw){
 F c=cosf(z),s=sinf(z),a=cosf(yaw),b=sinf(yaw);
 return{{c*a,s,-c*b},{-s*a,c,s*b},{b,0,a}};
}
const V paper{255,234,201}, ink{24,19,14}, red{245,61,17};
const V target{0,1.156,0}, look=V{.598f,.835f,1}.unit(), eye=target+look*11.75f;
const V horiz=V{0,1,0}.cross(look).unit(), up=look.cross(horiz);
struct State{
 M m; V center,origin,light; F lift,energy;
 State(int tick) {
  const int face=tick<0?-tick:5;
  F frame=(tick>=122 ? 0 : max(tick,0))*.5f;
  // Times in 25 Hz frames. The y path of every hop follows the same gravity.
  int take[]={5,26,45}, duration[]={13,11,10};
  int i=frame>=45?2:frame>=26?1:0;
  F t=sat((frame-take[i])/F(duration[i]));
  F tail=frame-(take[i]+duration[i]);
  F b=tail>=0&&tail<6?sin(pi*tail/6)*expf(-.34f*tail):0;
  F rock=b*(i==0?.18f:-.15f);
  F a[]={0.f,pi,pi*.5f,0.f},yaw[]={-.10f,1.32f,.17f,-.10f};
  F x[]={0.f,-.425f,-.16f,0.f},z[]={0,.07f,-.055f,0};
  F ang=mix(a[i],a[i+1],t)+rock;
  F theta=mix(yaw[i],yaw[i+1],t)+rock*.4f;
  m=orientation(ang,theta);
  if(tick<0){
    const auto a=m.x,b=m.y,c=m.z;
    if(face==1)m={b,a*(-1),c};
    if(face==2)m={a*(-1),b*(-1),c};
    if(face==3)m={a,c*(-1),b};
    if(face==4)m={a,c,b*(-1)};
    if(face==6)m={b*(-1),a,c};
  }
  lift=duration[i]*duration[i]*.0248f*t*(1-t);
  // After contact rock about the lower tangent edge so the die never sinks.
  F h=R+(1-R)*(fabsf(sinf(ang))+fabsf(cosf(ang)));
  center={mix(x[i],x[i+1],t)-rock*.88f*cosf(theta),max(h,1+lift),mix(z[i],z[i+1],t)+rock*.88f*sinf(theta)};
  energy=sin(pi*t);
  light=m.local(V{-.406f,1.f,-.093f}.unit());
  origin=m.local(eye-center);
 }
};
inline bool hit(V o,V d,V &p,V &n){
 F a=0,b=100;
 auto slab=[&](F x,F y){
   if(fabsf(y)<1.e-7f)return fabsf(x)<1;
   F v=(-1-x)/y,w=(1-x)/y;
   a=max(a,min(v,w));b=min(b,max(v,w));return b>a;
 };
 if(!slab(o.x,d.x)||!slab(o.y,d.y)||!slab(o.z,d.z))return false;
 // Clip the ray to the tight box. Newton steps from the front intersect
 // the cylindrical edge or spherical corner, with the local radial normal.
 for(int i=0;i<7;i++){
  p=o+d*a;
  V q=p.fillet(); F e=q.len2()-R*R;
  if(e<.000015f){n=q.unit();return true;}
  F m=q.dot(d);if(m>=0)return false;
  a-=e/(2*m);if(a>b)return false;
 }
 return false;
}
inline bool pip(int k,F u,F v,F rough) {
 F r=.135f;
 if(k==1)r=.225f;
 if(k==2)r=.153f;
 if(k==3)r=.142f;
 r+=rough;
 if(k%2 && u*u+v*v<r*r)return true;
 if(k==1)return false;
 if(k<4 && u*v<0)return false;
 if(k==6 && sq(fabsf(u)-.51f)+v*v<r*r)return true;
 return sq(fabsf(u)-.51f)+sq(fabsf(v)-.51f)<r*r;
}
inline V print(const State&s,V d,V p,V n,F grain){
 F ax=fabsf(n.x),ay=fabsf(n.y),az=fabsf(n.z);
 F u,v,edge;int k;
 if(ax>=ay&&ax>=az){k=n.x>0?1:6;u=-p.z;v=p.y;edge=ax;}
 else if(ay>=az){k=n.y>0?5:2;u=p.x;v=-p.z;edge=ay;}
 else{k=n.z>0?3:4;u=p.x;v=p.y;edge=az;}
 F rough=(ns(u*44,v*44)-.5f)*.013f+grain*.008f;
 F facing=-n.dot(d),ny=(s.m*n).y;
 if(facing < .055f || (edge<.99f && (facing<.29f+grain*.07f || ny<-.42f+rough*9)))return ink;
 if(pip(k,u,v,rough))return ink;
 if(pip(k,u,v,rough+.042f))return paper;
 V w=s.m*n;
 // Ink pressure picks out the rolled edges of the carving.
 F dark=sat((w.x-w.y*.72f)*.91f+.12f);
 if(edge<.796f+rough*1.9f && (dark>.48f || ny<.25f))return ink;
 if(edge<.747f+rough*2.4f)return ink;
 F side=(u+1)*.5f,vv=(v+1)*.5f;
 F shade=sat((dark-.45f)*2.5f);
 // A hand-cut wedge on the shaded face. Each gouge is irregular and tapered.
 F across=(u-.14f*v+.028f*sq(v)+.013f*sinf(u*6+v*2)+rough*.46f)*19;
 int number=floorf(across);
 F vein=fabsf(fract(across)-.5f);
 F wiggle=(ns(2*number,v*13)-.5f)*.15f+(ns(number,v*53)-.5f)*.15f;
 F reach=seedAt(number,k*33);
 F inkDepth=shade*(.33f+.46f*(1-side)+.24f*reach)+.026f;
 F pressure=sat(1-(1-vv)/(inkDepth+.0001f));
 F score=pressure*(.51f-.21f*side)+wiggle+grain*.19f;
 if(dark>.55f && u<-.38f)score+=(1-side)*.14f;
 // Break up long strokes into islands with the grain of the block.
 bool gouge=vein<score && (pressure>.08f||dark>.72f)
   && (ns(number*4+1,v*22)>.21f-.17f*pressure);
 if(ny>.4f && dark<.21f)gouge=vein<.06f+wiggle*.25f&&vv>.91f+reach*.07f;
 if(gouge && vv<.948f)return ink;
 // Short parallel nicks along the lower face, tapering to the right.
 F gouges=(v-.16f*u+.035f*u*u+rough*.4f)*25;
 F delta=fabsf(fract(gouges)-.5f),rh=seedAt(floor(gouges),k*12);
 if(ny<.5f&&vv<.22f && u<-.05f-rh*.72f && delta<.19f+rough*14-vv*.7f)return ink;
 if((1-abs(u))<.08f+rough && (1-abs(u))>.048f+rough && ns(v*9,k)>.4f && edge<.91f)return ink;
 return paper-V{6,13,17}*dark;
}
inline bool swish(F x,F y,F cx,F cy,F rx,F ry,F tilt,F w){
 F vy=y-cy;
 if(fabsf(vy)>ry)return false;
 F q=vy/ry,dx=x-cx-vy*tilt;
 return fabsf(dx-rx*(1-q*q))<w*(1-q*q)*(.9f-.5f*q);
}
inline V color(const State&s,F x,F y,F grain){
 V dir=horiz*x+up*y-look*11.75f;
 V p,n,d=s.m.local(dir);
 if(hit(s.origin,d,p,n))return print(s,d.unit(),p,n,grain);
 V floor=eye+dir*(-eye.y/dir.y);
 if(y<-.21f){
   // Perspective cast relief on the same plane as the die. Coarse striations
   // along the outer edge give it the shape of a carved brush stroke.
   F fx=floor.x, fz=floor.z;
   F row=(fz+.06f*fx+.028f*sinf(fx*2+.4f*fz)+grain*.008f)*24;
   F blade=seedAt(floorf(row),144);
   F shift=(blade-.5f)*.52f+grain*.061f;
   V q=floor-s.center;
   V oo=s.m.local(q-V{shift,0,grain*.016f});
   if(hit(oo,s.light,p,n)){
     F scrub=fract(row)+.25f*(ns(fx*6,fz*22)-.5f)+grain*.32f;
     if(scrub>.72f+blade*.16f && (q.x>1.07f+blade*.31f||q.z<-.73f||s.lift>.55f))return red;
     return ink;
   }
 }
 // Carved speed commas follow the path on the two sides, clear of the pips.
 F a=.38f+.62f*s.energy,off=.16f*s.energy;
 if(swish(x,y,-1.57f-off,0.f+off,-.20f,.66f,-.32f,.043f*a) ||
    swish(x,y,-1.82f-off,0.f+off,-.062f,.364f,-.31f,.019f*a) ||
    swish(x,y,1.55f+off,.44f+off,.20f,.76f,-.32f,.045f*a)||
    swish(x,y,1.79f+off,.44f+off,.09f,.48f,-.31f,.019f*a))return paper;
 return red;
}
inline unsigned char byteOf(F x){return (unsigned char)clamp(int(x+.5f),0,255);}
void render(int frame,int w,int h,int samples,const char *name){
 State s(frame);vector<unsigned char> pic((size_t)w*h*3);
 const F scale=1/(h*.196f);
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){
   F x=(i-w*.5f)*scale,y=(h*.5f-j)*scale;
   F u=x*139,v=y*139;
   F a=ns(u*.65f,v*.65f)-.5f,b=ns(u*.29f,v*.29f)-.5f;
   F c=ns(u*1.41f,v*1.41f)-.5f;
   F grain=a*.88f+b*.48f+c*.53f;
   F pulp=ns(u*.10f,v*.10f)-.5f;
   V rgb{};
   for(int jj=0;jj<samples;jj++)for(int ii=0;ii<samples;ii++){
    F sx=x+(ii+.5f)*scale/samples,sy=y-(jj+.5f)*scale/samples;
    rgb=rgb+color(s,sx+grain*.006f,sy+grain*.006f,grain);
   }
   rgb=rgb*(1.f/(samples*samples));

   F fiber=seedAt(i,j)-.5f;
   F intensity=(34*grain+16*fiber+11*pulp)*(rgb.x<90?.42f:1.f);
   if(grain+fiber*.23f>.509f)intensity+=14+38*sat((grain-.42f)*7);
   if(grain+fiber*.28f<-.524f)intensity-=13+35*sat((-grain-.43f)*8);
   rgb=rgb+V{1,1,.98f}*intensity;
   auto z=3*(j*w+i);pic[z]=byteOf(rgb.x);pic[z+1]=byteOf(rgb.y);pic[z+2]=byteOf(rgb.z);
 }
 png_image im{};im.version=PNG_IMAGE_VERSION;im.width=w;im.height=h;im.format=PNG_FORMAT_RGB;
 if(!png_image_write_to_file(&im,name,0,pic.data(),0,nullptr)){fprintf(stderr,"%s\n",im.message);abort();}
}
int main(int argc,char**argv){
 if(argc>1){render(atoi(argv[1]),atoi(argv[2]),atoi(argv[3]),atoi(argv[4]),argv[5]);return 0;}
 atomic<int> next=0;
 auto worker=[&](){int f;while((f=next.fetch_add(1))<128){
   char name[80];snprintf(name,sizeof(name),"frames/%03d.png",f);render(f,640,640,2,name);
 }};
 vector<thread> pool;
 for(int i=0;i<5;i++)pool.emplace_back(worker);
 for(auto &worker:pool)worker.join();
}
