const {fields,esc,slug}=require('../catalog.js')
const data=require('../launchers.json')
const reviews=require('../evidence.json')
const seen=new Set()
for(const r of reviews){
 const l=data.find(l=>slug(l)===r.launcher)
 const id=r.launcher+'/'+r.field
 if(!l||!Object.hasOwn(fields,r.field)||l[r.field]!==r.value||seen.has(id)||
    ![r.reviewer,r.version,r.publisher].every(s=>typeof s==='string'&&s.trim())||
    !/^\d{4}-\d{2}-\d{2}$/.test(r.date)||new Date(r.date).toISOString().slice(0,10)!==r.date||
    ![r.evidence,r.identity].every(s=>new URL(s).protocol==='https:'))throw Error('Invalid or stale field review: '+id)
 seen.add(id)
}
module.exports=l=>{
 const list=reviews.filter(r=>r.launcher===slug(l))
 return list.length?'<h2>Developer-confirmed fields</h2>'+list.map(r=>`<p>${fields[r.field]} · <a href="${esc(r.evidence)}">${esc(r.version)}</a> · <a href="${esc(r.identity)}">${esc(r.publisher)}</a> · reviewed by ${esc(r.reviewer)} on ${r.date}</p>`).join(''):''
}
