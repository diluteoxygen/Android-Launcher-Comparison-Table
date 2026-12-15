// Build a portable data-only directory outside the site. No registry credentials needed.
const path=require('node:path')
const fs=require('node:fs')
const root=path.resolve(__dirname,'..')
const out=path.resolve(process.argv[2]||path.join(root,'../launcherdb-data'))
const [entry]=require('../api/v1/changelog.json')
const version='1.0.0-snapshot.'+entry.recorded.replaceAll('-','')+'.h'+entry.sha256.slice(0,10)
const url='https://github.com/diluteoxygen/Android-Launcher-Comparison-Table'
const title='LauncherDB Android launcher comparison'
const description='Community-reported Android launcher features, pricing, ads, source availability and device support.'
fs.mkdirSync(out,{recursive:true})
if(fs.readdirSync(out).length)throw Error('Choose an empty output directory')
for(const file of ['launchers.json','launchers.csv','statistics.json'])fs.copyFileSync(path.join(root,'api/v1',file),path.join(out,file))
fs.copyFileSync(path.join(root,'LICENSE'),path.join(out,'LICENSE'))
const save=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2)+'\n')
save('package.json',{name:'launcherdb-data',version,description,main:'launchers.json',files:['launchers.json','launchers.csv','statistics.json'],license:'GPL-3.0-only',repository:{type:'git',url:'git+'+url+'.git'},keywords:['android','launcherdb','dataset','android-launcher']})
fs.writeFileSync(path.join(out,'README.md'),`---
license: gpl-3.0
language: [en]
tags: [android, launcherdb, mobile]
configs:
  - config_name: default
    data_files:
      - split: train
        path: launchers.json
---

# ${title}

${description} Snapshot ${entry.recorded} contains ${entry.stats.total} entries, including ${entry.stats.active} active and ${entry.stats.archived} archived. Maintained by diluteoxygen, based on Grabstertv’s original comparison. [Source and field definitions](${url}) · [Version history](https://diluteoxygen.github.io/Android-Launcher-Comparison-Table/data/#history).

One row per launcher. Filter archived=false for active entries. For feature flags, yes and no are explicit results. Partial, unknown and not_tested are distinct. Update frequency is a community rating, not a date. The icon field references upstream filenames. No icons, APKs, personal usage data or tracker measurements are included. Download and privacy URLs can change. This catalog is not a representative sample of market share.

The JSON array is authoritative. The CSV uses empty cells for nulls and may escape spreadsheet formulas. In Node.js use require('launcherdb-data') after installation. For a stable citation, use the [snapshot](https://diluteoxygen.github.io/Android-Launcher-Comparison-Table/api/v1/${entry.snapshot}). SHA-256 of compact JSON.stringify output is ${entry.sha256}.
`)
