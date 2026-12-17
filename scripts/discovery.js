const {facts,fields,slug,esc,icon,links,value,repo}=require('../catalog.js')
const {rankAlternatives,cards,method}=require('./alternatives.js')
module.exports=function discover({data,page,write,base}){
 const live=data.filter(l=>!l.archived)
 const byId=id=>live.find(l=>slug(l)===id)
 const profile=l=>`<a class="identity" href="launchers/${slug(l)}/">${icon(l)}${esc(l.name)}</a>`
 const card=(l,extra='')=>`<article>${profile(l)}<p>${esc(facts(l))}</p>${extra}</article>`
 const sets=[
 ['open-source','Open-source launchers','code','open','Only fully open entries qualify. Source availability alone does not establish privacy.'],
 ['ad-free','Launchers without ads','ads','none','Free and paid options are included. Check the price separately if you want to avoid upgrades.'],
 ['foldables','Launchers for foldables and tablets','foldable','yes','Partial support is excluded. Check your device’s cover display and unfolded layout before switching.'],
 ['quickswitch','QuickSwitch compatibility','quickswitch','yes','Only confirmed entries are listed. Check the launcher build and Android version before installation.'],
 ['fdroid','Launchers on F-Droid','fdroid','yes','Use this list to find launchers distributed through F-Droid. Other download links may point to the publisher.'],
 ['material-you','Material You launchers','materialYou','yes','These launchers support Android’s wallpaper-based colors. Actual color options vary by version.']]
 const stats={total:data.length,active:live.length,archived:data.length-live.length}
 require('./guide.js')({data,page,profile})
 page('launchers/','All Android launchers','Browse '+live.length+' current listings and '+(data.length-live.length)+' archived launchers.',
  [false,true].map(archived=>'<h2>'+(archived?'Archived':'Current listings')+'</h2><ul class="launcher-index">'+data.filter(l=>l.archived===archived).map(l=>'<li><a href="launchers/'+slug(l)+'/">'+esc(l.name)+'</a></li>').join('')+'</ul>').join(''))
 let directory='<a href="best/open-source-widgets/">Open-source launchers with widgets and no ads</a><a href="launchers/">All launcher profiles</a>'
 for(const [path,title,k,v,note] of sets){
  const list=live.filter(l=>l[k]===v)
  stats[path]=list.length
  const url='best/'+path+'/'
  directory+=`<a href="${url}">${title} (${list.length})</a>`
  page(url,title,list.length+' active matches. '+note,`<a class="primary" href="./?${k}=${v}#catalog">Refine these results</a><p>Alphabetical, based on community reports.</p><div class="grid">${list.map(l=>card(l)).join('')}</div>`)
 }
 const pairs=['nova-launcher lawnchair-15-beta','niagara-launcher smart-launcher-6','nova-launcher smart-launcher-6','lawnchair-15-beta kvaesitso','kiss-launcher olauncher','niagara-launcher olauncher','microsoft-launcher nova-launcher','fossify-launcher lawnchair-15-beta']
 let comparisons=''
 for(const pair of pairs){
  const [a,b]=pair.split(' ').map(byId)
  if(!a||!b)continue
  const url='compare/'+pair.replace(' ','-vs-')+'/'
  const title=a.name+' vs '+b.name
  const keys=Object.keys(fields)
  const different=keys.filter(k=>value(a,k)!==value(b,k))
  comparisons+=`<a href="${url}">${esc(title)}</a>`
  page(url,title,different.length+' of '+keys.length+' fields differ. '+(different.length?'Start with '+different.slice(0,3).map(k=>fields[k].toLowerCase()).join(', ')+'.':'Check both profiles for download options.'),
   `<div class="scroll"><table><thead><tr><th>Feature</th><th>${profile(a)}</th><th>${profile(b)}</th></tr></thead><tbody>${[...different,...keys.filter(k=>!different.includes(k))].map(k=>'<tr><th>'+fields[k]+'</th><td>'+esc(value(a,k))+'</td><td>'+esc(value(b,k))+'</td></tr>').join('')}</tbody></table></div><p><a class="primary" href="./?compare=${slug(a)},${slug(b)}#catalog">Compare, share or embed</a></p>`)
 }
 const targets=[...new Set(pairs.join(' ').split(' '))].map(byId).filter(Boolean)
 let alternatives=''
 for(const l of targets){
  const url='alternatives/'+slug(l)+'/'
  alternatives+='<a href="'+url+'">'+esc(l.name)+' alternatives</a>'
  const matches=rankAlternatives(l,live).slice(0,6)
  page(url,l.name+' alternatives',
   'Compare active launchers that offer similar features or improvements, with the trade-offs shown for each.',
   `<div class="alternative-list standalone-alternatives">${cards(l,matches)}</div>
    <details><summary>How we rank alternatives</summary><p>${method}</p></details>`,
   {className:'alternatives-page',headerSide:`<div class="launcher-heading-side alternatives-heading-side">
    <div><span>Replacing</span>${profile(l)}</div>
    <p>${esc(facts(l))}</p>
   </div>`})

 }
 page('explore/','Explore LauncherDB','Browse by feature, compare two launchers or find a replacement.',`<div class="grid"><article><h2>By feature</h2>${directory}</article><article><h2>Head to head</h2>${comparisons}</article><article><h2>Alternatives</h2>${alternatives}</article></div>`)
 require('./snapshot.js')({data,stats,write})
 const json=(file,obj)=>write('api/v1/'+file+'.json',JSON.stringify(obj,null,2)+'\n')
 json('launchers',data);json('archived',data.filter(l=>l.archived));json('open-source',live.filter(l=>l.code==='open'));json('statistics',stats)
 const columns=[...new Set(data.flatMap(l=>Object.keys(l)))]
 const quote=s=>'"'+String(s??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"'
 write('api/v1/launchers.csv',[columns,...data.map(l=>columns.map(k=>Array.isArray(l[k])?l[k].join(' '):k==='fieldSources'&&l[k]?JSON.stringify(l[k]):l[k]))].map(row=>row.map(quote).join(',')).join('\n')+'\n')
 const dataset={'@context':'https://schema.org','@type':'Dataset',name:'LauncherDB Android launcher comparison',description:'Community reports of Android launcher features, pricing and availability.',url:base+'data/',license:repo+'/blob/main/LICENSE',creator:{'@type':'Person',name:'diluteoxygen'},distribution:['json','csv'].map(ext=>({'@type':'DataDownload',encodingFormat:ext==='json'?'application/json':'text/csv',contentUrl:base+'api/v1/launchers.'+ext}))}
 page('data/','State of Android launchers',data.length+' entries, including '+live.length+' active and '+stats.archived+' archived. Counts describe this catalog, not the whole Android market.',
 `<script type="application/ld+json">${JSON.stringify(dataset)}</script><h2>Among active launchers</h2><dl>${sets.map(([path,title])=>'<dt><a href="best/'+path+'/">'+title+'</a></dt><dd>'+stats[path]+' of '+live.length+' ('+Math.round(100*stats[path]/live.length)+'%)</dd>').join('')}</dl><p>Only confirmed matches count toward each total. Partial, unknown and untested entries remain in the denominator. Categories overlap.</p>${require('./history.js')({write,base})}<h2>Download the data</h2><p>Maintained by diluteoxygen, based on the original comparison by Grabstertv. <a href="LICENSE">GPL-3.0</a> · <a href="${repo}/commits/main/launchers.json">Revision history</a></p>${['launchers.csv','launchers.json','open-source.json','archived.json','statistics.json','changelog.json'].map(file=>'<a class="file" href="api/v1/'+file+'">api/v1/'+file+'</a>').join('')}<p>Open-source results cover active entries only. The full catalog includes archived launchers.</p>`)
 for(const l of data){
  const name=esc(l.name)
  write('badges/'+slug(l)+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="216" height="28" role="img" aria-label="${name} on LauncherDB"><rect width="216" height="28" rx="6" fill="#103932"/><g fill="white" font-family="sans-serif" font-size="12"><text x="10" y="18">LauncherDB</text><text x="100" y="18" fill="#acedd5">View features ↗</text></g></svg>`)
 }
 return targets.map(slug)
}
