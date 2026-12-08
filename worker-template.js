// Cloudflare Pages advanced-mode worker. No accounts, secrets or database required.
const designs=/*DESIGN_MAP*/{};
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  const finish=async(response,status=response.status)=>{
   const headers=new Headers(response.headers);
   headers.set('X-Content-Type-Options','nosniff');headers.set('Referrer-Policy','strict-origin-when-cross-origin');
   const type=headers.get('Content-Type')||'';
   if(type.includes('text/html')||type.includes('text/plain')||type.includes('xml')){
    const body=(await response.text()).replaceAll('__SITE_ORIGIN__',url.origin);
    headers.delete('Content-Length');headers.delete('Content-Encoding');headers.delete('ETag');
    return new Response(request.method==='HEAD'?null:body,{status,headers});
   }
   return new Response(request.method==='HEAD'?null:response.body,{status,headers});
  };
  const asset=pathname=>env.ASSETS.fetch(new Request(new URL(pathname,url.origin),{method:'GET'}));
  const missing=async()=>finish(await asset('/404'),404);
  const query=url.searchParams.get('design');
  if(query && url.pathname==='/'){
   const id=designs[query.toUpperCase()];
   return id?Response.redirect(`${url.origin}/design/${id}/`,302):missing();
  }
  const match=url.pathname.match(/^\/design\/([a-z0-9-]+)\/?$/i);
  if(match){
   const id=designs[match[1].toUpperCase()];if(!id)return missing();
   const canonical=`/design/${id}/`;
   if(url.pathname!==canonical)return Response.redirect(url.origin+canonical,301);
   return finish(await asset(canonical));
  }
  if(url.pathname==='/')return finish(await asset('/'));
  if(url.pathname==='/index.html')return Response.redirect(url.origin+'/',301);
  if(['/robots.txt','/sitemap.xml'].includes(url.pathname))return finish(await asset(url.pathname));
  if(url.pathname==='/404.html')return missing();
  if(url.pathname.startsWith('/assets/')||['/styles.css','/app.js','/catalogue.json'].includes(url.pathname)){
   const response=await asset(url.pathname);return response.status===404?missing():finish(response);
  }
  return missing();
 }
};
