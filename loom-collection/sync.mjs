async function versions(env){
 const live=await env.PREVIEW.fetch('https://loom-collection.andreas-8e1.workers.dev/snapshot')
 if(!live.ok)throw Error('preview '+live.status)
 const before=await live.text()
 const files=["index.html","guide.js","logo.b64","worker.mjs","stays.json","build.mjs","deploy.mjs"]
 const encoder=new TextEncoder()
 const hash=new crypto.DigestStream('SHA-256')
 const writer=hash.getWriter()
 for(const f of files){
  const res=await fetch('https://raw.githubusercontent.com/andreasstefanis1964/villaloommykonos/preview/loom-collection/loom-collection/'+f+'?sync='+Math.floor(Date.now()/180000),{redirect:'error'})
  if(!res.ok)throw Error(f+' '+res.status)
  await writer.write(await res.arrayBuffer())
 }
 await writer.close()
 const after=Array.from(new Uint8Array(await hash.digest),x=>x.toString(16).padStart(2,'0')).join('')
 if(![before,after].every(x=>/^[a-f0-9]{64}$/.test(x)))throw Error('missing snapshot')
 return {before,after}
}
export default {
 async fetch(req,env){
  try{return Response.json(await versions(env))}catch(e){return new Response(e.message,{status:503})}
 },
 async scheduled(event,env){
 const {before,after}=await versions(env)
 if(before===after)return
 const key='https://loom-preview-sync.andreas-8e1.workers.dev/retry/'+after
 if(await caches.default.match(key))return
 const result=await fetch('https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/'+env.HOOK,{method:'POST',redirect:'error'})
 if(!result.ok)throw Error('build '+result.status)
 await caches.default.put(key,new Response('queued',{headers:{'Cache-Control':'public,max-age=1800'}}))
 }
}
