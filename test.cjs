const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
require('./data.js')
require('./art.js')
require('./map.js')
const {demo,validate,aggregate,search,graph}=MetroData
const {render,themes}=GitMetro
test('portrait posters retain the stations and the twelve displayed totals across all themes',()=>{
  const masked=MetroData.snapshot(demo,true)
  const year=GitMetro.yearStats(masked)
  assert.equal(year.total,781)
  assert.equal(year.months,12)
  assert.equal(year.peak.index,9)
  assert.deepEqual(year.routes.map(r=>r.total),[283,178,137,112,71])
  for(const key of Object.keys(themes)){
    const svg=GitMetro.poster(masked,key)
    assert.match(svg,/width="1080" height="1440"/)
    assert.ok(svg.includes(MetroArt[key].src)&&svg.includes(MetroArt[key].author))
    assert.doesNotMatch(svg,/kairo|orbit-ui|sprout|TypeScript|<animateMotion|href="(?!data:image\/jpeg;base64,)/)
    assert.match(svg,/project-05/)
    assert.deepEqual(svg.match(/data-stop="[\d-]+"/g),render(masked,key,false).match(/data-stop="[\d-]+"/g))
    const counts=attr=>[...svg.matchAll(new RegExp('data-'+attr+'="\\d+" data-count="(\\d+)"','g'))].map(m=>Number(m[1]))
    assert.deepEqual(counts('month'),year.periods.map(p=>p.total))
    assert.deepEqual(counts('route'),year.routes.map(r=>r.total))
    if(key==='summer')assert.ok(svg.includes(MetroArt.summer.foliage.src)&&svg.includes('Teame01')&&svg.includes('CC BY-SA 4.0'))
    const unmasked=GitMetro.poster(demo,key)
    assert.ok(unmasked.includes('@kairo')&&unmasked.includes('kairo/orbit-ui'))
  }
  const local=MetroData.readSnapshot(fs.readFileSync(__dirname+'/examples/local.json','utf8'))
  assert.equal(GitMetro.poster(MetroData.snapshot(local,true),'summer'),fs.readFileSync(__dirname+'/examples/year-poster.svg','utf8'))
})
test('posters break ties by first month and preserve line numbers, flags and non-BMP characters',()=>{
  const snap=MetroData.snapshot({...demo,partial:true,lines:[
    {repo:'one/quiet',counts:[1,1,...Array(10).fill(0)]},
    {repo:'two/'+'𠮷'.repeat(27),counts:[1000000,1000000,...Array(10).fill(0)]}
  ]})
  const year=GitMetro.yearStats(snap)
  assert.equal(year.peak.index,0)
  assert.equal(year.months,2)
  assert.deepEqual(year.routes.map(r=>r.i),[1,0])
  const svg=GitMetro.poster(snap,'mono')
  assert.ok(svg.includes('DEMO  /  PARTIAL')&&svg.includes('2,000,002'))
  assert.ok(svg.indexOf('data-route="2"')<svg.indexOf('data-route="1"'))
  assert.ok(svg.isWellFormed())
  assert.doesNotMatch(svg.replace(/data:image[^"]+/g,''),/NaN|undefined|Infinity/)
})
test('poster CLI uses only a masked local snapshot and never overwrites a file',t=>{
  const {spawnSync}=require('node:child_process'),path=require('node:path')
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'metro-poster-'))
  const input=path.join(dir,'private.json'),output=path.join(dir,'poster.svg')
  t.after(()=>{fs.rmSync(input,{force:true});fs.rmSync(output,{force:true});fs.rmdirSync(dir)})
  fs.writeFileSync(input,JSON.stringify(MetroData.snapshot(demo)))
  const generate=(...args)=>spawnSync(process.execPath,[path.resolve('cli.mjs'),'--poster',input,...args],
    {cwd:dir,encoding:'utf8',env:{...process.env,GITMETRO_TOKEN:'unused'}})
  assert.equal(generate('summer','poster.svg','on').status,1)
  assert.equal(generate('paper','photo.png').status,1)
  assert.equal(generate('invalid').status,1)
  const first=generate('night')
  assert.equal(first.status,0,first.stderr)
  assert.doesNotMatch(first.stdout,/kairo|private|orbit-ui/)
  assert.equal(generate('summer').status,1)
  assert.equal(fs.readFileSync(output,'utf8'),GitMetro.poster(MetroData.snapshot(demo,true),'night'))
})
test('month totals and busiest month use only the displayed lines',()=>{
  const year=GitMetro.byMonth(demo)
  assert.equal(year.length,12)
  assert.deepEqual(year[9],{index:9,label:'OCT',counts:[42,9,22,12,15],total:100,active:5})
  assert.equal(year.reduce((n,p)=>n+p.total,0),781)
  assert.equal(year.find(p=>p.total===Math.max(...year.map(m=>m.total))).index,9)
  const sample=MetroData.readSnapshot(fs.readFileSync(__dirname+'/examples/local.json','utf8'))
  assert.equal(GitMetro.byMonth(sample)[10].total,83)
  const svg=GitMetro.ticket(MetroData.snapshot(sample,true),'summer',10)
  assert.equal(svg,fs.readFileSync(__dirname+'/examples/november-ticket.svg','utf8'))
})
test('monthly tickets use real photos and include only active lines for the chosen month',()=>{
  const masked=MetroData.snapshot(demo,true)
  for(const theme of Object.keys(themes)){
    const pass=GitMetro.ticket(masked,theme,0)
    const photo=MetroArt[theme]
    assert.ok(pass.includes(photo.src)&&pass.includes(photo.author))
    assert.match(pass,/viewBox="0 0 1120 560"/)
    assert.match(pass,/JAN 2025, 39 commits in 3 repositories/)
    assert.match(pass,/project-04/)
    assert.doesNotMatch(pass,/project-02|project-05|kairo|orbit-ui|<animateMotion|href="(?!data:image\/jpeg;base64,)|TypeScript/)
    if(theme==='summer')assert.match(pass,/Windmemories .*Teame01 .*CC BY-SA 4.0/)
    const visible=GitMetro.ticket(demo,theme,0)
    assert.ok(visible.includes('@kairo')&&visible.includes('orbit-ui'))
    assert.ok(!visible.includes('kairo/tide'))
  }
  for(const k of [-1,12,1.5,NaN,'1'])assert.throws(()=>GitMetro.ticket(demo,'paper',k),/month/)
})
test('tickets preserve month length, empty periods and long labels without invalid markup',()=>{
  const sample={user:'local',year:2024,lines:[{repo:'sample/'+'<&'.repeat(27),counts:[1000000,...Array(11).fill(0)]}],partial:true}
  const feb=GitMetro.ticket(sample,'night',1)
  assert.match(feb,/29 FEB/)
  assert.match(feb,/NO ACTIVE LINES/)
  assert.match(feb,/PARTIAL/)
  assert.doesNotMatch(feb,/sample\/|1,000,000/)
  const jan=GitMetro.ticket(sample,'summer',0)
  assert.match(jan,/&lt;&amp;/)
  assert.match(jan,/1,000,000/)
  assert.doesNotMatch(jan.replace(/data:image[^"]+/g,''),/NaN|undefined|<&/)
})
test('all eight locales include the month controls and guide',()=>{
  require('./locales.js')
  assert.deepEqual(Object.keys(MetroRide),Object.keys(MetroLanguages))
  for(const pack of Object.values(MetroRide)){
    for(const field of Object.keys(MetroRide.en))assert.ok(pack[field]?.trim())
  }
})
test('offline ticket CLI anonymizes SVG, validates months and protects an existing file',t=>{
  const {spawnSync}=require('node:child_process'),path=require('node:path')
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'metro-pass-'))
  const input=path.join(dir,'private.json'),output=path.join(dir,'ticket.svg')
  t.after(()=>{fs.rmSync(input,{force:true});fs.rmSync(output,{force:true});fs.rmdirSync(dir)})
  fs.writeFileSync(input,JSON.stringify(MetroData.snapshot(demo)))
  const generate=(...args)=>spawnSync(process.execPath,[path.resolve('cli.mjs'),'--ticket',input,...args],
    {cwd:dir,encoding:'utf8',env:{...process.env,GITMETRO_TOKEN:'unused'}})
  for(const invalid of ['0','13','1.1','001','Jan'])assert.equal(generate(invalid).status,1)
  const result=generate('10','summer')
  assert.equal(result.status,0,result.stderr)
  assert.doesNotMatch(result.stdout,/kairo|private|orbit-ui/)
  assert.equal(generate('02').status,1)
  assert.equal(fs.readFileSync(output,'utf8'),GitMetro.ticket(MetroData.snapshot(demo,true),'summer',9))
})

test('input validation rejects search operators and invalid years',()=>{
  validate('valid-123',2020)
  for(const invalid of ['-name','bad name','x:org','../x','<>','a'.repeat(40),''])
    assert.throws(()=>validate(invalid,2020))
  for(const year of [2007,2020.1,NaN,9999])assert.throws(()=>validate('user',year))
})
test('monthly aggregation ranks the five busiest repositories',()=>{
  const rows=Array.from({length:7},(_,i)=>({repo:'a/'+i,month:1,count:i+1}))
  rows.push({repo:'a/0',month:1,count:12})
  const lines=aggregate(rows)
  assert.equal(lines.length,5)
  assert.equal(lines[0].counts[1],13)
  assert.equal(lines[1].repo,'a/6')
  assert.throws(()=>aggregate([]),/empty/)
})
test('animated examples are reproducible and contain no external assets',()=>{
  for(const key of Object.keys(themes)){
    const svg=render(demo,key)
    assert.equal(svg,fs.readFileSync(__dirname+'/examples/'+key+'.svg','utf8'))
    assert.equal(svg.match(/data-stop=/g).length,44)
    assert.equal(svg.match(/<animateMotion/g).length,5)
    assert.doesNotMatch(svg,/href="(?!data:image\/jpeg;base64,)|<script|url\((?!#)/)
    const photo=MetroArt[key]
    assert.match(photo.src,/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/=]+$/)
    assert.ok(svg.includes(photo.src))
    assert.ok(svg.includes(photo.author))
    if(key==='summer'){
      assert.equal(photo.license,'CC BY-SA 4.0')
      assert.ok(svg.includes(photo.foliage.src))
      assert.match(svg,/Windmemories .*Teame01 .*CC BY-SA 4.0/)
      assert.match(svg,/小乔站/)
    }else assert.ok(['CC0','Public domain'].includes(photo.license))
    assert.doesNotMatch(render(demo,key,false),/<animateMotion/)
  }
})
test('1–5 routes, isolated months, long labels and XML escaping',()=>{
  for(let n=1;n<=5;n++){
    const lines=demo.lines.slice(0,n).map((l,i)=>({...l,repo:'x/<&long-name-that-is-very-long',counts:l.counts.map((_,j)=>+(i===j))}))
    const svg=render({user:'abc',lines,year:2024,partial:true})
    assert.doesNotMatch(svg.replace(/data:image[^"]+/g,''),/NaN|undefined|<animateMotion|<&/)
    assert.match(svg,/&lt;&amp;/)
    assert.match(svg,/PARTIAL/)
    assert.equal(svg.match(/data-stop=/g).length,n)
  }
})
test('search drops mirrors and unrelated authors, flags incomplete results',async t=>{
  const item={author:{login:'Alice'},repository:{full_name:'a/r'},sha:'1',commit:{author:{date:'2024-02-01T01:30:00+08:00'}}}
  const response={total_count:3,incomplete_results:true,items:[item,{...item,repository:{full_name:'b/r'}},{...item,sha:'2',author:null}]}
  t.mock.method(global,'fetch',async url=>Response.json(url.includes('search/')?response:{language:'Rust'}))
  const result=await search('alice',2024)
  assert.equal(result.lines.length,1)
  assert.equal(result.lines[0].counts[0],1)
  assert.equal(result.lines[0].language,'Rust')
  assert.equal(result.partial,true)
})
test('GraphQL partitions the year and excludes nonpublic repos',async t=>{
  let calls=0
  t.mock.method(global,'fetch',async (url,options)=>{
    calls++
    const {from}=JSON.parse(options.body).variables
    const group=visibility=>({repository:{visibility,nameWithOwner:'a/'+visibility},contributions:{pageInfo:{hasNextPage:false},nodes:[{occurredAt:from,commitCount:2}]}})
    return Response.json({data:{user:{contributionsCollection:{commitContributionsByRepository:['PUBLIC','PRIVATE','INTERNAL'].map(group)}}}})
  })
  const data=await graph('alice',2024,'test')
  assert.equal(calls,4)
  assert.deepEqual(data.lines.map(l=>l.repo),['a/PUBLIC'])
  assert.deepEqual(data.lines[0].counts,[2,0,0,2,0,0,2,0,0,2,0,0])
})
test('rate limits yield an actionable error',async t=>{
  t.mock.method(global,'fetch',async ()=>new Response('',{status:403}))
  await assert.rejects(search('alice',2024),/rate/)
})

const {snapshot,readSnapshot,fromLogs}=MetroData
test('snapshot round trips through CLI and preserves only whitelisted fields',t=>{
  const data={...demo,secret:'omit-me',lines:demo.lines.map(l=>({...l,url:'omit-me'}))}
  const text=JSON.stringify(snapshot(data))
  assert.doesNotMatch(text,/omit-me/)
  const imported=readSnapshot('\uFEFF'+text)
  assert.equal(render(imported),render(demo))
  const {spawnSync}=require('node:child_process')
  const {join}=require('node:path')
  const dir=fs.mkdtempSync(join(require('node:os').tmpdir(),'gitmetro-'))
  const file=join(dir,'map.json'), out=join(dir,'result.svg')
  t.after(()=>{fs.rmSync(file,{force:true});fs.rmSync(out,{force:true});fs.rmdirSync(dir)})
  fs.writeFileSync(file,text)
  const result=spawnSync(process.execPath,['cli.mjs','--snapshot',file,'night',out,'off'],{encoding:'utf8',env:{...process.env,GITMETRO_TOKEN:'unused'}})
  assert.equal(result.status,0,result.stderr)
  assert.equal(fs.readFileSync(out,'utf8'),render(demo,'night',false))
})
test('masked JSON and SVG drop username, repository names and languages',()=>{
  const original=JSON.stringify(demo)
  const masked=snapshot(demo,true)
  assert.equal(masked.user,'local')
  assert.equal(masked.lines[0].repo,'local/project-01')
  assert.deepEqual(masked.lines.map(l=>l.counts),demo.lines.map(l=>l.counts))
  for(const text of [JSON.stringify(masked),render(masked).replace(/data:image[^"]+/g,'')]){
    assert.doesNotMatch(text,/kairo|orbit-ui|TypeScript/)
  }
  assert.equal(JSON.stringify(demo),original)
})
test('rejects broken JSON, duplicate names, injected markup, oversized and negative counts',()=>{
  const good=snapshot(demo), line=good.lines[0]
  for(const patch of [{version:2},{user:'<script>'},{year:0},{demo:'true'},{lines:[]},
    {lines:Array(6).fill(line)},{lines:[line,line]},{lines:[null]},
    ...[{repo:'<x>'},{language:'x\ny'},{counts:[]},{counts:Array(12).fill(0)},
       ...[null,-1,'1',.1,1000001].map(n=>({counts:[n,...line.counts.slice(1)]}))].map(p=>({lines:[{...line,...p}]}))]){
    assert.throws(()=>readSnapshot(JSON.stringify({...good,...patch})))
  }
  assert.throws(()=>readSnapshot('not json'))
})
test('date lists use UTC, preserve distinct routes, skip inactive ones and reject invalid dates',()=>{
  const logs=['2024-02-01T00:30:00+08:00\r\n2024-02-29T11:00:00Z\n','2023-01-01T01:00:00Z','2025-01-01T02:00:00+08:00']
  const d=fromLogs(logs,2024)
  assert.equal(d.lines.length,2)
  assert.deepEqual(d.lines[0].counts,[1,1,0,0,0,0,0,0,0,0,0,0])
  assert.equal(d.lines[1].counts[11],1)
  assert.equal(d.lines[1].repo,'local/project-03')
  assert.throws(()=>fromLogs(logs,2020),/noLocal/)
  for(const input of [['2024-02-30T10:00:00Z'],['<bad>'],Array(6).fill(logs[0])]){
    assert.throws(()=>fromLogs(input,2024))
  }
})
test('all eight locales include the local import and export controls',()=>{
  require('./locales.js')
  assert.deepEqual(Object.keys(MetroLocal),Object.keys(MetroLanguages))
  for(const words of Object.values(MetroLocal)){
    for(const key of Object.keys(MetroLocal.en))assert.ok(words[key])
  }
})

test('the Weekcard demo is an importable annual snapshot with 35 stops',()=>{
  const data=readSnapshot(fs.readFileSync(__dirname+'/examples/local.json','utf8'))
  assert.equal(data.demo,true)
  assert.equal(data.lines.length,4)
  assert.equal(data.lines.flatMap(l=>l.counts).reduce((a,b)=>a+b),467)
  assert.equal(render(data).match(/data-stop=/g).length,35)
})

test('map links preserve counts and settings across themes without names or language data',()=>{
  const original=JSON.stringify(demo)
  for(const theme of Object.keys(themes))for(const motion of [true,false]){
    const input={...demo,partial:true,token:'extra-metadata'}
    const hash=MetroData.shareHash(input,theme,motion)
    assert.doesNotMatch(hash,/kairo|orbit-ui|TypeScript|extra-metadata/)
    const view=MetroData.readHash(hash)
    assert.equal(view.theme,theme)
    assert.equal(view.motion,motion)
    assert.deepEqual(view.data,{...snapshot(input,true),source:'Snapshot'})
    assert.equal(MetroData.shareHash(view.data,view.theme,view.motion),hash)
  }
  assert.equal(JSON.stringify(demo),original)
})
test('versioned share links accept one to five routes and reject malformed or excessive counts',()=>{
  const row='10-0-0-0-0-0-0-0-0-0-0-2'
  const head='#map=1.2025.night.1.'
  const link=head+row
  assert.equal(MetroData.readHash(link).data.lines[0].counts[11],2)
  const max=head+Array(5).fill(Array(12).fill('1000000').join('-')).join('.')
  assert.ok(max.length<=512)
  assert.equal(MetroData.readHash(max).data.lines.length,5)
  for(const bad of [null,head,'',link.replace('=1.','=2.'),link.replace('2025','2007'),
    link.replace('night','constructor'),link.replace('.1.10','.9.10'),head+row.slice(0,-2),
    head+Array(6).fill(row).join('.'),head+'0-'.repeat(11)+'0',head+'1'.repeat(513),
    ...['000','1e3','-1','3.5','%20','1000001','<img>','3x'].map(v=>head+v+row.slice(2))]){
    assert.throws(()=>MetroData.readHash(bad))
  }
})
test('the Weekcard share protocol includes fixed demo and partial flags',()=>{
  const input=readSnapshot(fs.readFileSync(__dirname+'/examples/local.json','utf8'))
  const hash=MetroData.shareHash(input,'night',true)
  assert.ok(hash.startsWith('#map=1.2025.night.3.12-15-21-'))
  assert.ok(MetroData.shareHash({...input,partial:true,demo:false},'paper',false).startsWith('#map=1.2025.paper.4.'))
})

test('offline CLI link matches the browser and never reuses a source username',t=>{
  const {spawnSync}=require('node:child_process')
  const path=require('node:path')
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'metro-link-'))
  const file=path.join(dir,'private-name.json')
  fs.writeFileSync(file,JSON.stringify(snapshot(demo)))
  t.after(()=>{fs.rmSync(file,{force:true});fs.rmdirSync(dir)})
  const run=(...args)=>spawnSync(process.execPath,[path.resolve('cli.mjs'),'--link',file,...args],
    {cwd:dir,encoding:'utf8',env:{...process.env,GITMETRO_TOKEN:'unused'}})
  const result=run('night','off')
  assert.equal(result.status,0,result.stderr)
  assert.equal(result.stdout.trim(),'https://shindaialice.github.io/GitMetro/'+MetroData.shareHash(demo,'night',false))
  assert.doesNotMatch(result.stdout,/kairo|private-name|orbit-ui/)
  assert.equal(run('night','output.svg').status,1)
  assert.deepEqual(fs.readdirSync(dir),['private-name.json'])
})
