'use strict'
const fs=require('fs'),path=require('path')
const root=process.env.VEYRA_ROOT||path.resolve(__dirname,'../..')
const work=process.env.VEYRA_WORK||path.join(__dirname,'cache')
const local=require('module').createRequire(path.resolve(process.env.VEYRA_DEPS||__dirname,'dep.cjs'))
let canvas;try{canvas=require('@napi-rs/canvas')}catch{canvas=local('@napi-rs/canvas')}
const {createCanvas,GlobalFonts,loadImage}=canvas
const dir=path.join(root,'showcase/v2-improved')
const D=JSON.parse(fs.readFileSync(path.join(dir,'assets.generated.js'),'utf8').split('VEYRA_IMPROVED = ')[1].trim().slice(0,-1))
global.window={};require(path.join(dir,'widget-render.js'))
const {drawWidget}=window.VeyraWidgets
const packs=['m3','macos','oneui','oneuiDark','nothing','nothingChalk','glass','glassLight']
const modes=['Dark','Crystal','Light']
async function init(es){
 const arr=[],widgets={},icons={},walls={},specs={}
 GlobalFonts.registerFromPath(path.join(root,'themes/material-you/rainmeter/Skins/MaterialYZen/@Resources/Fonts/BigShouldersDisplay.ttf'),'Display')
 GlobalFonts.registerFromPath('C:/Windows/Fonts/seguisb.ttf','Semi')
 GlobalFonts.registerFromPath('C:/Windows/Fonts/consola.ttf','Mono')
 GlobalFonts.registerFromPath('C:/Windows/Fonts/segoeuib.ttf','Bold')
 for(const [name,s] of Object.entries(D.widgets)){
   for(const [mode,m] of Object.entries(s.modes))for(const [phase,spec] of Object.entries(m)){
     if(!spec||!spec.w||!spec.h)continue
     const scale=4,b=createCanvas(spec.w*scale,spec.h*scale),c=b.getContext('2d')
     c.save();const copy=JSON.parse(JSON.stringify(spec))
     for(const it of copy.items)if(it.text)it.text=(es?{CLEAR:'CLARO', 'TUE 16 DEC':'MAR 16 DIC'}:{'DESPEJADO':'CLEAR','BATERÍA':'BATTERY','MEMORIA RAM':'MEMORY'})[it.text]||it.text
     drawWidget(c,copy,0,0,scale,1);c.restore()
     widgets[name+mode+phase]=b;specs[name+mode+phase]=copy
     if(mode==='Dark')arr.push([name+' '+phase,b])
   }
 }
 for(const pk of packs){
   icons[pk]=await Promise.all(D.apps.map(a=>loadImage(Buffer.from(D.icons[pk][a].split(',')[1],'base64'))))
 }
 const wf=path.join(root,'themes/glass/wallpapers/glass-wallpapers-4k')
 for(const [i,m] of ['Smoke','Crystal','Ice'].entries()){
    const img=await loadImage(path.join(wf,m,m+'_01_Desktop.png'))
    const b=createCanvas(1920,1080);b.getContext('2d').drawImage(img,0,0,1920,1080);walls[modes[i]]=b;arr.push([m,b])
 }
 for(const [key,src] of Object.entries({nothing:'themes/nothing/wallpapers/nothingzen-wallpapers-4k-v2/modo-oscuro-oled/nothingzen-rojo-oled-orbita-4k.png',oneui:'themes/one-ui/wallpapers/veyra-oneui-wallpapers-4k/modo-claro/oneui-azul-light-squircle-4k.png',m3:'showcase/material-you-amber-dark.jpg',macos:'showcase/macos-graphite-dark.png'})){
    const im=await loadImage(path.join(root,src)),b=createCanvas(1600,900);b.getContext('2d').drawImage(im,0,0,1600,900);walls[key]=b
 }
 if(require.main===module){
   const b=createCanvas(960,Math.ceil(arr.length/6)*163),c=b.getContext('2d');c.fillStyle='#505b73';c.fillRect(0,0,b.width,b.height)
   arr.forEach(([k,x],i)=>{let y=Math.floor(i/6)*163,u=i%6*160,s=Math.min(146/x.width,133/x.height);c.drawImage(x,u+80-x.width*s/2,y,x.width*s,x.height*s);c.font='12px Mono';c.fillStyle='white';c.fillText(k,u+4,y+151)})
   fs.writeFileSync('sheet.jpg',b.toBuffer('image/jpeg',95))
 }
 function live(c,key,x,y,w,level){
   const b=specs[key],p=Math.round(level)
   if(key.startsWith('glass-audio')){
     const h=Math.round(4+68*p/100)
     b.items[4].text=p+'%';b.items[6].h=h;b.items[6].y=76-h
   }else if(key.startsWith('nothing-ram')){
     b.items[2].text=p+'%';const h=Math.round(68*p/100);b.items[4].h=h;b.items[4].y=72-h
   }else if(key.startsWith('oneui-ram')){
     b.items[9].text=p+'%'
     for(let i=1;i<=8;i++)b.items[i].fill=i<=Math.round(p/12.5)?b.items[1].fill:b.items[8].fill
   }
   drawWidget(c,b,x-w/2,y-b.h*w/b.w/2,w/b.w,1)
 }
 return {widgets,icons,walls,packs,modes,live,mosaic:await loadImage(path.join(work,'672.png'))}
}
async function mosaic(){
 fs.mkdirSync(work,{recursive:true})
 const b=createCanvas(2688,1792),c=b.getContext('2d')
 c.fillStyle='#f4f1ea';c.fillRect(0,0,b.width,b.height)
 let n=0
 for(const pk of packs){
   const src=path.join(root,D.iconSrc[pk])
   const list=fs.readdirSync(src).filter(k=>k.endsWith('.png')).sort()
   if(list.length!==84)throw Error('Check icon count')
   for(const file of list){
     const im=await loadImage(path.join(src,file))
     c.drawImage(im,84*(n%32)+8,84*Math.floor(n/32)+8,68,68);n++
   }
 }
 fs.writeFileSync(path.join(work,'672.png'),b.toBuffer('image/png'));console.log(n)
}
if(require.main===module)process.argv[2]==='mosaic'?mosaic():init(true)
module.exports={init,createCanvas,root,work,loadImage}
