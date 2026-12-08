import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import worker from '../dist/_worker.js';
const root=path.resolve('dist');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.txt':'text/plain','.xml':'application/xml'};
const env={ASSETS:{async fetch(req){
 let pathname=new URL(req.url).pathname;
 if(pathname==='/404')pathname='/404.html';
 if(pathname.endsWith('/'))pathname+='index.html';
 const file=path.resolve(root,'.'+pathname);
 if(!file.startsWith(root+path.sep))return new Response('Not found',{status:404});
 try{return new Response(await readFile(file),{headers:{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}});}catch{return new Response('Not found',{status:404});}
}}};
createServer(async(req,res)=>{
 try {const response=await worker.fetch(new Request('http://127.0.0.1:4173'+req.url,{method:req.method}),env);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}
 catch {res.writeHead(500);res.end('Server error');}
}).listen(4173,'127.0.0.1');
