import http from 'node:http'
import './build.mjs'
import worker from './bundle.mjs'
http.createServer(async(req,res)=>{
 const r=await worker.fetch(new Request('http://'+req.headers.host+req.url))
 res.writeHead(r.status,Object.fromEntries(r.headers))
 res.end(await r.text())
}).listen(4185,'127.0.0.1')
