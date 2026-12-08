import {readFileSync,writeFileSync,mkdirSync,cpSync,rmSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const src=path.join(root,'src'),out=path.join(root,'dist');
const catalogue=JSON.parse(readFileSync(path.join(src,'catalogue.json'),'utf8'));
// Production requests replace this token with their actual origin in _worker.js.
const origin=process.env.SITE_ORIGIN || '__SITE_ORIGIN__';
if(origin!=='__SITE_ORIGIN__' && !/^https?:\/\/[^/]+$/.test(origin)) throw new Error('SITE_ORIGIN must be an origin without a trailing slash');
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeJSON=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const active=catalogue.products.filter(p=>p.active!==false);
const title='Tamil Vendhan Collections | Kids’ Cotton T-Shirts';
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});cpSync(src,out,{recursive:true});
const base=readFileSync(path.join(src,'index.html'),'utf8');
const org={'@context':'https://schema.org','@type':'Organization','@id':origin+'/#business',name:catalogue.business.name,url:origin+'/',telephone:catalogue.business.displayPhone};
if(catalogue.business.location)org.address=catalogue.business.location;
if(catalogue.business.instagram)org.sameAs=[catalogue.business.instagram];
function meta(url,product){
 const metadata=[`<link rel="canonical" href="${esc(url)}">`,`<meta property="og:url" content="${esc(url)}">`,`<meta property="og:image" content="${origin}/assets/share-preview.jpg">`,`<meta property="og:image:width" content="1200">`,`<meta property="og:image:height" content="630">`,`<meta property="og:image:alt" content="Tamil Vendhan Collections. Little tees. Big personality.">`,`<meta name="twitter:card" content="summary_large_image">`,`<meta name="twitter:image" content="${origin}/assets/share-preview.jpg">`,`<script type="application/ld+json">${safeJSON(org)}</script>`];
 if(product){const schema={'@context':'https://schema.org','@type':'Product',name:product.name,sku:product.id,description:`${product.name}, reference ${product.id}. Kids’ cotton T-shirt design from Tamil Vendhan Collections. ${product.previewType==='artwork'?'Catalogue artwork preview; confirm final print placement.':'Catalogue preview; confirm final colours and sizing.'}`,image:origin+'/'+product.image,url,brand:{'@type':'Brand',name:catalogue.business.name},category:product.category};metadata.push(`<script type="application/ld+json">${safeJSON(schema)}</script>`);}
 return metadata.join('\n  ');
}
const directory=`<details class="section-wrap product-directory"><summary>Browse all designs by name</summary><ul>${active.map(p=>`<li><a href="/design/${p.id}/">${esc(p.name)} · ${p.id}</a></li>`).join('')}</ul></details>`;
const home=base.replace('<!--SEO-->',meta(origin+'/')).replace('<!--PRODUCT_DIRECTORY-->',directory);
writeFileSync(path.join(out,'index.html'),home);
for(const p of active){
 const url=`${origin}/design/${p.id}/`;
 const sheet=catalogue.sheets.find(s=>s.id===p.sheet);
 const summary=`${p.name} (${p.id}) — ${sheet.title}. Choose colour, size and quantity, then enquire on WhatsApp.`;
 let html=base.replace('<!--SEO-->',meta(url,p)).replace(/<title>.*?<\/title>/,`<title>${esc(p.name)} (${p.id}) | Tamil Vendhan Collections</title>`).replace(/(<meta property="og:title" content=")[^"]*/,`$1${esc(p.name)} · ${p.id} | Tamil Vendhan Collections`).replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g,`$1${esc(summary)}`).replace('<!--PRODUCT_DIRECTORY-->',directory);
 const message=`Hello Tamil Vendhan Collections! I would like to enquire about ${p.name}, reference ${p.id}, from ${sheet.title}. Please confirm sizes, price and delivery.`;
 const fallback=`<article class="static-product section-wrap"><p>${esc(sheet.title)} · ${p.id}</p><h1>${esc(p.name)}</h1><p>${esc(summary)}</p><p>${catalogue.pricing[p.category]?`Collection catalogue price: from ₹${catalogue.pricing[p.category].from}. Final quote confirmed before ordering.`:'Price on enquiry.'}</p><p>Colours: ${esc(p.colours.join(', '))}. Ages: ${esc(p.ages.join(', '))}.</p><a class="button" href="https://wa.me/${catalogue.business.whatsapp}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a> <a class="text-link" href="/">Browse the collection</a></article>`;
 html=html.replace('<main>','<main>\n'+fallback);
 const dir=path.join(out,'design',p.id);mkdirSync(dir,{recursive:true});writeFileSync(path.join(dir,'index.html'),html);
}
writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/',...active.map(p=>`/design/${p.id}/`)].map(p=>`<url><loc>${origin}${p}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(path.join(out,'404.html'),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Tamil Vendhan Collections</title><link rel="stylesheet" href="/styles.css"></head><body><main class="section-wrap" style="padding-top:80px;padding-bottom:80px"><p class="eyebrow">PAGE NOT FOUND</p><h1>Let’s find your favourite.</h1><p style="margin:24px 0">That page or design is not available. Browse our current collection.</p><a class="button" href="/">Back to the collection</a></main></body></html>`);
const ids=Object.fromEntries(catalogue.products.map(p=>[p.id,p.duplicateOf || p.id]));
let worker=readFileSync(path.join(root,'worker-template.js'),'utf8').replace('/*DESIGN_MAP*/{}',JSON.stringify(ids));
writeFileSync(path.join(out,'_worker.js'),worker);
writeFileSync(path.join(out,'_routes.json'),JSON.stringify({version:1,include:['/*'],exclude:['/assets/*','/styles.css','/app.js','/catalogue.json']},null,2));
writeFileSync(path.join(out,'_headers'),'/assets/*\n  Cache-Control: public, max-age=86400\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
console.log(`Built ${active.length} design pages, sitemap, robots, 404 and Cloudflare Worker.`);
