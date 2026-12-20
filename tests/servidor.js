// Servidor local que imita GitHub Pages: el sitio vive en /mya-electricos-web/, las rutas inexistentes
// responden con 404.html y el texto (HTML, CSS, JS…) se envía comprimido con gzip, como en Pages.
// Uso: node tests/servidor.js [carpeta] [puerto]   (por defecto: la raíz del proyecto, 8766)
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const RAIZ=path.resolve(process.argv[2]||path.join(__dirname,'..')), PRE='/mya-electricos-web/', PUERTO=Number(process.argv[3])||8766;
const tipos={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json','.xml':'application/xml','.txt':'text/plain','.woff2':'font/woff2','.webp':'image/webp','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
const comprimible=/^(text\/|application\/(json|xml|manifest\+json)|image\/svg)/;
function enviar(q,r,estado,tipo,cuerpo){
  const h={'Content-Type':tipo,'Vary':'Accept-Encoding'};
  if(comprimible.test(tipo)&&/\bgzip\b/.test(q.headers['accept-encoding']||'')){h['Content-Encoding']='gzip';cuerpo=zlib.gzipSync(cuerpo);}
  r.writeHead(estado,h);r.end(cuerpo);
}
http.createServer((q,r)=>{
  let u;
  try{u=decodeURIComponent(q.url.split('?')[0]);}catch(e){r.writeHead(400);return r.end('url');}
  if(!u.startsWith(PRE)){r.writeHead(404);return r.end('fuera');}
  let rel=u.slice(PRE.length);
  if(rel===''||rel.endsWith('/'))rel+='index.html';
  const f=path.join(RAIZ,rel);
  if(f!==RAIZ&&!f.startsWith(RAIZ+path.sep)){r.writeHead(403);return r.end('fuera');}
  if(fs.existsSync(f)&&fs.statSync(f).isFile())return enviar(q,r,200,tipos[path.extname(f)]||'application/octet-stream',fs.readFileSync(f));
  enviar(q,r,404,'text/html; charset=utf-8',fs.readFileSync(path.join(RAIZ,'404.html')));
}).listen(PUERTO,()=>console.log('Servidor en http://localhost:'+PUERTO+PRE));
