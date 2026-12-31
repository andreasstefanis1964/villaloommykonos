import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('bundle.mjs','const logoData='+JSON.stringify(read('logo.b64').trim())+';\nconst fallback='+read('stays.json')+';\nconst template='+JSON.stringify(read('index.html').replace('/*GUIDE*/',()=>read('guide.js')))+';\n'+read('worker.mjs'))
