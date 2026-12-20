// Servidor local que imita GitHub Pages: el sitio vive en /mya-electricos-web/ y las rutas inexistentes
// responden con 404.html. Uso: node tests/servidor.js [carpeta] [puerto]   (por defecto: la raíz del proyecto, 8766)
const http=require('http'),fs=require('fs'),path=require('path');
const RAIZ=process.argv[2]||path.join(__dirname,'..'), PRE='/mya-electricos-web/', PUERTO=Number(process.argv[3])||8766;
const tipos={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain','.woff2':'font/woff2','.webp':'image/webp','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
http.createServer((q,r)=>{
  let u=decodeURIComponent(q.url.split('?')[0]);
  if(!u.startsWith(PRE)){r.writeHead(404);return r.end('fuera');}
  let f=path.join(RAIZ,u.slice(PRE.length)||'index.html');
  if(f.endsWith('/'))f+='index.html';
  if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream'});return r.end(fs.readFileSync(f));}
  r.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});r.end(fs.readFileSync(path.join(RAIZ,'404.html')));
}).listen(PUERTO,()=>console.log('Servidor en http://localhost:'+PUERTO+PRE));
