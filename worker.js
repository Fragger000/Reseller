/** ResellOS Scrappa proxy — deploy as a Cloudflare Worker. */
const SCRAPPA = "https://scrappa.co/api/trovaprezzi";
function cors(origin, env) {
  const allowed = env.ALLOWED_ORIGIN || "*";
  if (allowed !== "*" && origin !== allowed) return null;
  return {"Access-Control-Allow-Origin": allowed === "*" ? "*" : allowed,
    "Access-Control-Allow-Methods":"GET, OPTIONS", "Access-Control-Allow-Headers":"Content-Type",
    "Access-Control-Max-Age":"86400", "Vary":"Origin"};
}
function json(data,status,headers={}) { return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}}); }
export default {
 async fetch(request,env) {
  const origin=request.headers.get("Origin")||""; const ch=cors(origin,env);
  if(!ch) return json({success:false,error:{message:"Origin not allowed."}},403);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:ch});
  if(request.method!=="GET") return json({success:false,error:{message:"Method not allowed."}},405,ch);
  if(!env.SCRAPPA_API_KEY) return json({success:false,error:{message:"SCRAPPA_API_KEY secret fehlt im Worker."}},500,ch);
  const u=new URL(request.url); let endpoint,params={};
  if(u.pathname.endsWith("/api/search")) { const q=(u.searchParams.get("query")||"").trim(); if(q.length<2||q.length>120)return json({success:false,error:{message:"Suchbegriff muss 2 bis 120 Zeichen lang sein."}},400,ch); endpoint="search";params={query:q,page:"1"}; }
  else if(u.pathname.endsWith("/api/product")) { const p=u.searchParams.get("path")||""; if(!p.startsWith("/")||p.length>500||p.includes(".."))return json({success:false,error:{message:"Ungültiger Produktpfad."}},400,ch);endpoint="product";params={path:p,page:"1",offers:"20"}; }
  else if(u.pathname.endsWith("/api/price-history")) { const slug=u.searchParams.get("variant_slug")||""; if(!/^[a-zA-Z0-9_-]{2,180}$/.test(slug))return json({success:false,error:{message:"Ungültiger Varianten-Slug."}},400,ch);endpoint="price-history";params={variant_slug:slug}; }
  else return json({success:false,error:{message:"Route nicht gefunden."}},404,ch);
  const target=new URL(`${SCRAPPA}/${endpoint}`);Object.entries(params).forEach(([k,v])=>target.searchParams.set(k,v));
  try { const upstream=await fetch(target,{headers:{"Accept":"application/json","X-API-KEY":env.SCRAPPA_API_KEY},signal:AbortSignal.timeout(25000)});const body=await upstream.text();return new Response(body,{status:upstream.status,headers:{...ch,"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}}); }
  catch { return json({success:false,error:{message:"Scrappa ist momentan nicht erreichbar. Bitte später erneut versuchen."}},502,ch); }
 }
};
