// 120 BPM · D minor, stereo FM glass, sub, sequencer, tuned impacts and tape stop.
module.exports=function score(){
 const rate=48000,N=34*rate,buf=new Float32Array(2*N),send=new Float32Array(2*N);
 const {sin,cos,exp,PI,tanh}=Math,tau=2*PI,hz=m=>440*2**((m-69)/12);
 let seed=830;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648);
 const env=x=>Math.min(1,Math.max(0,x));
 function voice(start,dur,amp,pan,fx,wave){
   let l=amp*Math.sqrt(.5-.5*pan),r=amp*Math.sqrt(.5+.5*pan);
   for(let i=0,k=Math.round(start*rate)*2;i<dur*rate&&k<N*2;i++,k+=2){
      const t=i/rate,v=wave(t,t/dur)*env((dur-t)*65);
      buf[k]+=v*l;buf[k+1]+=v*r;
      if(fx){send[k]+=fx*v*l;send[k+1]+=fx*v*r}
   }
 }
 function crystal(at,m,g=.18,pan=.05,length=1.7){
   const w=tau*hz(m);
   voice(at,length,g,pan,.86,(t,p)=>{
     let a=w*t;
     return (sin(a+1.74*exp(-19*t)*sin(a*2.001))+.31*sin(2.008*a)*exp(-6*t)+.21*sin(4.11*a)*exp(-21*t))*exp(-5*p)*env(t*325)
   })
 }
 function pad(at,notes,dur,amp){
   for(const m of notes)for(const side of [-1,1]){
      const w=tau*(hz(m)+side*.51);
      voice(at,dur,amp,.62*side,.58,(t,p)=>{
        const a=w*t+.14*sin(t*5);
        return env(t*3.9)*env((1-p)*2.8)*(.76-.21*cos(t*4*PI))*(sin(a)+.28*sin(2*a)+.12*sin(3*a))
      })
   }
 }
 function kick(at,g=1){
   voice(at,.48,g,0,0,t=>env(t*610)*(.85*exp(-10*t)*sin(2*PI*(46.25*t+2.39*(1-exp(-48*t))))+.14*rand()*exp(-320*t)))
 }
 function bass(at,m,d,g){
   let w=tau*hz(m);
   voice(at,d,g,0,.035,(t,p)=>tanh(1.17*sin(w*t)+.52*sin(w*2*t)+.24*sin(w*3*t)*exp(-8*t))*env(t*35)*env(7*(1-p))*exp(-.6*p))
 }
 function noise(at,d,g,pan=0,up=false,hat=false){
   let low=0,s=0,old=0;
   voice(at,d,g,pan,hat?.24:.46,(t,p)=>{
      let q=up?p:1-p,x=rand();
      low+=(x-low)*(.015+q*q*.43);s+=(low-s)*(.006+q*.039);
      const h=x-old;old=x;
      return hat?h*exp(-7*p):(low-s)*q*q*env(t*96)
   })
 }
 const harmony=[[50,57,60,65,76],[46,53,60,62,69],[48,55,62,64,72],[45,52,57,64,67]]
 function pluck(at,m,pan,g=.19,d=.43){
    let w=tau*hz(m)
    voice(at,d,g,pan,.57,(t,p)=>{
      let ph=w*t+sin(w*2.003*t)*exp(-15*t)*1.7
      return env(t*625)*exp(-p*4.3)*(sin(ph)+.33*sin(2.01*ph)+.145*sin(3.017*ph))
    })
 }
 function clap(at,g=1){
    noise(at,.16,.49*g,-.12);noise(at+.016,.21,.38*g,.18)
    voice(at,.15,.25*g,0,.29,t=>exp(-38*t)*sin(tau*t*(148+104*exp(-86*t))))
 }
 pad(0,harmony[0],4.2,.048);bass(0,26,3.83,.31);noise(.02,1.37,.55,-.35,true)
 for(const [i,m] of [81,74,76,77,69].entries())crystal([.01,.45,1.26,1.5,2.68][i],m,.192,i%2?.38:-.38,2.2)
 kick(1.49);noise(1.48,1.76,.39,.47);pluck(3.1,69,-.2)
 for(let n=0;n<13;n++){
    const at=4+2*n,idx=[1,2,0,3,1,0,2,0,3,1,2,1,0][n],ch=harmony[idx]
    const quiet=n===3||n===4,dry=n===7||n===8
    if(!dry)pad(at,ch,2.42,quiet?.056:.043)
    const root=ch[0]-24+(idx===0?0:12)
    for(let j=0;j<16;j++){
      const t=at+.125*j
      if(t>=29.5||t>17.75&&t<18||t>21.98&&t<22.5)continue
      if([0,3,6,8,11,14].includes(j))bass(t,root+(j===11?12:0),.265,quiet?.205:dry?.43:.32)
      if((dry?[0,5,8,10,14]:quiet?[0,8]:[0,4,8,12]).includes(j))kick(t,dry?.94:quiet?.56:.81)
      if(j===4||j===12)clap(t,quiet?.31:dry?1.04:.78)
      if(quiet||dry)continue
      if(j%2||j===2||j===10)noise(t,.082,.041+j%4*.014,.34*sin(j*6),false,true)
      if([0,2,3,6,9,10,12,14].includes(j)){
        const m=ch[[2,1,3,2,4,3,1,3][Math.floor(j/2)]]+(j%3===0?12:0)
        pluck(t,m,.46*cos(j*4),j%3===0?.173:.103)
      }
    }
 }
 for(let i=0;i<8;i++){
    const t=5.45+.4725*(i+.78)
    pluck(t,[74,76,77,81,84,81,79,76][i],.53*cos(i*3.14),.22,.245)
    noise(t,.068,.21,i%2?-.5:.5,false,true)
 }
 for(const t of [4,9.5,13.5,18,22.5,26.5,29.5,30.94]){
    noise(t-.52,.52,.51,-.58,true);noise(t,.76,.49,.59)
    voice(t,.71,.36,0,.38,t=>sin(tau*(38*t+3.8*(1-exp(-39*t))))*exp(-9*t))
 }
 for(const [i,m] of [69,72,77,76,81,84,86].entries())crystal([9.57,10.1,11.24,11.62,11.98,13.51,14.97][i],m,.206,(i%3-1)*.55,1.83)
 voice(10.89,1.53,.073,0,.71,(t,p)=>sin(tau*(182*t+112*t*t))*sin(PI*p)**3)
 for(let t of [14.95,16.35,18.21,20.8,22.68,24.32,24.48,27.1,27.68,28.26,28.84]){
   noise(t,.17,.39,-.27);pluck(t,74,.32,.21,.26);pluck(t+.044,81,-.27,.14)
 }
 for(let i=0;i<16;i++){
    const m=[50,62,55,60][i%4]
    voice(18+i*.25,.16,.12,i%2?.48:-.48,.28,t=>tanh(3*sin(hz(m)*tau*t))*exp(-29*t)*env(t*455))
 }
 pad(29.55,harmony[0],4.45,.052);bass(29.55,26,4.34,.34)
 kick(30.94);noise(30.95,1.72,.42,.34)
 for(const [i,m] of [62,69,74,76,81].entries())crystal([30.32,30.74,30.96,31.21,31.48][i],m,.231,i%2?.4:-.4,2.45)
 // Damped stereo delay lines with alternating feedback.
 for(const sec of [.1177,.1875,.3733,.4937]){
    const d=2*Math.round(sec*rate),ring=new Float32Array(d);let a=0,b=0;
    for(let k=0;k<N*2;k+=2){
       const i=k%d;a+=.4*(ring[i]-a);b+=.4*(ring[i+1]-b);
       ring[i]=send[k+1]+b*.49;ring[i+1]=send[k]+a*.49;
       buf[k]+=.187*a;buf[k+1]+=.187*b
    }
 }
 for(let k=0;k<N*2;k++){
   const t=k/(2*rate),gate=1;
   buf[k]=.875*tanh(1.55*buf[k])*gate*env((34-t)*1.13)*env(t*50)
 }
 return buf
}
