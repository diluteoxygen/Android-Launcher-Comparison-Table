const fields={price:'Price',ads:'Ads',customisability:'Customization',widget:'Widgets',code:'Source',materialYou:'Material You',foldable:'Foldables',fdroid:'F-Droid',quickswitch:'QuickSwitch',appDrawerStyle:'App drawer',klwp:'KLWP',landscape:'Landscape',androidVersion:'Android',updateFrequency:'Updates'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const slug=l=>l.name.toLowerCase().replace('æ','ae').replace('µ','micro').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
const label=s=>({none:'No ads',mild:'Mild ads',excessive:'Heavy ads',open:'Open source',closed:'Closed',multi_layout:'Multiple layouts',trialware:'Free trial','❔':'Unknown'}[s]||String(s).replaceAll('_',' ').replace(/^./,c=>c.toUpperCase()))
function value(l,k){
 if(k==='updateFrequency') return l.archived?'Archived':l.updateStatus==='maintenance'?'Maintenance':(['Unknown','Infrequent','Occasional','Regular','Frequent'][l[k]]||'Unknown')
 return label(l[k])
}
const icon=l=>!l.icon?'<span class="fallback" aria-hidden="true">'+esc(l.name[0])+'</span>':'<img loading="lazy" alt="" width="40" height="40" src="App%20Icons/'+encodeURIComponent(l.icon)+'">'
const repo='https://github.com/diluteoxygen/Android-Launcher-Comparison-Table'
const safe=url=>/^https?:\/\//i.test(url)?esc(url):''
const links=l=>[ ['Download',l.downloadUrl],['Privacy report',l.privacyUrl],['Privacy policy',l.privacyPolicyUrl] ].map(([t,u])=>safe(u)?'<a href="'+safe(u)+'">'+t+' ↗</a>':'').join(' ')
if(typeof module!=='undefined')module.exports={fields,esc,slug,label,value,icon,repo,links}
