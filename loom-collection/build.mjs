import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('bundle.mjs','const fallback='+read('stays.json')+';\nconst template='+JSON.stringify(read('index.html'))+';\n'+read('worker.mjs'))

