const $=id=>document.getElementById(id)
const dialog=document.querySelector('dialog'),tray=document.querySelector('aside')
const mobile=matchMedia('(max-width:740px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
let data=[],selected=[],saved=[],view,reverse=false,timer,shown=[]
const params=new URLSearchParams(location.search)
const filters={price:'Price',custom:'Customization',code:'Source',ads:'Ads',widget:'Widgets',materialYou:'Material You',foldable:'Foldables',fdroid:'F-Droid',quickswitch:'QuickSwitch',landscape:'Landscape',klwp:'KLWP',appDrawerStyle:'App drawer'}
const key=k=>k==='custom'?'customisability':k
const active=l=>!l.archived
const find=id=>data.find(l=>slug(l)===id)
function notify(message){clearTimeout(timer);$('notice').textContent=message;timer=setTimeout(()=>$('notice').textContent='',2600)}
function sync(){history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash)}
function modal(title,html,narrow=true){
 dialog.style.translate=''
 $('title').textContent=title
 $('content').innerHTML=html
 dialog.classList.toggle('narrow',narrow)
 dialog.setAttribute('aria-labelledby','title')
 dialog.showModal()
 dialog.scrollTop=0
}
function exit(el,ms,done){
 if(reduce.matches)return done()
 el.getAnimations().forEach(a=>a.cancel())
 const a=el.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 9px'}],{duration:ms,easing:'ease-in'})
 a.id='dismiss';a.onfinish=done
}
function closeSheet(){
 if(!dialog.open)return
 const style=getComputedStyle(dialog)
 const from={opacity:style.opacity,translate:style.translate}
 dialog.getAnimations().forEach(a=>a.cancel())
 if(reduce.matches)return dialog.close()
 const animation=dialog.animate([from,{opacity:0,translate:'0 '+(Math.max(0,offset)+12)+'px'}],{duration:150,easing:'ease-in'})
 animation.onfinish=()=>dialog.close()
}
$('close').onclick=closeSheet
dialog.oncancel=e=>{e.preventDefault();closeSheet()}
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)closeSheet()}}
$('guide').onclick=()=>modal('What’s a launcher?','<p>A launcher controls your Android home screen, app drawer and shortcuts. You can try another one without removing your original home screen.</p><p>Start with Basic for a familiar layout. Check widget support and the minimum Android version before installing. To switch back, look for the default Home app in Android settings.</p><a class="primary" href="?custom=basic#catalog">Browse basic launchers</a>')
const identity=l=>'<a class="identity" href="launchers/'+slug(l)+'/">'+icon(l)+esc(l.name)+(l.archived?' (archived)':'')+'</a>'
function row(l,card){
 const id=slug(l)
 const save='<button data-save="'+id+'" aria-label="Save '+esc(l.name)+'" aria-pressed="'+saved.includes(id)+'">'+(saved.includes(id)?'★':'☆')+'</button>'
 const box='<input type="checkbox" aria-label="Compare '+esc(l.name)+'" data-pick="'+id+'" '+(selected.includes(id)?'checked':'')+'>'
 if(card)return '<article><div class="row">'+identity(l)+save+'</div><dl>'+Object.keys(fields).slice(0,6).map(k=>'<dt>'+fields[k]+'</dt><dd>'+esc(value(l,k))+'</dd>').join('')+'</dl><label>'+box+' Compare</label></article>'
 return '<tr><td><div class="row"><label>'+box+'</label>'+identity(l)+save+'</div></td>'+Object.keys(fields).map(k=>'<td>'+esc(value(l,k))+'</td>').join('')+'<td>'+links(l)+'</td></tr>'
}
function setParam(k,v){if(v)params.set(k,v);else params.delete(k)}
function searchableName(name){
 return name.toLowerCase().replaceAll('æ','ae')
}
function render(){
 const cards=view?view==='cards':mobile.matches
 const search=searchableName((params.get('search')||'').trim())
 const keys=Object.keys(filters).filter(k=>params.get(k))
 const sort=$('sort').value
 shown=data.filter(l=>(active(l)||params.has('archived'))&&(!params.has('saved')||saved.includes(slug(l)))&&(!params.has('list')||params.get('list').split(',').includes(slug(l)))&&searchableName(l.name).includes(search)&&keys.every(k=>l[key(k)]===params.get(k)))
 shown.sort((a,b)=>(reverse?-1:1)*((sort==='updateFrequency'?b[sort]-a[sort]:String(a[sort]).localeCompare(String(b[sort])))||a.name.localeCompare(b.name)))
 $('total').textContent=shown.length+' launcher'+(shown.length===1?'':'s')
 $('filter').textContent='Filters'+(keys.length+Number(params.has('archived'))?' ('+(keys.length+Number(params.has('archived')))+')':'')
 $('chips').innerHTML=keys.concat(params.has('archived')?['archived']:[],params.has('list')?['list']:[]).map(k=>'<button data-remove="'+k+'">'+(k==='list'?'Shared shortlist':k==='archived'?'Include archived':filters[k]+' · '+esc(label(params.get(k))))+' ×</button>').join('')
 $('saved').setAttribute('aria-pressed',params.has('saved'))
 $('cards').setAttribute('aria-pressed',cards)
 $('table').setAttribute('aria-pressed',!cards)
 const rows=shown.map(l=>row(l,cards)).join('')
 $('results').innerHTML=!rows?'<p>No matches. Try fewer filters or a different name.</p><button id="reset">Show all active launchers</button>':cards?'<div class="grid">'+rows+'</div>':'<div class="scroll" tabindex="0"><table><thead><tr>'+Object.entries({name:'Launcher',...fields}).map(([k,t])=>'<th><button data-sort="'+k+'">'+t+(sort===k?(reverse?' ↓':' ↑'):'')+'</button></th>').join('')+'<th>Links</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
 sync()
}
function refreshTray(){
 tray.getAnimations().forEach(a=>{if(a.id==='dismiss')a.cancel()})
 if(selected.length)tray.hidden=false
 else if(!tray.hidden)exit(tray,140,()=>tray.hidden=true)
 $('count').textContent=selected.length+' selected'
 $('compare').disabled=selected.length<2
 setParam('compare',selected.join(','));sync()
}
$('results').onchange=e=>{
 const id=e.target.dataset.pick
 if(!id)return
 if(e.target.checked&&selected.length===4){e.target.checked=false;return notify('Choose up to four launchers')}
 selected=e.target.checked?[...selected,id]:selected.filter(x=>x!==id)
 refreshTray()
}
$('results').onclick=e=>{
 const {save,sort}=e.target.dataset
 if(save){
 saved=saved.includes(save)?saved.filter(x=>x!==save):[...saved,save]
 try{localStorage.setItem('launcherdb-saved',JSON.stringify(saved))}catch{notify('Saved for this visit only')}
 if(params.has('saved'))render()
 else{e.target.setAttribute('aria-pressed',saved.includes(save));e.target.textContent=saved.includes(save)?'★':'☆'}
 }
 if(sort){reverse=$('sort').value===sort&&!reverse;$('sort').value=sort;render()}
 if(e.target.id==='reset'){location.href='./#catalog'}
}
$('clear').onclick=()=>{selected=[];refreshTray();render()}
$('chips').onclick=e=>{if(e.target.dataset.remove){params.delete(e.target.dataset.remove);render()}}
$('filter').onclick=()=>{
 modal('Filter launchers','<form>'+Object.entries(filters).map(([k,t])=>'<label>'+t+'<select name="'+k+'"><option value="">Any</option>'+[...new Set(data.map(l=>l[key(k)]))].map(v=>'<option value="'+esc(v)+'" '+(params.get(k)===v?'selected':'')+'>'+esc(label(v))+'</option>').join('')+'</select></label>').join('')+'<label><input name="archived" type="checkbox" '+(params.has('archived')?'checked':'')+'>Include archived</label><div class="actions"><button type="button" id="resetFilters">Clear filters</button><button class="primary">Apply filters</button></div></form>')
 const form=dialog.querySelector('form')
 $('resetFilters').onclick=()=>{for(const s of form.querySelectorAll('select'))s.value='';form.elements.archived.checked=false}
 form.onsubmit=e=>{e.preventDefault();for(const k of [...Object.keys(filters),'archived'])setParam(k,new FormData(form).get(k));render();closeSheet()}
}
async function copy(text,button){try{await navigator.clipboard.writeText(text);const old=button.textContent;button.textContent='Copied';setTimeout(()=>button.textContent=old,1600)}catch{prompt('Copy this text',text)}}
$('share').onclick=()=>shareResults()
$('compare').onclick=()=>{
 const list=selected.map(find)
 modal('Compare launchers','<div class="scroll"><table><thead><tr><th>Feature</th>'+list.map(l=>'<th>'+identity(l)+'</th>').join('')+'</tr></thead><tbody>'+Object.keys(fields).map(k=>'<tr '+(new Set(list.map(l=>value(l,k))).size===1?'class="same"':'')+'><th>'+fields[k]+'</th>'+list.map(l=>'<td>'+esc(value(l,k))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><label><input type="checkbox" id="diff">Only differences</label><div class="actions"><button id="copy">Copy comparison link</button><button id="image">Save image</button><button id="embed">Copy embed</button></div>',false)
 $('diff').onchange=e=>dialog.querySelectorAll('.same').forEach(tr=>tr.hidden=e.target.checked)
 $('image').onclick=()=>saveImage(list)
 $('embed').onclick=()=>copy('<iframe title="LauncherDB comparison" loading="lazy" width="100%" height="540" src="'+location.origin+location.pathname+'embed.html?compare='+selected.join(',')+'"></iframe>',$('embed'))
 $('copy').onclick=()=>copy(location.href,$('copy'))
}
$('search').oninput=e=>{setParam('search',e.target.value);render()}
$('sort').onchange=()=>{reverse=false;render()}
$('saved').onclick=()=>{setParam('saved',params.has('saved')?'':'1');render()}
for(const id of ['cards','table'])$(id).onclick=()=>{view=id;render()}
mobile.onchange=render
fetch('launchers.json').then(r=>r.json()).then(rows=>{
 data=rows
 try{saved=JSON.parse(localStorage.getItem('launcherdb-saved')||'[]').filter(find)}catch{}
 for(const k of ['price','custom'])if(params.has(k))params.set(k,params.get(k).toLowerCase().replaceAll(' ','_'))

 $('search').value=params.get('search')||''
 if((params.get('compare')||'').split(',').some(id=>find(id)?.archived))params.set('archived','on')
 for(const [k,v] of Object.entries(fields))if(!['price','updateFrequency'].includes(k))$('sort').add(new Option(v,k))
 selected=[...new Set((params.get('compare')||'').split(',').filter(find))].slice(0,4)
 render();refreshTray()
 if(selected.length>1)$('compare').click()
}).catch(()=>{$('results').textContent='Could not load the catalog. Reload to retry.'})
function shareResults(){
 const url=new URL(location.href)
 if(params.has('saved')){
  url.searchParams.delete('saved')
  url.searchParams.set('list',shown.map(slug).join(','))
 }
 copy(url.href,$('share'))
}
$('finder').onclick=e=>{
 e.preventDefault()
 const choices={code:['Open source','open'],ads:['No ads','none'],widget:['Home screen widgets','yes'],materialYou:['Material You colors','yes'],foldable:['Foldable or tablet support','yes'],fdroid:['Available on F-Droid','yes'],quickswitch:['QuickSwitch','yes']}
 modal('What do you need?', '<p>Pick your must-haves. Only active launchers with confirmed matches are included.</p><form>'+Object.entries(choices).map(([k,[text,v]])=>'<label><input type="checkbox" name="'+k+'" value="'+v+'">'+text+'</label>').join('')+'<div class="actions"><button class="primary" id="matches"></button></div></form>')
 const form=dialog.querySelector('form')
 function update(){
 const count=data.filter(l=>active(l)&&[...new FormData(form)].every(([k,v])=>l[k]===v)).length
 $('matches').textContent=count?'Show '+count+' matching launcher'+(count===1?'':'s'):'No matches · try fewer features'
 $('matches').disabled=!count
 }
 update();form.onchange=update
 form.onsubmit=event=>{
 event.preventDefault()
 for(const k of [...params.keys()])if(k!=='compare')params.delete(k)
 for(const [k,v] of new FormData(form))params.set(k,v)
 $('search').value='';render();dialog.close();$('catalog').scrollIntoView()
 }
}
function saveImage(list){
 const canvas=document.createElement('canvas')
 canvas.width=1440;canvas.height=1020
 const c=canvas.getContext('2d')
 c.fillStyle='#f8faf8';c.fillRect(0,0,1440,1020)
 function text(t,x,y,size,width,color='#153c36'){
 c.font='600 '+size+'px system-ui';c.fillStyle=color;c.fillText(t,x,y,width)
 }
 text('LauncherDB',44,72,48,540)
 const width=1100/list.length
 list.forEach((l,i)=>text(l.name,300+i*width,150,29,width-12))
 Object.keys(fields).forEach((k,i)=>{
 const y=205+i*53
 c.fillStyle='#dae5df';c.fillRect(44,y-35,1352,1)
 text(fields[k],44,y,24,240,'#48685f')
 list.forEach((l,j)=>text(value(l,k),300+j*width,y,24,width-12))
 })
 text(location.origin+location.pathname,44,985,24,1350,'#006b57')
 const a=document.createElement('a');a.download='LauncherDB.png';a.href=canvas.toDataURL();a.click()
}

// The sheet header owns the drag. Form content keeps native scrolling.
const handle=dialog.querySelector('.line')
let drag,frame,velocity=0,offset=0
function position(y){
 offset=y
 dialog.style.translate='0 '+y+'px'
}
function settle(){
 let last=performance.now()
 function step(now){
  const dt=Math.min(0.025,(now-last)/1000)
  last=now
  velocity+=(-460*offset-39*velocity)*dt
  position(offset+velocity*dt)
  if(Math.abs(offset)<0.4&&Math.abs(velocity)<6){position(0);velocity=0;return}
  frame=requestAnimationFrame(step)
 }
 frame=requestAnimationFrame(step)
}
handle.onpointerdown=e=>{
 if(!mobile.matches||reduce.matches||!dialog.classList.contains('narrow')||e.target.closest('button')||!e.isPrimary)return
 cancelAnimationFrame(frame)
 const current=parseFloat(getComputedStyle(dialog).translate.split(' ')[1])||0
 dialog.getAnimations().forEach(a=>a.cancel())
 position(current)
 handle.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,y:e.clientY,time:e.timeStamp}
}
handle.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const dy=e.clientY-drag.y
 const next=offset+dy
 const y=next<0?Math.max(-12,offset+dy*.18):next
 velocity=(y-offset)*1000/Math.max(8,e.timeStamp-drag.time)
 position(y);drag.y=e.clientY;drag.time=e.timeStamp
}
handle.onpointerup=handle.onpointercancel=e=>{
 if(drag?.id!==e.pointerId)return
 if(e.timeStamp-drag.time>80)velocity=0
 drag=null
 if(e.type==='pointerup'&&offset+velocity*.12>dialog.clientHeight*.26)closeSheet()
 else settle()
}
dialog.onclose=()=>{cancelAnimationFrame(frame);drag=null;offset=velocity=0;dialog.style.translate=''}
