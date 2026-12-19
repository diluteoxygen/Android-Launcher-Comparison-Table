const fs=require('node:fs')
const path=require('node:path')
const {facts,fields,slug,esc,icon,links,value,repo}=require('../catalog.js')
const data=require('../launchers.json')
const {rankAlternatives,cards,method}=require('./alternatives.js')
const base='https://diluteoxygen.github.io/Android-Launcher-Comparison-Table/'
const urls=[]
function write(file,content){
 const target=path.join(__dirname,'..',file)
 fs.mkdirSync(path.dirname(target),{recursive:true})
 fs.writeFileSync(target,content)
}
function page(route,title,description,body,{className='',headerSide=''}={}){
 urls.push(route)
 const prefix='../'.repeat(route.split('/').filter(Boolean).length)
 write(route+'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="${prefix}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · LauncherDB</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${base+route}"><meta property="og:image" content="${base}social.png"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:url" content="${base+route}"><meta property="og:description" content="${esc(description)}"><link rel="stylesheet" href="site.css"><link rel="icon" href="icon.svg"><link rel="alternate" type="application/rss+xml" title="LauncherDB updates" href="feed.xml"></head><body><header><nav><a class="brand" href="./"><img src="icon.svg" width="36" alt="">LauncherDB</a><a href="./#catalog">Launchers</a><a class="end" href="${repo}">GitHub ↗</a></nav></header><main class="page${className?' '+className:''}">${headerSide?`<div class="launcher-page-heading"><div><h1>${esc(title)}</h1><p>${esc(description)}</p></div>${headerSide}</div>`:`<h1>${esc(title)}</h1><p>${esc(description)}</p>`}${body}<p><a href="./#catalog">All launchers</a> · <a href="${repo}/issues/new">Suggest a correction</a> · <a href="./#about">Data and credits</a></p></main></body></html>`)
}
function releaseHistory(l){
 if(!l.releaseDates?.length)return ''
 const label=l.releaseChannel==='Publisher weekly release history'?'Weeks beginning':'Publication dates'
 return `<details><summary>Update history · ${esc(l.releaseChannel)}</summary>
 <p>${label} (UTC) · ${l.releaseDates.map(esc).join(', ')}</p>
 <p>Rated on ${esc(l.frequencyReviewedAt)} using the longer of the median gap and the time since the last release. <a href="${repo}/blob/main/CONTRIBUTING.md#release-frequency">Rating method</a></p></details>`
}
function reviewDetails(l){
 const groups=new Map()
 for(const [key,url] of Object.entries(l.fieldSources||{})){
  if(!groups.has(url))groups.set(url,[])
  groups.get(url).push(fields[key])
 }
 const items=Array.from(groups,([url,names])=>{
  const host=new URL(url).hostname
  return '<li><a href="'+esc(url)+'">'+esc(names.join(', '))+'</a> · '+esc(host)+'</li>'
 })
 const note=l.fieldSources?.fdroid && l.fdroid==='no'
  ?'<p>The main F-Droid index had no entry for this package ID on '+esc(l.reviewedAt)+'. Other IDs and third-party repositories are outside this check.</p>':''
 return items.length?'<h2>Feature sources</h2><ul>'+items.join('')+'</ul>'+note:''
}
function privacyDetails(l){
 const play=l.dataSafetyUrl?'<p><a href="'+esc(l.dataSafetyUrl)+'">Google Play Data safety</a> · '+esc(l.playDisclosure)+'</p>':''
 const note=l.privacyNote?'<p>'+esc(l.privacyNote)+'</p>':''
 return play||note?'<h2>Privacy disclosures</h2>'+play+note:''
}
function sourceDetails(launcher){
 const sources=(launcher.sources||[]).filter(url=>![launcher.downloadUrl,launcher.downloadUrl2,launcher.privacyPolicyUrl,launcher.sourceUrl,launcher.docsUrl].includes(url))
 const links=sources.map(url=>{
  const source=new URL(url)
  if(source.protocol!=='https:')throw Error('Expected an HTTPS source for '+launcher.name)
  let title=source.hostname+source.pathname.replace(/\/$/,'')
  if(source.hostname==='play.google.com'&&source.pathname.endsWith('/details'))title='Google Play'
  else if(source.hostname==='play.google.com'&&source.pathname.endsWith('/datasafety'))title='Google Play Data safety'
  else if(source.hostname==='apt.izzysoft.de')title='IzzyOnDroid'
  else if(source.hostname==='github.com'&&source.pathname.endsWith('/releases'))title='GitHub releases'
  else if(source.hostname==='github.com'&&source.pathname.split('/').length===3)title='GitHub source code'
  else if(source.pathname.endsWith('/docs/user-guide/'))title='Official user guide'
  return '<li><a href="'+esc(source.href)+'">'+esc(title)+'</a></li>'
 })
 const checked=(launcher.verifiedFields||[]).map(field=>fields[field]||({downloadUrl:'Download',privacyPolicyUrl:'Privacy policy'}[field]||field))
 const summary=launcher.verifiedAt&&checked.length
  ?'<p>Sources checked '+esc(launcher.verifiedAt)+' for '+esc(checked.join(', '))+'.</p>'
  :''
 return summary||links.length?'<h2>Sources</h2>'+summary+(links.length?'<ul>'+links.join('')+'</ul>':''):''
}
if(new Set(data.map(slug)).size!==data.length)throw Error('Duplicate launcher URL')
const targets=require('./discovery.js')({data,page,write,base})
for(const l of data){
 if(!fs.existsSync(path.join(__dirname,'..','App Icons',l.icon)))throw Error(l.icon)
 const id=slug(l)
 const matches=rankAlternatives(l,data).slice(0,6)
 const summary=matches.length?`
 <section class="profile-alternatives" id="alternatives" aria-labelledby="alternatives-heading">
  <h2 id="alternatives-heading">Alternatives to ${esc(l.name)}</h2>
  <p>Active launchers that keep similar features or offer improvements.</p>
  <div class="alternative-list">${cards(l,matches.slice(0,3))}</div>
  ${targets.includes(id)?'<a class="alternative-more" href="alternatives/'+id+'/">See all alternatives →</a>':
   matches.length>3?`<details><summary>Show more alternatives</summary><div class="alternative-list">${cards(l,matches.slice(3))}</div></details>`:''}
  <details><summary>How we rank alternatives</summary><p>${method}</p></details>
 </section>`:''
 page('launchers/'+id+'/',l.name,[l.archived?'Archived':'Active',facts(l)].join(' · '),
 `<div class="launcher-profile-grid">
 <section class="launcher-features" aria-labelledby="features-heading">
 <h2 id="features-heading">Features</h2>
${l.store?'<p class="listing-info">'+esc(l.publisher)+' · '+esc(l.store)+'<br><code>'+esc(l.packageId)+'</code></p><p>Listing reviewed '+esc(l.reviewedAt||l.linksCheckedAt)+'. No device testing.</p>':''}
${l.downloadNote?'<p>'+esc(l.downloadNote)+'</p>':''}
 <dl>${Object.keys(fields).map(k=>'<dt>'+fields[k]+'</dt><dd>'+esc(value(l,k))+'</dd>').join('')}</dl>
${l.catalogNote?'<p>'+esc(l.catalogNote)+'</p>':''}${releaseHistory(l)}${privacyDetails(l)}${reviewDetails(l)}${sourceDetails(l)}${require('./evidence.js')(l)}<details><summary>Developer resources</summary><p>Maintainers can submit a correction with a public release link, the affected version and evidence of the feature. Listing a badge is optional and does not imply verification.</p><a href="${repo}/issues/new?template=feature-evidence.yml&amp;title=${encodeURIComponent('[Evidence] '+l.name)}">Submit evidence on GitHub</a><p>README badge</p><img src="badges/${slug(l)}.svg" alt="View features on LauncherDB"><pre>[![LauncherDB](${base}badges/${slug(l)}.svg)](${base}launchers/${slug(l)}/)</pre></details>
 </section>${summary}</div>`,
 {className:'launcher-profile',headerSide:`<div class="launcher-heading-side">${icon(l)}<div class="launcher-heading-actions">
 ${links(l)} <a class="primary" href="./?compare=${id}#catalog">Add to comparison</a>
 ${matches.length?'<a href="launchers/'+id+'/#alternatives">See alternatives ↓</a>':''}
 </div></div>`})
}
write('index.html',fs.readFileSync(path.join(__dirname,'../home.html'),'utf8'))
const locations=['',...urls].map(route=>base+route)
write('sitemap.txt',locations.join('\n')+'\n')
write('sitemap.xml',[
 '<?xml version="1.0" encoding="UTF-8"?>',
 '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
 ...locations.map(url=>'  <url><loc>'+esc(url)+'</loc></url>'),
 '</urlset>',''
].join('\n'))
