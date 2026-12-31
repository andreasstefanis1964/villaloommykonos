import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
const {CLOUDFLARE_API_TOKEN:token,CLOUDFLARE_ACCOUNT_ID:account,WORKERS_CI_BRANCH:branch,WORKERS_CI_COMMIT_SHA:sha}=process.env
if(branch!=='preview/loom-collection') throw Error('Expected the Loom preview branch')
if(!token || !account) throw Error('Missing Workers Builds deployment credentials')
const tree=execFileSync('git',['rev-parse','HEAD:loom-collection'],{encoding:'utf8'}).trim()
if(!/^[a-f0-9]{40}$/.test(tree)) throw Error('Missing Loom tree')
const files=["index.html","guide.js","logo.b64","worker.mjs","stays.json","build.mjs","deploy.mjs"]
const snapshot=createHash('sha256')
for(const f of files)snapshot.update(readFileSync(f))
const body=new FormData()
body.set('metadata',JSON.stringify({main_module:'bundle.mjs',bindings:[
 {type:'ratelimit',name:'CONTACT_LIMIT',namespace_id:'72164328',simple:{limit:4,period:60}},
 {type:'send_email',name:'LOOM_EMAIL',allowed_destination_addresses:['info@greececonfidential.com']},
 {type:'plain_text',name:'LOOM_TREE',text:tree},{type:'plain_text',name:'LOOM_SNAPSHOT',text:snapshot.digest('hex')}],compatibility_date:'2026-06-01',annotations:{'workers/message':'Loom preview '+sha}}))
body.set('bundle.mjs',new Blob([readFileSync('bundle.mjs')],{type:'application/javascript+module'}),'bundle.mjs')
const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/loom-collection',{
 method:'PUT',headers:{Authorization:'Bearer '+token},body
})
const data=await res.json()
if(!res.ok || !data.success)throw Error('Deployment failed '+res.status+' '+JSON.stringify(data.errors))
console.log('Deployed',data.result.id,sha)
