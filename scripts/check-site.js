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
assert.deepEqual(read('sitemap.txt').trim().split('\n'),urls)
const directory=read('launchers/index.html')
for(const l of data)assert(directory.includes('href="launchers/'+require('../catalog.js').slug(l)+'/"'),l.name)
const titles=new Set()
for(const url of urls){
 assert(url.startsWith('https://diluteoxygen.github.io/Android-Launcher-Comparison-Table/'))
 assert(!/[?#\s]/.test(url))
 const rel=url.slice(urls[0].length)
 const html=read(rel+'index.html')
 assert.ok(html.includes('rel="canonical" href="'+url+'"'),url)
 assert(!/<meta[^>]+(?:noindex|nofollow)/i.test(html),url)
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

assert(!read('api/v1/launchers.csv').includes('[object Object]'))
const {slug,esc,fields}=require('../catalog.js')
const {rankAlternatives}=require('./alternatives.js')
const reports=data.map(l=>l.privacyUrl).filter(Boolean)
assert.equal(new Set(reports).size,reports.length,'Duplicate privacy reports')
const packages=new Set()
const readmes=['README.md','README.hi.md','README.es.md','README.ko.md'].map(read)
for(const launcher of data){
 const profile=read('launchers/'+slug(launcher)+'/index.html')
 if(launcher.packageId){
  assert(!packages.has(launcher.packageId),launcher.packageId)
  packages.add(launcher.packageId)
  const store=new URL(launcher.downloadUrl)
  if(launcher.store==='GitHub'){
   const source=new URL(launcher.sourceUrl)
   assert.equal(store.origin,'https://github.com')
   assert.equal(source.origin,store.origin)
   assert(store.pathname.startsWith(source.pathname.replace(/\/$/,'')+'/releases/'))
   assert(launcher.fieldSources?.androidVersion,launcher.name+' package and minimum SDK evidence')
   const build=new URL(launcher.fieldSources.androidVersion)
   assert.equal(build.origin,source.origin)
   assert(build.pathname.startsWith(source.pathname.replace(/\/$/,'')+'/blob/'))
  }else{
   assert.equal(store.searchParams.get('id')||store.pathname.split('/').filter(Boolean).pop(),launcher.packageId)
  }
 }
 for(const [key,url] of Object.entries(launcher.fieldSources||{})){
  assert(fields[key] && launcher[key] && !['unknown','not_tested'].includes(launcher[key]),key)
  assert.equal(new URL(url).protocol,'https:')
  assert(profile.includes('href="'+esc(url)+'"'),launcher.name+' '+key)
 }
 if(launcher.dataSafetyUrl){
  const url=new URL(launcher.dataSafetyUrl)
  assert.equal(url.origin+url.pathname,'https://play.google.com/store/apps/datasafety')
  assert.equal(url.searchParams.get('id'),launcher.packageId)
  assert(launcher.playDisclosure && profile.includes(esc(launcher.playDisclosure)))
 }
 for(const key of ['dataSafetyUrl','privacyPolicyUrl','privacyUrl','downloadUrl' ,'downloadUrl2','sourceUrl','docsUrl']){
  const url=launcher[key]
  if(!url)continue
  assert.equal(new URL(url).protocol,'https:')
  assert(profile.includes('href="'+esc(url)+'"'),launcher.name+' '+key)
  for(const table of readmes)assert(table.includes(']('+url+')'),url)
 }
 assert(profile.includes('id="alternatives"'),launcher.name)
 const matches=rankAlternatives(launcher,data).slice(0,3)
 assert.equal(matches.length,3)
 for(const {candidate} of matches){
  assert(!candidate.archived && candidate.downloadUrl && candidate!==launcher)
  assert(profile.includes('href="launchers/'+slug(candidate)+'/"'),candidate.name)
 }
}
const sample={name:'Original',ads:'present'}
const choices=['present','none','unknown'].map(ads=>({name:ads,ads,downloadUrl:'https://example.org/'}))
assert.equal(rankAlternatives(sample,choices)[0].candidate.ads,'none')
