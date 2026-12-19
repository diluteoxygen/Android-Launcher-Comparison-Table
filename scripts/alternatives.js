const {facts,fields,slug,esc,icon,value}=require('../catalog.js')

const categories={Handwriting:'Search',Search:'Handwriting',Focus:'Text',Text:'Focus',Tiles:'Desktop',Desktop:'Tiles','E-ink':'Text',Keypad:'Accessibility',Folders:'Categories',Categories:'Folders','Stock & grid':'Customization',Customization:'Stock & grid'}
const support={no:0,partial:1,yes:2}
const criteria=[
 {key:'customisability',weight:5},
 {key:'appDrawerStyle',weight:4},
 {key:'ads',weight:5,order:{excessive:0,present:1,mild:1,none:2}},
 {key:'price',weight:2,order:{paid:0,trialware:0,freemium:0,free:1}},
 {key:'code',weight:2,order:{closed:0,partial:1,open:2}},
 ...['widget','materialYou','foldable','landscape','fdroid','quickswitch','klwp'].map(key=>({
  key,weight:{widget:3,foldable:3,quickswitch:4}[key]||2,order:support,feature:true
 }))
]
const deviceRestrictions={
 'oneui-home':{text:'For Samsung Galaxy devices',source:'https://galaxystore.samsung.com/detail/com.sec.android.app.launcher'},
 'orbit-dash':{text:'Designed for landscape Android car head units',source:'https://github.com/fahaad1/Accord-Earth-Launcher'}
}
const missing=new Set([undefined,null,'','unknown','not_tested'])

function assess(original,candidate){
 const result={candidate,score:0,keeps:[],gains:[],tradeoffs:[],unconfirmed:[]}
 if(original.category && original.category===candidate.category){
  result.score+=18
  result.sharedCategory=original.category
 }else if(categories[original.category]===candidate.category && candidate.category){
  result.score+=5
 }
 if(original.ads!=='none' && candidate.ads==='none')result.score+=original.ads==='unknown'?2:6
 for(const {key,weight,order,feature} of criteria){
  const before=original[key],after=candidate[key]
  if(missing.has(before))continue
  if(missing.has(after)){
   if(!feature||before!=='no'){
    result.unconfirmed.push(fields[key])
    result.score-=weight
   }
   continue
  }

  if(key==='ads' && before!==after && (before==='present'||after==='present') && ![before,after].includes('none')){
   result.unconfirmed.push('Relative ad frequency')
   continue
  }
  const difference=order&&Object.hasOwn(order,before)&&Object.hasOwn(order,after)
   ?Math.sign(order[after]-order[before]):0
  const same=before===after
  const change={key,before:value(original,key),after:value(candidate,key)}
  if(same){
   if(!feature||before!=='no'){
    result.score+=weight
    result.keeps.push(key)
   }
  }else if(difference>0){
   result.gains.push(change)
   // Keeping an existing capability counts more than adding a feature the original lacks.
   result.score+=feature&&before==='no'?weight/2:weight*1.5
  }else{
   result.tradeoffs.push(change)
   result.score-=weight*(difference<0?2:1)
  }
 }

 const androidVersion=launcher=>Number.parseFloat(launcher.androidVersion)
 const before=androidVersion(original),after=androidVersion(candidate)
 if(Number.isFinite(before)){
  if(!Number.isFinite(after)||(candidate.androidVersion!==original.androidVersion&&candidate.androidVersion.includes('('))){
   result.unconfirmed.push('Android compatibility')
   result.score-=2
  }else if(after>before){
   result.tradeoffs.push({key:'androidVersion',before:original.androidVersion,after:candidate.androidVersion})
   result.score-=Math.min(8,2*(after-before))
  }
 }
 const restriction=deviceRestrictions[slug(candidate)] || (['foldspace-foldable-launcher','l9'].includes(slug(candidate)) && {text:candidate.downloadNote,source:candidate.downloadUrl})
 if(restriction){
  result.deviceRestriction=restriction
  result.score-=8
 }
 return result
}

function rankAlternatives(original,launchers){
 return launchers.filter(candidate=>!candidate.archived&&candidate.downloadUrl&&slug(candidate)!==slug(original))
  .map(candidate=>assess(original,candidate))
  .sort((a,b)=>b.score-a.score||a.tradeoffs.length-b.tradeoffs.length||
   a.unconfirmed.length-b.unconfirmed.length||a.candidate.name.localeCompare(b.candidate.name,'en'))
}

function cards(original,matches){
 const changes=items=>items.map(({key,before,after})=>esc(fields[key]+': '+before+' → '+after)).join(' · ')
 return matches.map(({candidate,sharedCategory,keeps,gains,tradeoffs,unconfirmed,deviceRestriction})=>`
 <article class="alternative-card">
  <h3><a class="identity" href="launchers/${slug(candidate)}/">${icon(candidate)}${esc(candidate.name)}</a></h3>
  <p class="alternative-facts">${esc(facts(candidate))}</p>
  <dl class="alternative-reasons">
   ${sharedCategory?'<div><dt>Similar use</dt><dd>'+esc(sharedCategory)+'</dd></div>':''}
   ${keeps.length?`<div><dt>Keeps</dt><dd>${keeps.map(key=>fields[key]).join(' · ')}</dd></div>`:''}
   ${gains.length?`<div class="alternative-gains"><dt>Improvements</dt><dd>${changes(gains)}</dd></div>`:''}
   ${tradeoffs.length?`<div><dt>Trade-offs</dt><dd>${changes(tradeoffs)}</dd></div>`:''}
   ${deviceRestriction?`<div><dt>Device availability</dt><dd><a href="${deviceRestriction.source}">${deviceRestriction.text}</a></dd></div>`:''}
   ${unconfirmed.length?`<div><dt>Unconfirmed</dt><dd>${unconfirmed.join(' · ')}</dd></div>`:''}
  </dl>
  <a class="alternative-compare" href="./?compare=${slug(original)},${slug(candidate)}#catalog">Compare with ${esc(original.name)} →</a>
 </article>`).join('').replace(/[ \t]+$/gm,'')
}

const method='Ranked by use case, similar customization and drawer style, retained features, and improvements like fewer ads. Higher Android requirements and known device restrictions count as trade-offs. Matches are based on catalog data and haven’t been tested on your device.'

module.exports={rankAlternatives,cards,method}
