'use strict'
module.exports=function direct(c,W,H,es,A,canvas){
 const {packs,modes,walls,icons,mosaic}=A,X=W/2,Y=H/2,V=H>W,{PI,sin,cos,abs,max,min,pow}=Math
 const pick=(a,b)=>es?a:b,cl=x=>min(1,max(0,x)),f=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t
 const s=(t,a,b)=>{let p=f(t,a,b);return p*p*(3-2*p)},go=(t,a,b)=>1-(1-f(t,a,b))**4
 const ease=(t,a,b)=>{let p=f(t,a,b);return p<.5?8*p**4:1-8*(1-p)**4}
 const ink='#141724',paper='#f5f1ea',white='#fcfcff',sky='#91dafa',orange='#ff915e',red='#ff353b',blue='#195bec'
 function layer(a,fn){if(a<=0)return;c.save();c.globalAlpha*=cl(a);fn();c.restore()}
 function place(x,y,k,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);fn();c.restore()}
 function fill(col){c.fillStyle=col;c.fillRect(0,0,W,H)}
 function box(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function grad(x,y,x2,y2,...colors){const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
 function glow(x,y,r,col,op){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');layer(op,()=>fill(g))}
 function text(txt,x,y,px,color=white,align='center',font='Bold',space=-.045,mw=W*.93){
   c.save();c.font=(font==='Display'?'800 ':'')+px+'px '+font;c.textAlign=align;c.fillStyle=color;c.letterSpacing=px*space+'px';c.fillText(txt,x,y,mw);c.restore()
 }
 function tag(txt,x,y,col,align='center',size=29){text(txt,x,y,size,col,align,'Mono',.085)}
 function title(str,x,y,size,col,t,at,align='center',maxw=W*.89,face='Bold'){
   let q=go(t,at,at+.75);layer(q*3,()=>{c.beginPath();c.rect(0,y-size,W,1.28*size);c.clip();text(str,x,y+(1-q)*size*1.24,size,col,align,face,-.052,maxw)})
 }
 function img(b,x,y,w){const h=w*b.height/b.width;c.drawImage(b,x-w/2,y-h/2,w,h)}
 function bg(b,k=1,shift=0){img(b,X+shift,Y,max(W,H*b.width/b.height)*k)}
 function rim(x,y,w,h,r,shadow=.28){c.save();c.shadowBlur=42;c.shadowColor='rgba(5,9,37,'+shadow+')';c.shadowOffsetY=21;box(x-w/2,y-h/2,w,h,r,'#0f1525');c.restore()}
 function widget(name,x,y,w,mode='Dark',phase='after',angle=0){
   let b=A.widgets[name+mode+phase];if(!b)throw Error(name+' '+phase)
   place(x,y,1,angle,()=>img(b,0,0,w))
 }
 function glyph(pk,n,x,y,size){img(icons[pk][(n+160)%16],x,y,size)}
 function dot(x,y,r,color){if(r<=0)return;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
 function dots(x,y,k,col){
   for(let i=0;i<9;i++)if(i!==1&&i!==4&&i!==6&&i!==8)dot(x+(i%3-1)*k,y+(Math.floor(i/3)-1)*k,k*.39,i===7?orange:col)
 }
 function mark(t,b,last){
   c.drawImage(b,0,0)
   let a=last?t-29.5:t,m=go(a,.96,1.68),off=last?0:s(a,3.26,3.75)
   let x=V?X:111,y=V?411:574,align=V?'center':'left'
   layer(1-off,()=>{
     layer(m,()=>{
       const xx=V?X-176:x+22
       dots(xx,y-205+38*(1-m),18,white)
       tag(last?'WINDOWS 11   /   RAINMETER':pick('CAPÍTULO   /   II','CHAPTER   /   II'),xx+55,y-194+38*(1-m),sky,'left',V?26:29)
     })
     title('Veyra-Dots',x,y,V?165:182,white,a,1.02,align,V?959:930)
     layer(go(a,1.49,2.04),()=>{
       const ty=y+110+(1-go(a,1.49,2.16))*50
       if(!last)text(pick('Tu escritorio, a tu manera.','Your desktop, your way.'),x,ty,V?58:62,'#ffdfc7',align,'Semi',-.026,933)
       else text('github.com/Acourd/Veyra-Dots',x,ty,V?45:47,'#ffe6cc',align,'Mono',-.032,935)
     })
   })
   if(last)layer(s(a,4.13,4.5),()=>fill('#03060e'))
 }
 const packNames=['Material You','macOS','One UI','One UI Dark','Nothing Mono','Nothing Chalk','Glass Frosted','Glass Light']
 function library(t){
   const p=go(t,3.7,5.37),track=s(t,5.13,5.85),fall=s(t,8.96,9.6)
   fill(paper)
   const high=V?Y+119:Y+122
   layer(1-track,()=>{
      c.beginPath();c.rect(0,V?605:263,W,V?996:793);c.clip()
      const z=mix(5.2,1,p)+track*.8
      place(X,high,z,(1-p)*-.24,()=>img(mosaic,0,0,V?1035:1080))
   })
   layer(1-fall,()=>{
     const yy=V?431:167
     title(pick('672 iconos.','672 icons.'),X,yy,V?161:151,ink,t,4.13)
     layer(s(t,4.63,5.1),()=>tag(pick('84 APPS   /   8 PAQUETES','84 APPS   /   8 PACKS'),X,yy+(V?96:70),'#5f5051','center',V?35:28))
   })
   if(track<=0)return
   const time=cl((t-5.45)/3.78)*7.99,idx=Math.floor(time),u=time-idx
   const cy=V?Y+65:Y+41
   layer(track,()=>{
     const order=[1,4,5,6,9,7,8,12,13,10,11]
     for(let i=-5;i<=5;i++){
        const nx=i*(V?205:271)
        const w=(i===0?(V?398:365):(V?158:212))*(.57+.43*track)
        const x=X+nx+Math.sign(i)*(V?94:83),y=cy+Math.pow(abs(i),1.4)*20+sin(i*2+t*3)*10
        const q=idx===7?0:s(u,.55+abs(i)*.018,.99),a=q*PI
        const pk=packs[min(7,idx+(q>=.5?1:0))]
        place(x,y+370*(1-track),1,.045*i,()=>{
          c.scale(max(.014,abs(cos(a))),1+.07*sin(a))
          glyph(pk,order[i+5],0,0,w)
        })
     }
     let label=packNames[min(7,idx+(u>.77?1:0))]
     const y=V?Y+492:914
     text(label,X,y,V?79:61,ink,'center','Bold',-.033)
     for(let j=0;j<8;j++)box(X+(j-4)*52,y+61,42,7,3,j<=idx?'#eb693c':'#cec8c0')
   })
 }
 const scanWidgets=['glass-battery','glass-weather','glass-ram']
 function evolution(t){
   bg(walls.Dark,1.15+(t-10)*.026);layer(.52,()=>fill('#041321'))
   const yy=V?Y+62:Y+54,scan=s(t,10.85,12.44),cut=mix(-180,W+180,scan)
   glow(cut,yy,794,'#3cbedf',.3);glow(X,yy,841,'#165983',.41)
   const y=V?378:215
   tag('GLASSZEN   /   LIQUID PRISM',X,y-(V?164:132),sky)
   title(pick('Glass se renueva.','Glass, redesigned.'),X,y,V?111:128,white,t,9.46)
   for(const [i,name] of scanWidgets.entries()){
     const enter=go(t,9.41+i*.085,10.41+i*.085)
     const x=V?X:X+(i-1)*590
     const y=yy+(V?(i-1)*356:0)+128*(1-enter)
     const w=V?(i===1?298:559):(i===1?378:520)
     const prog=V?s(t,10.79+i*.35,11.68+i*.35):scan
     const p=V?mix(-50,W+50,prog):cut
     layer(enter,()=>{
        for(const next of [false,true]){
           const width=next?w:(i===1?(V?570:505):w)
           c.save();c.beginPath();c.rect(next?0:p,0,next?max(0,p):max(0,W-p),H);c.clip()
           const k=1+.047*sin(PI*cl((p-x+width*.5)/width))
           widget(name,x,y,width*k,'Dark',next?'after':'before');c.restore()
        }
        if(V&&prog>0&&prog<1)laser(p,y,366)
     })
   }
   if(!V&&scan>0&&scan<1)laser(cut,yy,674)
   const q=s(t,11.31,11.77),tagY=V?1684:985
   layer(1-cl(q*2),()=>tag(pick('ANTES   /   V1','BEFORE   /   V1'),X,tagY-42*q,'#d3e2ea','center',34))
   layer(cl(q*2-1),()=>tag(pick('AHORA   /   V2','NOW   /   V2'),X,tagY+42*(1-q),sky,'center',34))
 }
 function laser(x,y,h){
   const g=grad(x-85,y,x+85,y,'#49cbff00','#59dfff55','#80dfff00')
   box(x-85,y-h/2,170,h,5,g)
   box(x-3,y-h/2,6,h,3,grad(x,y-h/2,x,y+h/2,'#ffffff00','#fff','#fff','#ffffff00'))
   glow(x,y,134,'#8be7ff',.65)
 }
 const modeNames=['Smoked Glass','Liquid Crystal','Frosted Ice']
 function dock(pk,x,y,w,n=9){
   const slot=w/(n+.55),h=slot*1.28
   box(x-w/2-1.5,y-h/2-1.5,w+3,h+3,.41*h,'#d5e1ff7a')
   box(x-w/2,y-h/2,w,h,.41*h,pk==='oneui'?'#ffffffec':'#151820e6')
   for(let i=0;i<n;i++)glyph(pk,[6,0,11,7,1,8,9,12,2][i],x+(i-(n-1)/2)*slot,y,slot*.83)
 }
 function glass(t){
   for(let j=0;j<3;j++){
     const q=j===0?1:s(t,13.55+j*1.4,14.1+j*1.4)
     if(q<=0)continue
     const mode=modes[j]
     c.save()
     if(q<1){c.beginPath();c.arc(X+(j-1)*(V?302:440),V?1578:944,q*Math.hypot(W,H),0,2*PI);c.clip()}
     bg(walls[mode],1.08+.035*sin(t))
     glow(X,Y,984,j===0?'#72abf4':j===1?'#219cf4':'#98d4ff',j===2?.93:.56)
     const y=V?Y:Y+25,w=V?358:406,enter=go(t,13.42,14.44)
     place(X,y+64*(1-enter),.72+.28*enter,0,()=>{
       const volume=37+18*sin(t*PI*2)+8*sin(t*PI*4)
       if(!V){
         widget('glass-mic',-659,0,204,mode)
         widget('glass-weather',-303,0,w,mode)
         widget('glass-battery',224,-124,444,mode)
         widget('glass-ram',224,119,444,mode)
         A.live(c,'glass-audio'+mode+'after',677,0,380,volume)
       }else{
         widget('glass-weather',-196,-182,375,mode)
         widget('glass-battery',228,-307,410,mode)
         widget('glass-ram',228,-68,410,mode)
         A.live(c,'glass-audio'+mode+'after',-129,270,557,volume)
         widget('glass-mic',316,270,145,mode)
       }
     })
     tag(pick('TRES ACABADOS','THREE FINISHES'),X,V?257:91,white,'center',29)
     text(modeNames[j],X,V?427:232,V?127:128,white)
     c.restore()
   }
   const p=s(t,14.4,14.95)+s(t,15.81,16.35),gap=V?303:438,y=V?1578:943
   box(X-gap*1.5,y-57,3*gap,114,57,'#121519df')
   box(X+(p-1.5)*gap+7,y-50,gap-14,100,50,'#f1f5ff')
   const labels=es?['Ahumado','Cristal','Hielo']:['Smoked','Crystal','Ice']
   for(let i=0;i<3;i++)text(labels[i],X+gap*(i-1),y+14,V?37:42,Math.abs(p-i)<.51?ink:white,'center','Semi',-.02)
   for(let i=1;i<3;i++){
     const k=f(t,13.55+i*1.4,14.05+i*1.4)
     if(k>0&&k<1)layer(1-k,()=>{c.lineWidth=4;c.strokeStyle=white;c.beginPath();c.arc(X+(i-1)*gap,y,67+k*126,0,PI*2);c.stroke()})
   }
 }
 function dotLabel(label,x,y,w){
   const alphabet={N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],T:[31,4,4,4,4,4,4],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],G:[14,17,16,23,17,17,14]}
   const d=w/(label.length*6-2)
   for(let i=0;i<label.length;i++)for(let j=0;j<7;j++)for(let k=0;k<5;k++)
     if(alphabet[label[i]][j]&(16>>k))dot(x-w/2+(i*6+k)*d,y+(j-3)*d,d*.408,white)
 }
 function nothing(t){
   fill('#080809')
   const enter=go(t,17.97,18.94),flip=s(t,20.56,21.13),end=s(t,22.03,22.54)
   const cx=V?X:X+433,cy=V?Y+83:Y-23
   layer(.29,()=>bg(walls.nothing,1.14+.08*cos(t)))
   const k=1.3+.07*sin((t-18)*4*PI)
   glow(cx,cy,620*k,'#a00910',.51)
   place(cx,cy,enter,.14*sin(t*2),()=>{
     for(let i=0;i<12;i++){
       const freq=54+i*7,R=318+i*23+22*sin((t-18)*4-i*.48)
       for(let j=0;j<freq;j++){
         const a=2*PI*j/freq+t*(i%2?.072:-.073)
         const m=sin(a*5+i*.45+t*2)
         dot(R*cos(a),R*sin(a),1.6+(1+m)*2,(i===0||m>.7)?'#ff293b':'#843030')
       }
     }
   })
   const left=V?X:473,ty=V?340:409
   layer(enter,()=>{
      dotLabel('NOTHING',left,ty-58,V?856:743)
      tag('N O T H I N G   /   O S',left,ty+123,red,'center',V?32:28)
      text(pick('OLED mate','Matte OLED'),left,ty+225,V?76:72,white)
   })
   const g=go(t,18.24,19.38)
   layer(g,()=>place(cx,cy,g*(1+.025*sin(t*PI*4)),-.18*(1-g),()=>{
     widget('nothing-weather',0,-149*flip,441-106*flip)
     layer(flip,()=>A.live(c,'nothing-ramDarkafter',0,165+145*(1-flip),472,42+17*go(t,20.88,21.83)))
   }))
   layer(s(t,18.76,19.38),()=>dock('nothing',V?X:473,V?1645:830,V?827:677,7))
   if(end>0)dot(cx,cy,Math.hypot(W,H)*end,red)
 }
 function oneui(t){
   bg(walls.oneui,1.11+.046*sin(t))
   layer(.8,()=>fill('#eef6ff'))
   const a=go(t,22.49,23.43),x=V?X:603,y=V?Y+72:Y-43
   for(const [i,col] of ['#b1ceff','#7da9fa','#3374e8'].entries()){
      let u=go(t,22.5+i*.08,23.48+i*.08)
      const w=(V?1004:1026)-i*135
      place(x,y,u,(t-22.5)*.089+(.09+.14*i)+1.1*(1-u),()=>{
        box(-w/2,-w/2,w,w,w*.31,col)
      })
   }
   const r=V?X:1491,l=V?353:455
   title('One UI',r,l,V?188:158,ink,t,22.66,'center',V?920:728)
   layer(a,()=>tag(pick('DISEÑO EN BLOQUES','SPLIT LAYOUT'),r,l+98,blue,'center',35))
   const split=s(t,23.86,24.73)
   place(x,y,.6+.4*a,.16*(1-a),()=>{
      layer(a,()=>{const w=mix(717,663,split);widget('oneui-clock',0,-119*split,w)})
      for(let i=0;i<2;i++){
         const h=go(t,24.1+i*.14,24.98+i*.14)
         layer(h,()=>i?A.live(c,'oneui-ramDarkafter',169,156+130*(1-h),326,14+45*go(t,24.46,25.49)):widget('oneui-battery',-169,156+130*(1-h),326))
      }
   })
   layer(s(t,23.3,24),()=>dock('oneui',r,V?1645:742,V?884:661,7))
 }
 function desktop(pk,x,y,w,t){
   const h=w*9/16
   place(x,y,w/1600,0,()=>{
     rim(0,0,1600,900,44,.36)
     box(-804,-454,1608,908,47,'#ffffffcf')
     box(-800,-450,1600,900,44,ink);c.clip()
     img(walls[pk==='glass'?'Crystal':pk],0,0,1600)
     if(pk==='m3'||pk==='macos')return
     if(pk==='glass'){
       widget('glass-weather',-540,-135,315,'Crystal')
       widget('glass-battery',-157,-241,363,'Crystal');widget('glass-ram',-157,-36,363,'Crystal')
       widget('glass-audio',533,-222,375,'Crystal');widget('glass-mic',644,83,163,'Crystal')
     }else if(pk==='nothing'){
       widget('nothing-weather',-512,-165,374);widget('nothing-ram',510,-245,415)
     }else{
       widget('oneui-clock',-467,-225,483);widget('oneui-ram',488,-259,375);widget('oneui-battery',488,-58,375)
     }
     dock(pk,0,345,801)
   })
 }
 function series(t){
    fill('#111522');glow(X,Y,986,'#495d98',.56)
    const p=go(t,26.38,27.4),y=V?Y+9:Y+18
    const active=[26.87,27.45,28.03,28.61].reduce((v,k)=>v+s(t,k,k+.46),0)
    const width=V?838:1128
    for(const j of [0,1,4,3,2].sort((a,b)=>abs(b-active)-abs(a-active))){
      const d=j-active,dist=Math.abs(d),z=1-.32*min(1,dist)
      if(dist>2.3)continue
      layer(p*(1-s(dist,V?.58:1.18,V?1.3:2.29)),()=>{
        place(X+(V?0:d*width*.9),y+(V?d*399:0)+270*(1-p),z,(V?-.043:.042)*d,()=>desktop(['m3','macos','oneui','nothing','glass'][j],0,0,width,t))
      })
    }
    const k=V?314:147
    title(pick('Cinco estilos.','Five styles.'),X,k,V?134:118,white,t,26.35)
    layer(s(t,26.5,27.03),()=>tag('220 WIDGETS    /    672 '+pick('ICONOS','ICONS'),X,V?1678:1010,sky,'center',V?40:35))
 }
 const cuts=[[4,library],[9.5,evolution],[13.5,glass],[18,nothing],[22.5,oneui],[26.5,series]]
 function scene(t,b){
   if(t<4)mark(t,b,false)
   else if(t>=29.5)mark(t,b,true)
   else {
     const [time,draw]=cuts.filter(a=>a[0]<=t).pop()
     draw(t)
   }
   for(const [k,d,col] of [[4,.312,paper],[9.5,.35,'#061626'],[13.5,.203,'#252f3d'],[18,.303,'#0b0b0d'],[22.5,.25,red],[26.5,.28,'#111522'],[29.5,.31,'#080d1b']]){
     const dt=t-k
     if(abs(dt)>d)continue
     const q=s(dt,-d,d)
     if(k===13.5){layer(1-s(abs(dt),0,d),()=>fill(col));continue}
     if(k===18||k===22.5){
       const R=Math.hypot(W,H)*.505
       if(dt<0)dot(X,Y,R*q*2,col)
       else {c.beginPath();c.rect(0,0,W,H);c.moveTo(X+R*(2*q-1),Y);c.arc(X,Y,R*(2*q-1),0,2*PI);c.fillStyle=col;c.fill('evenodd')}
     }else{
       const x=(W+.34*H)*(1-2*q)
       c.save();c.translate(X+x,Y);c.rotate(-.23)
       const rw=W+H*.29
       box(-rw/2,-H,rw,H*2,0,col)
       box(-rw/2,-H,13,H*2,0,k===9.5?sky:orange)
       c.restore()
     }
   }
 }
 return scene
}
