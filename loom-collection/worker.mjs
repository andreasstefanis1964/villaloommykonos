const query='*[_type=="stay" && !(_id in path("drafts.**"))]{slug,name,description,descriptionEl,area,areaEl,guests,size,rooms,"photos":gallery[].asset->url}'
export default {async fetch(request,env={}){
 const u=new URL(request.url),host=u.hostname.replace(/^www\./,'')
 if(u.pathname==='/version')return new Response(env.LOOM_TREE||'local',{headers:{'cache-control':'no-store'}})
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
