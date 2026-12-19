// Shared between the static web app and Node.js. No credentials in the browser.
(function (root) {
  const demo = {
    user: 'kairo', year: 2025, demo: true,
    lines: [
      ['kairo/orbit-ui', 'TypeScript', [18,29,41,20,0,13,9,35,19,42,23,34]],
      ['kairo/tide', 'Go', [0,8,22,0,10,27,34,31,15,9,0,22]],
      ['kairo/sprout', 'Vue', [14,16,0,24,8,11,0,13,19,22,0,10]],
      ['kairo/kintsugi', 'Rust', [7,0,0,15,12,17,28,7,0,12,14,0]],
      ['kairo/lunar', 'Python', [0,0,13,8,0,9,4,0,9,15,0,13]]
    ].map(([repo, language, counts]) => ({repo, language, counts}))
  }

  function validate(user, year) {
    if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(user)) throw Error('username')
    if (!Number.isInteger(year) || year < 2008 || year > new Date().getUTCFullYear()) throw Error('year')
  }

  async function request(path, options) {
    const res = await fetch('https://api.github.com/' + path, {signal: AbortSignal.timeout(25000), ...options})
    if (!res.ok) {
      if ([403,429].includes(res.status)) throw Error('rate')
      if ([404,422].includes(res.status)) throw Error('missing')
      throw Error('GitHub HTTP ' + res.status)
    }
    return res.json()
  }

  function aggregate(rows) {
    const map = new Map()
    for (const {repo, month, count, language} of rows) {
      if (!map.has(repo)) map.set(repo, {repo, counts: Array(12).fill(0), language})
      map.get(repo).counts[month] += count
    }
    const sum = l => l.counts.reduce((a,b) => a+b, 0)
    const lines = [...map.values()].filter(sum).sort((a,b) => sum(b)-sum(a) || a.repo.localeCompare(b.repo)).slice(0,5)
    if (!lines.length) throw Error('empty')
    return lines
  }

  async function search(user, year, progress = () => {}) {
    validate(user,year)
    const rows = [], seen = new Set()
    let total = 0, partial = false
    for (let page = 1; page <= 10; page++) {
      progress(page)
      const q = encodeURIComponent('author:' + user + ' author-date:' + year + '-01-01..' + year + '-12-31')
      const data = await request('search/commits?q=' + q + '&sort=author-date&order=desc&per_page=100&page=' + page)
      total = data.total_count
      partial ||= data.incomplete_results || total > 1000
      for (const item of data.items) {
        const repo = item.repository.full_name
        const key = item.sha
        if (seen.has(key) || item.repository.private || item.author?.login?.toLowerCase() !== user.toLowerCase()) continue
        seen.add(key)
        const date = new Date(item.commit.author.date)
        if (date.getUTCFullYear() === year) rows.push({repo, month:date.getUTCMonth(), count:1})
      }
      if (page*100 >= total || !data.items.length) break
    }
    const lines = aggregate(rows)
    await Promise.all(lines.map(async l => {
      try { l.language = (await request('repos/'+l.repo)).language } catch { /* optional metadata */ }
    }))
    return {user,year,lines,partial,total,source:'Search'}
  }

  // Split into quarters to fit the 100-node connection limit for daily contributions.
  async function graph(user, year, token) {
    validate(user,year)
    const rows = []
    let partial = false
    for (let m=0; m<12; m+=3) {
      const start = Date.UTC(year,m,1)
      if (start > Date.now()) break
      const end = Math.min(Date.now(),Date.UTC(year,m+3,1)-1000)
      const query = `query($login:String!,$from:DateTime!,$to:DateTime!){
        user(login:$login){ contributionsCollection(from:$from,to:$to){
          commitContributionsByRepository(maxRepositories:25){
            repository{ nameWithOwner visibility primaryLanguage{name} }
            contributions(first:100){ nodes{occurredAt commitCount} pageInfo{hasNextPage} }
          }
        }}
      }`
      const variables = {login:user,from:new Date(start).toISOString(),to:new Date(end).toISOString()}
      const result = await request('graphql',{method:'POST',headers:{
        Authorization:'Bearer '+token,'Content-Type':'application/json'
      },body:JSON.stringify({query,variables})})
      if (result.errors) throw Error(result.errors[0].message)
      if (!result.data.user) throw Error('missing')
      const groups = result.data.user.contributionsCollection.commitContributionsByRepository
      partial ||= groups.length >= 25
      for (const {repository:r,contributions:c} of groups) {
        if (r?.visibility !== 'PUBLIC') continue
        partial ||= c.pageInfo.hasNextPage
        for (const node of c.nodes) {
          const date = new Date(node.occurredAt)
          if (date.getUTCFullYear()===year) rows.push({repo:r.nameWithOwner,language:r.primaryLanguage?.name,
            month:date.getUTCMonth(),count:node.commitCount})
        }
      }
    }
    return {user,year,lines:aggregate(rows),partial,source:'GraphQL'}
  }
  // Only this small, versioned subset of the data is shared between tools.
  // Rebuild it field by field so imported metadata never reaches the renderer.
  function snapshot(input, mask=false) {
    if(!input || typeof input.user!=='string') throw Error('snapshot')
    validate(input.user,input.year)
    if(!Array.isArray(input.lines) || !input.lines.length || input.lines.length>5) throw Error('snapshot')
    const used=new Set()
    const lines=input.lines.map((line,i)=>{
      if(typeof line?.repo!=='string' || !/^[\p{L}\p{N}_.+ -]{1,100}(?:\/[\p{L}\p{N}_.+ -]{1,100})?$/u.test(line.repo) ||
        line.repo.split('/').some(s=>!s.trim()) || used.has(line.repo)) throw Error('snapshot')
      used.add(line.repo)
      const counts=line.counts
      if(!Array.isArray(counts) || counts.length!==12 || !counts.some(Boolean) ||
        !counts.every(n=>Number.isInteger(n)&&n>=0&&n<=1000000)) throw Error('snapshot')
      const entry={repo:mask?'local/project-'+String(i+1).padStart(2,'0'):line.repo,counts:[...counts]}
      if(!mask && line.language!=null){
        if(typeof line.language!=='string'||line.language.length>64||/[\x00-\x1f\x7f<>]/.test(line.language))throw Error('snapshot')
        entry.language=line.language
      }
      return entry
    })
    return {version:1,user:mask?'local':input.user,year:input.year,partial:input.partial===true,demo:input.demo===true,lines}
  }

  function readSnapshot(text){
    let input
    try{input=JSON.parse(text.replace(/^\uFEFF/,''))}catch{throw Error('snapshot')}
    if(input?.version!==1 || ['partial','demo'].some(k=>k in input && typeof input[k]!=='boolean'))throw Error('snapshot')
    return {...snapshot(input),source:'Snapshot'}
  }

  // One file per line on the map, one strict git %aI timestamp per commit.
  function fromLogs(logs,year){
    validate('local',year)
    if(!logs.length||logs.length>5)throw Error('snapshot')
    const lines=[]
    for(const [i,log] of logs.entries()){
      const counts=Array(12).fill(0)
      for(const raw of log.split(/\r?\n/)){
        const s=raw.trim()
        if(!s)continue
        if(!/^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:Z|[+-]\d{2}:\d{2})$/.test(s))throw Error('snapshot')
        const d=new Date(s)
        if(!Number.isFinite(d.getTime()) || new Date(s.slice(0,10)).toISOString().slice(0,10)!==s.slice(0,10))throw Error('snapshot')
        if(d.getUTCFullYear()===year) counts[d.getUTCMonth()]++
      }
      if(counts.some(Boolean)) lines.push({repo:'local/project-'+String(i+1).padStart(2,'0'),counts})
    }
    if(!lines.length)throw Error('noLocal')
    return {user:'local',year,lines,partial:false,source:'Local'}
  }
  // Version 1 contains only presentation flags and counts. Never serialize
  // the source object, even if the export UI currently shows real names.
  function shareHash(input,theme,motion){
    const data=snapshot(input,true)
    if(!Object.hasOwn(root.GitMetro.themes,theme)||typeof motion!=='boolean')throw Error('share')
    const flags=Number(motion)+2*Number(data.demo)+4*Number(data.partial)
    return '#map='+[1,data.year,theme,flags,...data.lines.map(l=>l.counts.join('-'))].join('.')
  }

  function readHash(hash){
    if(typeof hash!=='string'||hash.length>512||!hash.startsWith('#map=1.'))throw Error('share')
    const [year,theme,flags,...rows]=hash.slice(7).split('.')
    if(!/^\d{4}$/.test(year)||!Object.hasOwn(root.GitMetro.themes,theme)||!/^[0-7]$/.test(flags)||
       rows.length<1||rows.length>5)throw Error('share')
    const lines=rows.map((row,i)=>{
      const cells=row.split('-')
      if(cells.length!==12||cells.some(v=>!/^(?:0|[1-9]\d{0,6})$/.test(v)))throw Error('share')
      return {repo:'local/project-'+String(i+1).padStart(2,'0'),counts:cells.map(Number)}
    })
    const data=snapshot({user:'local',year:Number(year),demo:!!(flags&2),partial:!!(flags&4),lines})
    return {data:{...data,source:'Snapshot'},theme,motion:!!(flags&1)}
  }
  root.MetroData = {demo,search,graph,aggregate,validate,snapshot,readSnapshot,fromLogs,shareHash,readHash}
})(globalThis)
