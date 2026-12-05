// servidor estático mínimo: node tools/serve.js [porta]
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),port=+process.env.PORT||+process.argv[2]||5193;
const T={'.html':'text/html; charset=utf-8','.png':'image/png','.webp':'image/webp','.js':'text/javascript','.css':'text/css','.json':'application/json'};
http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
 else if(!path.extname(p)&&fs.existsSync(path.join(root,p,'index.html')))return r.writeHead(302,{Location:p+'/'}).end();   // /crono → /crono/
 const f=path.join(root,p);
 if(!f.startsWith(root))return r.writeHead(403).end();fs.readFile(f,(e,d)=>{if(e)return r.writeHead(404).end('404');r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(d);});
}).listen(port,()=>console.log('ChienBao em http://localhost:'+port));
