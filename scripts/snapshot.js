const fs=require('node:fs')
const path=require('node:path')
const crypto=require('node:crypto')
module.exports=function snapshot({data,stats,write}){
 const dir=path.join(__dirname,'../api/v1')
 const read=file=>fs.existsSync(path.join(dir,file))?JSON.parse(fs.readFileSync(path.join(dir,file))):[]
 const log=read('changelog.json')
 const hash=crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')
 if(log[0]?.sha256===hash)return
 const prev=log.length?read(log[0].snapshot):[]
 const names=list=>new Map(list.map(l=>[l.name,JSON.stringify(l)]))
 const before=names(prev),after=names(data)
 const snapshot='snapshots/'+hash.slice(0,16)+'.json'
 write('api/v1/'+snapshot,JSON.stringify(data,null,2)+'\n')
 const entry={recorded:new Date().toISOString().slice(0,10),sha256:hash,snapshot,stats,
 added:[...after.keys()].filter(n=>!before.has(n)),removed:[...before.keys()].filter(n=>!after.has(n)),
 changed:[...after.keys()].filter(n=>before.has(n)&&before.get(n)!==after.get(n))}
 write('api/v1/changelog.json',JSON.stringify([entry,...log],null,2)+'\n')
}
