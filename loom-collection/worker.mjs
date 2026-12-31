const query='*[_type=="stay" && !(_id in path("drafts.**"))]{slug,name,description,descriptionEl,details,detailsEl,licenseNumber,area,areaEl,guests,size,rooms,"photos":gallery[].asset->url}'
export default {async fetch(request,env={}){
 const u=new URL(request.url),host=u.hostname.replace(/^www\./,'')
 if(u.pathname==='/version')return new Response(env.LOOM_TREE||'local',{headers:{'cache-control':'no-store'}})
 if(u.pathname==='/logo.jpg')return new Response(Uint8Array.from(atob(logoData),c=>c.charCodeAt(0)),{headers:{'content-type':'image/jpeg','cache-control':'public,max-age=86400'}})
 if(/^\/weather\/[0-3]$/.test(u.pathname)){
  const [lat,lon]=[[37.4451,25.3271],[37.4235,25.3233],[37.9719,23.7465],[37.9672,23.7263]][+u.pathname.at(-1)]
  const key=new Request(u.origin+u.pathname)
  const hit=await caches.default.match(key)
  if(hit)return hit
  try{
   const r=await fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat='+lat+'&lon='+lon,{headers:{'User-Agent':'LoomCollection/1.0 https://loom-collection.andreas-8e1.workers.dev'},signal:AbortSignal.timeout(6000)})
   if(!r.ok)throw Error('MET '+r.status)
   const series=(await r.json()).properties.timeseries
   const data=series.filter(item=>Date.parse(item.time)>Date.now()-3600000).slice(0,7).map(({time,data})=>({time,temp:Math.round(data.instant.details.air_temperature),symbol:data.next_1_hours?.summary.symbol_code||''}))
   if(!data.length)throw Error('Missing forecast')
   const response=Response.json(data,{headers:{'cache-control':'public,max-age=1800'}})
   await caches.default.put(key,response.clone())
   return response
  }catch(e){console.warn(e.message);return Response.json([],{status:503})}
 }
 if(u.pathname==='/snapshot')return new Response(env.LOOM_SNAPSHOT||'local',{headers:{'cache-control':'no-store'}})
 const match=fallback.find(s=>s.domain===host)
 if(match && ['/', '/index.html','/page1.html','/page6.html'].includes(u.pathname)){
  u.pathname='/'+match.slug
  return Response.redirect(u.toString(),302)
 }
 if(!['/','/collection',...fallback.map(s=>'/'+s.slug)].includes(u.pathname))return new Response('Not found',{status:404})
 let stays=fallback
 try{
  const res=await fetch('https://o8xljw50.api.sanity.io/v2025-02-19/data/query/production?query='+encodeURIComponent(query),{signal:AbortSignal.timeout(2500)})
  if(!res.ok)throw Error('Sanity '+res.status)
  const {result}=await res.json()
  stays=fallback.map(s=>{
   const live=result.find(x=>x.slug===s.slug)
   if(!live)return s
   const photos=live.photos?.filter(p=>p?.startsWith('https://cdn.sanity.io/'))
   const merged={...s, ...Object.fromEntries(Object.entries(live).filter(([k,v])=>typeof v===typeof s[k] && v && k!=='photos'))}
   return {...merged,photos:photos?.length?photos:s.photos}
  })
 }catch(e){console.warn(e.message)}
 return new Response(template.replace('/*DATA*/null',()=>JSON.stringify(stays).replaceAll('<','\\u003c')), {headers:{'content-type':'text/html;charset=UTF-8','x-robots-tag':'noindex','cache-control':'public,max-age=60','x-loom-source':stays===fallback?'snapshot':'sanity'}})
}}
