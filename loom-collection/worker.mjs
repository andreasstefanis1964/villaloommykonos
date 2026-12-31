async function contactMessage(request,env){
 const reply=status=>Response.json({accepted:status===200},{status,headers:{'cache-control':'no-store'}})
 if(request.method!=='POST')return reply(405)
 if(request.headers.get('Origin')!==new URL(request.url).origin)return reply(403)
 if(request.headers.get('content-type')?.split(';')[0]!=='application/json')return reply(415)
 if(Number(request.headers.get('content-length'))>20000)return reply(413)
 let data
 try{
  const reader=request.body.getReader(),decoder=new TextDecoder()
  let raw='',size=0
  while(true){
   const {value,done}=await reader.read()
   if(done)break
   size+=value.length
   if(size>20000){await reader.cancel();return reply(413)}
   raw+=decoder.decode(value,{stream:true})
  }
  data=JSON.parse(raw+decoder.decode())
 }catch{return reply(400)}
 if(!data||data.website||!['stay','name','email','message'].every(k=>typeof data[k]==='string'))return reply(400)
 const stay=fallback.find(s=>s.slug===data.stay)
 const name=data.name.trim(),email=data.email.trim(),message=data.message.trim()
 if(!stay||!name||name.length>100||email.length>254||!message||message.length>3000||
   /[\x00-\x1f\x7f]/.test(data.name+data.email)||!/^[-a-zA-Z0-9._+%]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email))return reply(400)
 if(!env.LOOM_EMAIL||!env.CONTACT_LIMIT)return reply(503)
 try{
  const {success}=await env.CONTACT_LIMIT.limit({key:request.headers.get('CF-Connecting-IP')||'unknown'})
  if(!success)return reply(429)
  const text=['Greece Confidential · '+stay.name,'','Name: '+name,'Email: '+email,'',message].join('\n')
  const html='<p style="white-space:pre-wrap">'+text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</p>'
  const sent=await env.LOOM_EMAIL.send({from:{email:'contact@loom.ela-tourism-technologies.com',name:'Greece Confidential'},to:'info@greececonfidential.com',replyTo:email,subject:'Greece Confidential | '+stay.name,text,html})
  return reply(sent?.messageId?200:502)
 }catch(e){console.warn('Contact delivery',e.code||'unavailable');return reply(503)}
}
// Read only the dated public collection results. Unknown markup is never a vacancy.
function dateLabel(checkin,checkout){
 const start=new Date(checkin),end=new Date(checkout)
 const nights=(end-start)/86400000
 const fmt=(d,key)=>d.toLocaleString('en-US',{[key]:'short',timeZone:'UTC'})
 const day=d=>fmt(d,'weekday')+' '+d.getUTCDate()
 const month=d=>' '+fmt(d,'month')
 const year=d=>' '+d.getUTCFullYear()
 const arrive=day(start)+(checkin.slice(0,7)===checkout.slice(0,7)?'':month(start))+(year(start)===year(end)?'':year(start))
 return {range:arrive+' – '+day(end)+month(end)+year(end),duration:nights+' night'+(nights===1?'':'s')}
}
const roomIds={
 'loom-suite-ornos':'84485459-bb05-443b-a092-056da8c1f8a0',
 'villa-loom-mykonos':'56248ecc-2000-4d45-8fbe-4021105b6db8',
 'loom-suite-downtown-athens':'e692b560-40c5-4e98-8117-2cfc1b3e40c7',
 'acropolis-loom-suite':'43003763-708c-4587-9436-e41430dfb911'
}
const plain=x=>x.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
function parseQuote(html,stay,checkin,checkout,adults){
 const {range,duration}=dateLabel(checkin,checkout)
 const body=(html.split('<body')[1]||'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
 const content=plain(body).replace(/Sept /g,'Sep ')
 if(!content.includes(stay.name)||!content.includes('Choose your rate '+duration+' · '+range+' Guests Adults − '+adults+' +'))return null
 const total=content.match(/Total · (\d+ nights?) €((?:\d{1,3}(?:,\d{3})+|\d+))\.(\d{2}) Add to your stay/)
 if(!total||total[1]!==duration)return null
 const cents=Number(total[2].replaceAll(',','')+total[3])
 const selected=body.split('<button ').map(x=>x.split('</button>')[0]).filter(x=>x.includes('background:var(--accent-soft)')&&x.includes('per night'))
 if(selected.length!==1||!Number.isSafeInteger(cents)||cents<=0)return null
 const label=plain(selected[0].slice(selected[0].indexOf('>')+1))
 const rate=label.split(' €')[0]
 if(!rate||rate.length>60)return null
 return {cents,rate,nonRefundable:label.includes('non-refundable')}
}
function parseAvailability(html,checkin,checkout,adults){
 const body=html.split('<body')[1]?.split('<script')[0]||''
 const [summary,...cards]=body.split('<div id="prop-')
 const {range,duration}=dateLabel(checkin,checkout)
 const expected=range+' · '+duration+' · '+adults+' adult'+(adults==='1'?'':'s')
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
  const states=parseAvailability(await res.text(),checkin,checkout,adults)
  const stay=fallback.find(s=>s.slug===u.searchParams.get('quote'))
  if(stay&&states[stay.slug]&&roomIds[stay.slug]){
   try{
    params.set('currency','EUR')
    const room=await fetch('https://book.roompanda.com/'+stay.slug+'/rooms/'+roomIds[stay.slug]+'?'+params,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(6000)})
    if(room.ok)states.quote=parseQuote(await room.text(),stay,checkin,checkout,adults)
   }catch{states.quote=null}
  }
  return respond(states)
 }catch(e){console.warn(e.message);return respond({},503)}
}
const query='*[_type=="stay" && !(_id in path("drafts.**"))]{slug,name,description,descriptionEl,details,detailsEl,philosophy,philosophyEl,licenseNumber,area,areaEl,guests,size,rooms,"photos":gallery[].asset->url}'
export default {async fetch(request,env={}){
 const u=new URL(request.url),host=u.hostname.replace(/^www\./,'')
 if(u.pathname==='/contact')return contactMessage(request,env)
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
