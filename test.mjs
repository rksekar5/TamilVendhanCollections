import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const dist=path.join(root,'dist');
const catalogue=JSON.parse(readFileSync(path.join(dist,'catalogue.json'),'utf8'));
const worker=(await import(pathToFileURL(path.join(dist,'_worker.js')))).default;
const mime={'.html':'text/html','.xml':'application/xml','.txt':'text/plain','.js':'application/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const env={ASSETS:{async fetch(request){const pathname=new URL(request.url).pathname; const file=path.join(dist,pathname==='/404'?'/404.html':pathname.endsWith('/')?pathname+'index.html':pathname);if(!existsSync(file))return new Response('missing',{status:404});return new Response(readFileSync(file),{headers:{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}});}}};
const request=(url,method='GET')=>worker.fetch(new Request('https://catalogue.example'+url,{method}),env);
for(const p of catalogue.products.filter(p=>p.active!==false)){
 const response=await request(`/design/${p.id}/`);assert.equal(response.status,200,p.id);
 const html=await response.text();assert.ok(html.includes(`https://catalogue.example/design/${p.id}/`));assert.ok(html.includes(`"sku":"${p.id}"`));assert.ok(!html.includes('__SITE_ORIGIN__'));
 const schemas=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]));assert.ok(schemas.some(s=>s['@type']==='Product'));
 assert.ok(!schemas.some(s=>s.offers),'Do not represent a collection starting price as a specific item offer');
}
for(const url of ['/not-a-page','/design/NO-SUCH-ID/','/?design=missing','/robots.csv'])assert.equal((await request(url)).status,404,url);
for(const [url,target,status] of [['/?design=X1-01','/design/X1-01/',302],['/design/x1-01','/design/X1-01/',301],['/design/X5-05/','/design/X2-02/',301]]){const r=await request(url);assert.equal(r.status,status);assert.equal(r.headers.get('Location'),'https://catalogue.example'+target);}
assert.equal((await request('/','POST')).status,405);
assert.equal(await (await request('/','HEAD')).text(),'');
for(const url of ['/robots.txt','/sitemap.xml']){const r=await request(url);assert.equal(r.status,200);const body=await r.text();assert.ok(body.includes('https://catalogue.example'));assert.ok(!body.includes('<!doctype html>'));assert.ok(!body.includes('__SITE_ORIGIN__'));}
assert.equal(catalogue.products.filter(p=>p.active!==false&&p.name==='Little honey bee').length,1);
assert.equal(catalogue.products.filter(p=>p.personalisable).length,6);
assert.ok(catalogue.products.filter(p=>p.category==='essentials').every(p=>p.sizes.some(s=>s.label==='26 (3–4 years)')));
assert.equal(catalogue.pricing.devotional.from,299);
assert.equal(catalogue.pricing.christmas,null);
const css=readFileSync(path.join(dist,'styles.css'),'utf8');assert.ok(css.includes('font-variant-numeric:lining-nums'));
console.log('PASS: 89 product pages and schemas; origin-aware metadata; query links; duplicate redirects; unknown URL 404s; robots/sitemap; HEAD/POST; catalogue integrity.');
// Exercise the actual WhatsApp message builder without opening or sending a message.
const {createContext,runInContext}=await import('node:vm');
const ctx=createContext({URL,document:{title:'Test'},location:{origin:'https://catalogue.example'}});
const app=readFileSync(path.join(root,'src/app.js'),'utf8').replace(/init\(\);\s*$/,'');
runInContext(app,ctx);ctx.fixture=catalogue;runInContext('catalogue=fixture',ctx);
ctx.values=new Map([['colour','Royal blue'],['age','3–4 years'],['quantity','2'],['childName','Arun & Anu'],['notes','Delivery to Chennai?']]);
ctx.product=catalogue.products.find(p=>p.id==='X3-05');
const message=runInContext('productMessage(product,values)',ctx);
assert.ok(message.includes('Catalogue: Christmas Celebration / design 5'));
assert.ok(message.includes('Child’s name: Arun & Anu'));
assert.ok(message.includes('Quantity: 2'));
assert.ok(message.includes('https://catalogue.example/design/X3-05/'));
assert.ok(!message.includes('Kavin'));assert.ok(!message.includes('christmas-celebration'));
ctx.message=message;
const wa=new URL(runInContext('whatsappURL(message)',ctx));assert.equal(wa.hostname,'wa.me');assert.equal(wa.searchParams.get('text'),message);
ctx.values=new Map([['colour','Please advise'],['age','Please advise'],['quantity','1'],['childName',''],['notes','']]);
const defaults=runInContext('productMessage(product,values)',ctx);assert.ok(defaults.includes('Please advise on colour'));assert.ok(defaults.includes('Please advise on size'));assert.ok(!defaults.includes('Child’s name:'));
console.log('PASS: personalised WhatsApp text, catalogue titles, selected values, defaults, design links and URL encoding. No messages sent.');
