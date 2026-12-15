const fs=require('node:fs')
const path=require('node:path')
const {fields,slug,esc,icon,links,value,repo}=require('../catalog.js')
const data=require('../launchers.json')
const base='https://diluteoxygen.github.io/Android-Launcher-Comparison-Table/'
const urls=[]
function write(file,content){
 const target=path.join(__dirname,'..',file)
 fs.mkdirSync(path.dirname(target),{recursive:true})
 fs.writeFileSync(target,content)
}
function page(route,title,description,body){
 urls.push(route)
 const prefix='../'.repeat(route.split('/').filter(Boolean).length)
 write(route+'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="${prefix}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · LauncherDB</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${base+route}"><meta property="og:image" content="${base}social.png"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:url" content="${base+route}"><meta property="og:description" content="${esc(description)}"><link rel="stylesheet" href="site.css"><link rel="icon" href="icon.svg"><link rel="alternate" type="application/rss+xml" title="LauncherDB updates" href="feed.xml"></head><body><header><nav><a class="brand" href="./"><img src="icon.svg" width="36" alt="">LauncherDB</a><a href="./#catalog">Launchers</a><a class="end" href="${repo}">GitHub ↗</a></nav></header><main class="page"><h1>${esc(title)}</h1><p>${esc(description)}</p>${body}<p><a href="./#catalog">All launchers</a> · <a href="${repo}/issues/new">Suggest a correction</a> · <a href="./#about">Data and credits</a></p></main></body></html>`)
}
if(new Set(data.map(slug)).size!==data.length)throw Error('Duplicate launcher URL')
const targets=require('./discovery.js')({data,page,write,base})
for(const l of data){
 if(!fs.existsSync(path.join(__dirname,'..','App Icons',l.icon)))throw Error(l.icon)
 page('launchers/'+slug(l)+'/',l.name,[l.archived?'Archived':'Active',value(l,'price'),value(l,'ads'),value(l,'customisability')+' customization'].join(' · '),
 `<div class="actions">${icon(l)} ${links(l)} <a class="primary" href="./?compare=${slug(l)}#catalog">Add to comparison</a></div><dl>${Object.keys(fields).map(k=>'<dt>'+fields[k]+'</dt><dd>'+esc(value(l,k))+'</dd>').join('')}</dl>
 ${targets.includes(slug(l))?'<a href="alternatives/'+slug(l)+'/">Find alternatives →</a>':''}
 ${require('./evidence.js')(l)}<details><summary>Developer resources</summary><p>Maintainers can submit a correction with a public release link, the affected version and evidence of the feature. Listing a badge is optional and does not imply verification.</p><a href="${repo}/issues/new?template=feature-evidence.yml&amp;title=${encodeURIComponent('[Evidence] '+l.name)}">Submit evidence on GitHub</a><p>README badge</p><img src="badges/${slug(l)}.svg" alt="View features on LauncherDB"><pre>[![LauncherDB](${base}badges/${slug(l)}.svg)](${base}launchers/${slug(l)}/)</pre></details>`)
}
write('index.html',fs.readFileSync(path.join(__dirname,'../home.html'),'utf8'))
write('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...urls].map(r=>'<url><loc>'+base+r+'</loc></url>').join('')+'</urlset>')
