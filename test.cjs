const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
require('./data.js')
require('./art.js')
require('./map.js')
const {demo,validate,aggregate,search,graph}=MetroData
const {render,themes}=GitMetro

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
