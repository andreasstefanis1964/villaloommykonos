import {readFileSync} from 'node:fs'
const {CLOUDFLARE_API_TOKEN:token,CLOUDFLARE_ACCOUNT_ID:account,WORKERS_CI_BRANCH:branch,WORKERS_CI_COMMIT_SHA:sha}=process.env
if(branch!=='preview/loom-collection') throw Error('Expected the Loom preview branch')
if(!token || !account) throw Error('Missing Workers Builds deployment credentials')
const body=new FormData()
body.set('metadata',JSON.stringify({main_module:'bundle.mjs',compatibility_date:'2026-06-01',annotations:{'workers/message':'Loom preview '+sha}}))
body.set('bundle.mjs',new Blob([readFileSync('bundle.mjs')],{type:'application/javascript+module'}),'bundle.mjs')
const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/loom-collection',{
 method:'PUT',headers:{Authorization:'Bearer '+token},body
})
const data=await res.json()
if(!res.ok || !data.success)throw Error('Deployment failed '+res.status+' '+JSON.stringify(data.errors))
console.log('Deployed',data.result.id,sha)

