const {esc,repo}=require('../catalog.js')
module.exports=function history({write,base}){
 const log=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'../api/v1/changelog.json'),'utf8'))
 const entries=log.map((item,i)=>{
  const {recorded,stats,added,removed,changed,snapshot,commit}=item
  const summary=i===log.length-1?'First structured snapshot.':[['Added',added],['Removed',removed],['Changed',changed]].filter(([,rows])=>rows.length).map(([label,rows])=>label+' · '+rows.join(', ')).join('. ')||'Snapshot refreshed.'
  return {recorded,stats,summary,snapshot,commit}
 })
 write('feed.xml','<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>LauncherDB catalog updates</title><link>'+base+'data/</link><description>Changes in the Android launcher comparison dataset</description>'+entries.map(({recorded,summary,snapshot,stats},i)=>`<item><title>${recorded} · ${stats.active} active launchers</title><link>${base}api/v1/${snapshot}</link><guid isPermaLink="false">${snapshot}-${entries.length-i}</guid><description>${esc(summary)}</description></item>`).join('')+'</channel></rss>')
 return `<h2 id="history">Catalog history</h2>
 <p>These are changes in the listings, not market share or release dates. For July through December 2026 we used the last catalog revision on each day with changes. Later snapshots use the date the data was captured. <a href="feed.xml">Subscribe via RSS</a></p>
 <div class="scroll"><table><thead><tr><th>Snapshot</th><th>Active</th><th>Archived</th><th>Open source</th><th>Ad-free</th><th>Foldables</th></tr></thead><tbody>${entries.map(({recorded,stats,snapshot})=>`<tr><th><a href="api/v1/${snapshot}">${recorded}</a></th>${['active','archived','open-source','ad-free','foldables'].map(k=>'<td>'+stats[k]+'</td>').join('')}</tr>`).join('')}</tbody></table></div>
 <p>Feature counts include active launchers only. A listing can change when contributors correct a field or reclassify an app.</p>
 ${entries.slice(0,6).map(({recorded,summary,commit})=>`<details><summary>${recorded} changes</summary><p>${esc(summary)} ${commit?'<a href="'+repo+'/blob/'+commit+'/launchers.json">Source revision</a>':''}</p></details>`).join('')}`
}
