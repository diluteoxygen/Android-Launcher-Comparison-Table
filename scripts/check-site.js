const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const data=JSON.parse(read('launchers.json'))
const api=name=>JSON.parse(read('api/v1/'+name+'.json'))
assert.deepEqual(api('launchers'),data)
assert.deepEqual(api('archived'),data.filter(l=>l.archived))
assert.deepEqual(api('open-source'),data.filter(l=>!l.archived&&l.code==='open'))
assert.deepEqual(JSON.parse(read('api/v1/'+api('changelog')[0].snapshot)),data)
const urls=[...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
assert.equal(new Set(urls).size,urls.length)
const titles=new Set()
for(const url of urls){
 const rel=url.slice(urls[0].length)
 const html=read(rel+'index.html')
 assert.ok(html.includes('rel="canonical" href="'+url+'"'),url)
 const title=html.match(/<title>(.*?)<\/title>/)[1]
 assert.ok(!titles.has(title),title)
 titles.add(title)
 for(const [,target] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(/^(https?:|#|\.\.\/)/.test(target))continue
  const file=decodeURIComponent(target.split(/[?#]/)[0])
  assert.ok(fs.existsSync(path.join(root,file,file.endsWith('/')?'index.html':'')),file)
 }
}
console.log(urls.length+' unique pages checked')
const digest=require('node:crypto')
for(const entry of api('changelog')){
 const rows=JSON.parse(read('api/v1/'+entry.snapshot))
 assert.equal(digest.createHash('sha256').update(JSON.stringify(rows)).digest('hex'),entry.sha256)
 assert.equal(rows.length,entry.stats.total)
 const live=rows.filter(l=>!l.archived)
 assert.equal(live.length,entry.stats.active)
 assert.equal(live.filter(l=>l.code==='open').length,entry.stats['open-source'])
 assert.equal(live.filter(l=>l.ads==='none').length,entry.stats['ad-free'])
 assert.ok(read('feed.xml').includes(entry.snapshot))
}
