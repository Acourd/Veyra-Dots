// Local, read-only, single range support for desktop video seeking.
const fs=require('node:fs'),path=require('node:path');
const root=__dirname;
require('node:http').createServer((req,res)=>{
 let p=req.url.split('?')[0];
 if(p==='/'){res.writeHead(302,{Location:'/index.html'});res.end();return}
 if(!/^\/(index\.html|cover-(ES|EN)-(16x9|9x16)\.jpg|Chapter-II-(ES|EN)-(16x9|9x16)\.mp4)$/.test(p)){res.writeHead(404);res.end();return}
 const file=path.join(root,p),size=fs.statSync(file,{throwIfNoEntry:false})?.size;
 if(!size){res.writeHead(404);res.end();return}
 let m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||''),start=m?+m[1]:0,end=m&&m[2]?Math.min(+m[2],size-1):size-1;
 if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
 const mime={woff2:'font/woff2',mp4:'video/mp4',webm:'video/webm',html:'text/html; charset=utf-8',jpg:'image/jpeg'};
 if(m)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
 res.writeHead(m?206:200,{'Content-Type':mime[file.split('.').pop()],'Content-Length':end-start+1,'Accept-Ranges':'bytes'});
 if(req.method==='HEAD'){res.end();return}
 const stream=fs.createReadStream(file,{start,end});res.on('close',()=>stream.destroy());stream.pipe(res);
}).listen(48722,'127.0.0.1',()=>console.log('http://127.0.0.1:48722/'))
