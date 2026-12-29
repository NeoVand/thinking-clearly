  // All 36 possible transitions keep the previous orientation through takeoff.
  int which=tick/100-1, first=which/6+1, face=which%6+1, frame=tick%100;
  F t=sat(frame/13.f);
  F turns[]={0,-1.5f,1.f,1.5f,-1.5f,2.f,1.5f};
  F twist[]={0,.49f,-.73f,.33f,-.46f,-.36f,.59f};
  const bool across=face==3 || face==4;
  F tail=frame-13;
  F b=tail>=0&&tail<5?sin(pi*tail/5)*expf(-.30f*tail):0;
  F rock=copysignf(.19f*b,turns[face]);
  F theta=-.10f+twist[face]*sinf(pi*t)+.32f*rock;
  F rot=pi*turns[face]*mix(t,ease(t),.15f)+rock;
  F ss=sinf(rot),cc=cosf(rot);
  M base=orientation(0,theta);
  if(across) m={base.x,base.y*cc+base.z*ss,base.z*cc-base.y*ss};
  else m=orientation(rot,theta);
  if(first!=5 && frame<10){
    F a=(1-ease(frame/10.f))*pi;
    // Compose the starting orientation in the moving local frame.
    if(first==3 || first==4){
      a *= first==3 ? -.5f : .5f;
      F c=cosf(a),s=sinf(a);
      m={m.x,m.y*c+m.z*s,m.z*c-m.y*s};
    }else{
      a*=first==1?.5f:(first==6?-.5f:(face==2?1.f:-1.f));
      F c=cosf(a),s=sinf(a);
      m={m.x*c+m.y*s,m.y*c-m.x*s,m.z};
    }
  }
  lift=4.10f*t*(1-t);
  F h=R+(1-R)*(fabsf(m.x.y)+fabsf(m.y.y)+fabsf(m.z.y));
  V tangent=across?base.z:base.x*(-1);
  center=V{0,max(h,1+lift),0}+tangent*(rock*.88f);
  energy=sinf(pi*t);
  if(frame>=18) {
    // Exact orientation matrices used by the static high-resolution prints.
    m=orientation(0,-.10f);
    const auto a=m.x,b=m.y,c=m.z;
    if(face==1)m={b,a*(-1),c};
    if(face==2)m={a*(-1),b*(-1),c};
    if(face==3)m={a,c*(-1),b};
    if(face==4)m={a,c,b*(-1)};
    if(face==6)m={b*(-1),a,c};
    center={0,1,0};
    lift=energy=0;
  }
