'use strict';
const fs=require('node:fs'), path=require('node:path');
const {once}=require('node:events'),{spawn}=require('node:child_process');
const {init,createCanvas,loadImage,work}=require('./assets.cjs')
const [lang='es',ratio='16x9',mode='export',...tests]=process.argv.slice(2);
const portrait=ratio==='9x16', [W,H]=portrait?[1080,1920]:[1920,1080];
const id='Chapter-II-'+lang.toUpperCase()+'-'+ratio;
async function render(){
 if(!['es','en'].includes(lang)||!['16x9','9x16'].includes(ratio))throw Error('Expected es|en and 16x9|9x16')
 const canvas=createCanvas(W,H), ctx=canvas.getContext('2d')
 const paint=require('./film.cjs')(ctx,W,H,lang==='es',await init(lang==='es'),createCanvas)
 async function frame(n){
    const bg=(n<246||n>=1770)?await loadImage(path.join(work,'chapter-'+ratio,n+'.jpg')):null;
    ctx.save();paint(n/60,bg);ctx.restore();
 }
 if(mode==='check'){
    const moments=tests.length?tests.map(Number):[1.95,3.12,4.88,5.94,7.16,9.1,10.54,11.52,12.65,14.61,15.76,17.25,19.48,21.6,23.68,25.7,27.14,28.2,29.22,32.7];
    const cols=portrait?5:4,cw=portrait?161:331,ch=Math.round(cw*H/W),sheet=createCanvas(cols*cw,Math.ceil(moments.length/cols)*ch),g=sheet.getContext('2d');
    for(const [i,s] of moments.entries()){await frame(Math.round(s*60));g.drawImage(canvas,i%cols*cw,Math.floor(i/cols)*ch,cw-2,ch-2)}
    fs.writeFileSync(id+'.jpg',sheet.toBuffer('image/jpeg',93));return;
 }
 const file=path.join(work,id+'.mp4'),raw=path.join(work,id+'.f32');
 fs.writeFileSync(raw,Buffer.from(require('./score.cjs')().buffer));
 const ff=spawn(process.env.FFMPEG||'ffmpeg',[
   '-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','60','-i','pipe:0',
   '-f','f32le','-ar','48000','-ac','2','-i',raw,'-c:v','libx264','-threads','4','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',
   '-vf','scale=out_color_matrix=bt709','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
   '-c:a','aac','-b:a','224k','-movflags','+faststart',file
 ],{stdio:['pipe','ignore','inherit'],windowsHide:true});
 await once(ff,'spawn');const done=once(ff,'close');
 let error;ff.stdin.on('error',e=>{error=e});
 try{for(let n=0;n<2040;n++){
    if(error)throw error;
    await frame(n);
    if(!ff.stdin.write(canvas.data()))await once(ff.stdin,'drain');
    if(n%360===0)console.log(id,n);
 }}finally{ff.stdin.end()}
 const [code]=await done;if(code||error)throw error||Error('ffmpeg '+code);
 console.log(file);
}
render().catch(e=>{console.error(e);process.exitCode=1});
