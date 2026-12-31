// Read only the dated public collection results. Unknown markup is never a vacancy.
function parseAvailability(html,checkin,checkout,adults){
 const body=html.split('<body')[1]?.split('<script')[0]||''
 const plain=x=>x.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
 const [summary,...cards]=body.split('<div id="prop-')
 const start=new Date(checkin),end=new Date(checkout)
 const nights=(end-start)/86400000
 const fmt=(d,key)=>d.toLocaleString('en-US',{[key]:'short',timeZone:'UTC'})
 const day=d=>fmt(d,'weekday')+' '+d.getUTCDate()
 const month=d=>' '+fmt(d,'month')
 const year=d=>' '+d.getUTCFullYear()
 const arrive=day(start)+(checkin.slice(0,7)===checkout.slice(0,7)?'':month(start))+(year(start)===year(end)?'':year(start))
 const expected=arrive+' – '+day(end)+month(end)+year(end)+' · '+nights+' night'+(nights===1?'':'s')+' · '+adults+' adult'+(adults==='1'?'':'s')
 const header=plain(summary).replace(/Sept /g,'Sep ')
 if(!header.includes(expected+' Edit dates')||cards.length!==fallback.length)throw Error('Search not confirmed')
 const states={}
 for(const s of fallback){
  const found=cards.filter(x=>x.startsWith(s.slug+'"'))
  if(found.length!==1)throw Error('Missing stay')
  const content=plain(found[0].split('</button>')[0])
  const sold=content.includes('Sold out for these dates')
  const priced=/from €[0-9.,]+ \/ night View/.test(content)
  if(sold===priced)throw Error('Unknown status')
  states[s.slug]=priced
 }
 const count=Object.values(states).filter(Boolean).length
 if(!header.includes(count+' stay'+(count===1?'':'s')+' available'))throw Error('Count mismatch')
 return states
}
async function availability(u){
 const checkin=u.searchParams.get('checkin'),checkout=u.searchParams.get('checkout'),adults=u.searchParams.get('adults')
 const respond=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}})
 const valid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Athens'}).format(new Date())
 if(!valid(checkin)||!valid(checkout)||checkin<today||checkout<=checkin||! /^[1-6]$/.test(adults))return respond({},400)
 try{
  const params=new URLSearchParams({lang:'en',checkin,checkout,adults})
  const res=await fetch('https://book.roompanda.com/c/loom-properties?'+params,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(9000)})
  if(!res.ok)throw Error('Room Panda '+res.status)
  return respond(parseAvailability(await res.text(),checkin,checkout,adults))
 }catch(e){console.warn(e.message);return respond({},503)}
}
const query='*[_type=="stay" && !(_id in path("drafts.**"))]{slug,name,description,descriptionEl,details,detailsEl,licenseNumber,area,areaEl,guests,size,rooms,"photos":gallery[].asset->url}'
export default {async fetch(request,env={}){
 const u=new URL(request.url),host=u.hostname.replace(/^www\./,'')
 if(u.pathname==='/availability')return availability(u)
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
