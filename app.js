const $ = id => document.getElementById(id)
const languages=MetroLanguages
for(const [key,label] of Object.entries(languages)) $('lang').add(new Option(label,key))
const prefix=navigator.language.split('-')[0]
let locale=Object.keys(languages).find(k=>k.split('-')[0]===prefix)||'en'
try{
  const saved=localStorage.getItem('gitmetro.language')
  if(Object.hasOwn(languages,saved)) locale=saved
}catch{}
let words, en, theme='summer', data=MetroData.demo
let local
function visibleData(){
  return $('mask').checked?{...MetroData.snapshot(data,true),source:data.source}:data
}
let busy=false, selected=null
let rideWords,periods=[],currentMonth=null,rideTimer=null,ticketSVG=''
let annualPass=false
const cache=new Map()
const tr=(cn,english)=>en?english:cn
const errors={
  rate:['查询频率受限，请稍后再试。','GitHub rate limit reached. Try later.'],
  username:['请输入有效的 GitHub 用户名。','Enter a valid GitHub username.'],
  missing:['未找到该用户或查询无效。','Unknown user or invalid search.'],
  empty:['该年度没有找到公开提交，请切换年份。','No public commits found. Try another year.']
}
const now=new Date().getUTCFullYear()
for(let i=now;i>=2008;i--) $('year').add(new Option(i,i))
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
$('motion').checked=!reducedMotion.matches
function status(text,error=false){
  $('status').textContent=text
  $('status').className=error?'error':''
}
function message(){
  if(busy) return
  const d=visibleData()
  if(d.demo)status((words?.Demo??tr('示例数据','Demo data'))+' · '+d.year)
  else if(['Snapshot','Local'].includes(d.source))status(local.offline+' · '+d.year+(d.partial?' · PARTIAL':''))
  else status('@'+d.user+' / '+d.year+' · '+(d.source||'GraphQL')+(words?' · '+(d.partial?words.partial:words.public):d.partial?tr(' · 搜索结果不完整',' · Partial search results'):tr(' · 公开提交',' · Public commits')))
}
function detail(){
  if(!selected){
    $('detail').textContent=currentMonth===null?(words?.detail??tr('点击站点查看提交数','Select a station for details')):
      monthSummary(currentMonth)
    return
  }
  const [i,j]=selected.split('-').map(Number)
  const l=visibleData().lines[i]
  $('detail').textContent=l.repo+'  ·  '+new Intl.DateTimeFormat(locale,{month:'long'}).format(new Date(2025,j,1))+'  ·  '+l.counts[j]+(words?' '+words.commits:tr(' 次提交',' commits'))
}
function monthName(index){
  return new Intl.DateTimeFormat(locale,{month:'long',year:'numeric'}).format(new Date(data.year,index,1))
}
function monthSummary(index){
  const {total,active}=periods[index]
  const unit=words?.commits??tr('次提交',total===1?'commit':'commits')
  return monthName(index)+'  ·  '+total.toLocaleString(locale)+' '+unit+'  ·  '+rideWords.lines+' '+active
}
function rideState(){
  const running=rideTimer!==null
  const label=running?rideWords.pause:rideWords.play
  $('ride').setAttribute('aria-pressed',String(running))
  $('ride').setAttribute('aria-label',label)
  $('ride').title=label
}
function pauseRide(){
  clearInterval(rideTimer)
  rideTimer=null
  rideState()
}
function clearMonth(){
  pauseRide()
  selected=null
  currentMonth=null
  if($('ticket-info').open)$('ticket-info').close()
}
function focusMonth(index,stop=null,follow=true){
  currentMonth=index
  selected=stop
  for(const [j,button] of Array.from($('months').children).entries()){
    button.setAttribute('aria-pressed',String(j===index))
  }
  const map=$('map'),svg=map.querySelector('svg')
  const highlight=svg.querySelector('.month-focus')
  if(index===null)highlight.removeAttribute('transform')
  else highlight.setAttribute('transform','translate('+(87+index*86)+' 0)')
  for(const station of map.querySelectorAll('[data-stop]')){
    const active=index!==null&&Number(station.dataset.stop.split('-')[1])===index
    station.classList.toggle('in-month',active)
    station.setAttribute('aria-pressed',String(station.dataset.stop===stop))
  }
  if(follow&&index!==null&&map.scrollWidth>map.clientWidth){
    map.scrollLeft=svg.getBoundingClientRect().width*(87+index*86)/1120-map.clientWidth/2
  }
  detail()
}
function monthControls(){
  periods=GitMetro.byMonth(data)
  const peak=Math.max(1,...periods.map(p=>p.total))
  $('months').setAttribute('aria-label',rideWords.months)
  $('months').replaceChildren(...periods.map(({index,total})=>{
    const b=document.createElement('button'),bar=document.createElement('i')
    b.title=monthSummary(index)
    b.setAttribute('aria-label',String(index+1).padStart(2,'0')+' · '+b.title)
    b.append(String(index+1).padStart(2,'0'),bar)
    bar.style.height=(total?3+Math.round(12*total/peak):1)+'px'
    b.onclick=()=>{pauseRide();focusMonth(currentMonth===index?null:index)}
    return b
  }))
  // The highlight belongs to the live map only. SVG/PNG and shared links
  // remain yearly exports, independent of the current playback position.
  const svg=$('map').querySelector('svg')
  const guide=document.createElementNS(svg.namespaceURI,'rect')
  for(const [key,value] of Object.entries({x:-30,y:232,width:60,height:317,rx:13,
      class:'month-focus',fill:GitMetro.themes[theme][1],stroke:GitMetro.themes[theme][1],
      'fill-opacity':.075,'stroke-opacity':.48,'stroke-width':2,'stroke-dasharray':'5 5','pointer-events':'none'})){
    guide.setAttribute(key,value)
  }
  svg.append(guide)
  rideState()
  focusMonth(currentMonth,selected,false)
}
$('ride').onclick=()=>{
  if(rideTimer!==null){pauseRide();return}
  focusMonth(currentMonth===null||currentMonth===11?0:currentMonth+1)
  if(currentMonth===11)return
  rideTimer=setInterval(()=>{
    if(document.hidden||document.querySelector('dialog[open]')){pauseRide();return}
    focusMonth(currentMonth+1)
    if(currentMonth===11)pauseRide()
  },1600)
  rideState()
}
$('months').onkeydown=e=>{
  const i=Array.from($('months').children).indexOf(e.target)
  const next={ArrowLeft:(i+11)%12,ArrowRight:(i+1)%12,Home:0,End:11}[e.key]
  if(i<0||next===undefined)return
  e.preventDefault();pauseRide()
  $('months').children[next].focus()
  focusMonth(next)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRide()})
function chooseStop(stop){
  pauseRide()
  focusMonth(Number(stop.split('-')[1]),stop,false)
}
function paint(){
  document.body.dataset.theme=theme
  $('demo').setAttribute('aria-pressed',!!data.demo)
  $('map').innerHTML=GitMetro.render(visibleData(),theme,$('motion').checked)
  // A downloaded image has no controls. The interactive view contains
  // buttons for its stops and should expose them to screen readers.
  $('map').querySelector('svg').setAttribute('role','group')
  $('map').querySelectorAll('[data-stop]').forEach(el=>{
    el.setAttribute('tabindex','0')
    el.setAttribute('role','button')
    el.setAttribute('aria-label',el.querySelector('title').textContent)
  })
  for(const btn of $('themes').children) btn.setAttribute('aria-pressed',btn.value===theme)
  monthControls()
}
function translate(){
  local=MetroLocal[locale]
  rideWords=MetroRide[locale]
  document.querySelectorAll('[data-ride]').forEach(el=>el.textContent=rideWords[el.dataset.ride])
  $('ticket-month').setAttribute('aria-label',rideWords.months)
  document.querySelectorAll('[data-local]').forEach(el=>el.textContent=local[el.dataset.local])
  en=locale!=='zh-CN'
  const pack=MetroTranslations[locale]
  words=pack?.words
  $('lang').value=locale
  document.documentElement.lang=locale
  $('translated').replaceChildren(...(pack?.help||[]).map(text=>{
    const p=document.createElement('p')
    p.textContent=text
    return p
  }))
  const aria=words||(!en?{close:'关闭',zoom:'缩放',full:'全屏',exit:'退出全屏'}:{close:'Close',zoom:'Zoom',full:'Fullscreen',exit:'Exit fullscreen'})
  for(const [sel,key] of [['.close','close'],['#zoom','zoom'],['#expand','full'],['#exit','exit']])
    document.querySelectorAll(sel).forEach(el=>el.setAttribute('aria-label',aria[key]))
  document.title=tr('GitMetro — GitHub 贡献线路图','GitMetro — GitHub contribution maps')
  if(words)document.title='GitMetro — '+words['GitHub contribution maps']
  $('zh').hidden=en
  $('en').hidden=locale!=='en'
  document.querySelectorAll('[data-en]').forEach(el=>{
    el.dataset.cn??=el.textContent
    el.textContent=words?.[el.dataset.en]??tr(el.dataset.cn,el.dataset.en)
  })
  document.body.style.setProperty('--leaves','url("'+MetroArt.summer.foliage.src+'")')
  $('themes').replaceChildren()
  $('sources').replaceChildren()
  const names=words?[words.zhengzhou,words.bernina,words.tokyo,words.nogawa,words.enoden]:tr(['盛夏郑州','伯尔尼纳','东京夜行','野川樱季','江之电'],['Zhengzhou','Bernina','Tokyo night','Nogawa','Enoden'])
  Object.entries(GitMetro.themes).forEach(([id,p],i)=>{
    const b=document.createElement('button')
    b.value=id
    const photo=MetroArt[id]
    const img=document.createElement('img')
    img.src=photo.src
    img.alt=''
    img.style.objectPosition='50% '+(photo.y*100)+'%'
    b.append(img,document.createTextNode(names[i]))
    const link=document.createElement('a')
    link.href=photo.url
    link.target='_blank'
    link.rel='noopener noreferrer'
    const caption=document.createElement('div')
    const title=document.createElement('strong')
    title.textContent=names[i]+' ↗'
    caption.append(title,document.createTextNode(photo.author+' · '+photo.license))
    link.append(img.cloneNode(),caption)
    $('sources').append(link)
    if(photo.foliage){
      const branch=link.cloneNode(true)
      branch.href=photo.foliage.url
      branch.querySelector('img').src=photo.foliage.src
      branch.querySelector('strong').textContent=(words?words.zhengzhou+' · '+words.leaves:tr('盛夏郑州 · 树影','Zhengzhou · Foliage'))+' ↗'
      branch.querySelector('div').lastChild.textContent=photo.foliage.author+' · '+photo.foliage.license
      $('sources').append(branch)
    }
    b.onclick=()=>{theme=id;paint()}
    $('themes').append(b)
  })
  message()
  paint()
}
$('lang').onchange=()=>{
  locale=$('lang').value
  try{localStorage.setItem('gitmetro.language',locale)}catch{}
  translate()
}
$('motion').onchange=paint
$('map').onclick=e=>{
  const el=e.target.closest('[data-stop]')
  if(el)chooseStop(el.dataset.stop)
}
$('map').onkeydown=e=>{
  if(e.target.dataset.stop && ['Enter',' '].includes(e.key)){
    e.preventDefault()
    chooseStop(e.target.dataset.stop)
  }
}
$('demo').onclick=()=>{
  data=MetroData.demo
  clearMonth()
  $('user').value=''
  $('year').value=now
  message()
  paint()
}
$('form').onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  busy=true
  const name=$('user').value.trim().replace(/^@/,'')
  const year=Number($('year').value)
  const key=name.toLowerCase()+'/'+year
  const controls=[...$('form').elements,$('demo'),$('png'),$('svg'),$('json'),$('open-data'),$('share'),$('ticket'),$('poster')]
  controls.forEach(c=>c.disabled=true)
  try{
    if(!cache.has(key) && location.hostname==='127.0.0.1' && new URLSearchParams(location.search).get('local')==='1'){
      status(words?.loading??tr('正在查询 GitHub…','Searching GitHub…'))
      MetroData.validate(name,year)
      const response=await fetch('/stats?'+new URLSearchParams({user:name,year}))
      const result=await response.json()
      if(result.error) throw Error(result.error)
      cache.set(key,result)
    }
    if(!cache.has(key))cache.set(key,await MetroData.search(name,year,page=>{
      status(words?.loading??tr('正在查询 GitHub，第 '+page+' 页…','Searching GitHub, page '+page+'…'))
    }))
    data=cache.get(key)
    clearMonth()
    busy=false
    paint()
    message()
  }catch(err){
    status(words?(words[err.message]||words.network)+' '+words.unchanged:tr(...(errors[err.message]||['查询失败，请检查网络后重试。','Request failed. Check your connection.']))+
      tr(' 当前地图未更改。',' Map unchanged.'),true)
  }finally{
    controls.forEach(c=>c.disabled=false)
    busy=false
    applyPendingLink()
  }
}
$('help').onclick=()=>$('info').showModal()
$('open-data').onclick=()=>$('local-info').showModal()
$('pick').onclick=()=>$('local-files').click()
$('mask').onchange=()=>{paint();message()}
$('local-files').onchange=async event=>{
  const files=Array.from(event.target.files)
  event.target.value=''
  if(!files.length || busy)return
  busy=true
  $('pick').disabled=true
  $('local-info').close()
  const controls=[...$('form').elements,$('demo'),$('open-data'),$('share'),$('ticket'),$('poster')]
  controls.forEach(c=>c.disabled=true)
  try{
    if(files.length>5 || files.some(f=>f.size>2*1024*1024))throw Error('snapshot')
    const json=files.length===1 && /\.json$/i.test(files[0].name)
    if(!json && !files.every(f=>/\.(log|txt)$/i.test(f.name)))throw Error('snapshot')
    const texts=await Promise.all(files.map(async file=>{
      const bytes=new Uint8Array(await file.arrayBuffer())
      // Windows PowerShell 5.1 redirects native commands to UTF-16LE by default.
      const encoding=bytes[0]===255 && bytes[1]===254?'utf-16le':'utf-8'
      return new TextDecoder(encoding,{fatal:true}).decode(bytes)
    }))
    const next=json?MetroData.readSnapshot(texts[0]):MetroData.fromLogs(texts,Number($('year').value))
    data=next
    clearMonth()
    $('user').value=''
    $('year').value=next.year
    busy=false
    paint()
    message()
  }catch(err){
    status(err.message==='noLocal'?local.empty:local.invalid,true)
  }finally{
    busy=false
    $('pick').disabled=false
    controls.forEach(c=>c.disabled=false)
    applyPendingLink()
  }
}
$('credit').onclick=()=>$('credits').showModal()
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('exit').onclick=()=>document.exitFullscreen()
$('zoom').onclick=()=>{
  const zoomed=$('map').classList.toggle('zoomed')
  $('zoom').setAttribute('aria-pressed',zoomed)
  $('map').scrollLeft=0
}
$('expand').onclick=async()=>{
  if(document.fullscreenElement) await document.exitFullscreen()
  else try{await $('stage').requestFullscreen()}catch{window.open(svgURL(false),'_blank','noopener')}
}
function svgURL(animate){
  return URL.createObjectURL(new Blob([GitMetro.render(visibleData(),theme,animate)],{type:'image/svg+xml;charset=utf-8'}))
}
function downloadName(){
  const current=visibleData()
  return 'gitmetro-'+current.user+'-'+current.year+'-'+theme
}
function save(url,ext,name=downloadName()){
  const a=document.createElement('a')
  a.href=url
  a.download=name+'.'+ext
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
$('json').onclick=()=>{
  const output=MetroData.snapshot(visibleData())
  save(URL.createObjectURL(new Blob([JSON.stringify(output,null,2)+'\n'],{type:'application/json'})),'json')
}
$('svg').onclick=()=>save(svgURL($('motion').checked),'svg')
$('share').onclick=()=>{
  const hash=MetroData.shareHash(data,theme,$('motion').checked)
  const preview=MetroData.readHash(hash)
  const svg=GitMetro.render(preview.data,preview.theme,false)
  $('share-preview').src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}))
  $('share-url').value=document.querySelector('link[rel="canonical"]').href+hash
  $('copy-status').textContent=''
  $('share-info').showModal()
}
$('share-info').onclose=()=>{
  URL.revokeObjectURL($('share-preview').src)
  $('share-preview').removeAttribute('src')
  $('share-url').value=''
}
$('share-url').onclick=()=> $('share-url').select()
$('copy-link').onclick=async()=>{
  const field=$('share-url')
  try{
    await navigator.clipboard.writeText(field.value)
    $('copy-status').textContent=local.copied
  }catch{
    field.focus()
    field.select()
    $('copy-status').textContent=local.manual
  }
}
async function savePNG(url,name,height,width=2240){
  try{
    const img=new Image()
    img.src=url
    await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=width
    canvas.height=height
    canvas.getContext('2d').drawImage(img,0,0,width,height)
    const blob=await new Promise(resolve=>canvas.toBlob(resolve))
    if(!blob)throw Error('png')
    save(URL.createObjectURL(blob),'png',name)
  }catch{
    status(local.pngError,true)
  }finally{URL.revokeObjectURL(url)}
}
$('png').onclick=()=>savePNG(svgURL(false),downloadName(),1320)
function ticketURL(){
  return URL.createObjectURL(new Blob([ticketSVG],{type:'image/svg+xml;charset=utf-8'}))
}
function ticketName(){
  if(annualPass)return 'gitmetro-'+data.year+'-'+theme+'-poster'
  const j=Number($('ticket-month').value)
  return 'gitmetro-'+data.year+'-'+String(j+1).padStart(2,'0')+'-'+theme+'-pass'
}
function ticketPreview(){
  const i=Number($('ticket-month').value)
  const d=MetroData.snapshot(data,$('mask').checked||$('ticket-mask').checked)
  const img=$('ticket-preview')
  if(img.hasAttribute('src'))URL.revokeObjectURL(img.src)
  ticketSVG=annualPass?GitMetro.poster(d,theme):GitMetro.ticket(d,theme,i)
  img.src=ticketURL()
  if(annualPass){
    const {total,peak,routes}=GitMetro.yearStats(d)
    const unit=words?.commits??tr('次提交',total===1?'commit':'commits')
    img.alt=routes.map(r=>r.line.repo+' · '+r.total.toLocaleString(locale)).join(', ')
    const label=new Intl.DateTimeFormat(locale,{month:'short'}).format(new Date(d.year,peak.index,1))
    $('ticket-total').textContent=d.year+' · '+total.toLocaleString(locale)+' '+unit+
      '  ·  '+rideWords.peak+' '+label+' ('+peak.total.toLocaleString(locale)+')'
    return
  }
  const totals=periods[i].counts
  img.alt=d.lines.map((line,j)=>totals[j]?line.repo+' · '+totals[j].toLocaleString(locale):'').filter(Boolean).join(', ')||monthSummary(i)
  $('ticket-total').textContent=monthSummary(i)
  focusMonth(i)
}
function openPass(annual){
  pauseRide()
  annualPass=annual
  $('ticket-info').classList.toggle('annual',annual)
  $('ticket-title').textContent=annual?rideWords.poster:rideWords.ticket
  $('ticket-month').hidden=annual
  $('poster-size').hidden=!annual
  $('ticket-preview').width=annual?1080:1120
  $('ticket-preview').height=annual?1440:560
  const peak=periods.reduce((a,b)=>b.total>a.total?b:a).index
  $('ticket-month').replaceChildren(...periods.map(({index})=>new Option(monthName(index),index)))
  $('ticket-month').value=currentMonth??peak
  $('ticket-mask').checked=true
  $('ticket-mask').disabled=$('mask').checked
  ticketPreview()
  $('ticket-info').showModal()
  $('ticket-info').scrollTop=0
}
$('ticket').onclick=()=>openPass(false)
$('poster').onclick=()=>openPass(true)
$('ticket-info').onclose=()=>{
  const img=$('ticket-preview')
  if($('ticket-info').open)return
  if(img.hasAttribute('src'))URL.revokeObjectURL(img.src)
  img.removeAttribute('src')
  img.alt=''
  $('ticket-total').textContent=''
  ticketSVG=''
}
$('ticket-month').onchange=ticketPreview
$('ticket-mask').onchange=ticketPreview
$('ticket-svg').onclick=()=>save(ticketURL(),'svg',ticketName())
$('ticket-png').onclick=()=>annualPass?savePNG(ticketURL(),ticketName(),2880,2160):savePNG(ticketURL(),ticketName(),1120)
async function weekcardExample(){
  busy=true
  const controls=[...$('form').elements,$('demo'),$('open-data'),$('svg'),$('png'),$('json'),$('share'),$('ticket'),$('poster')]
  controls.forEach(c=>c.disabled=true)
  try{
    const response=await fetch('examples/local.json',{signal:AbortSignal.timeout(8000)})
    if(!response.ok)throw Error('snapshot')
    data=MetroData.readSnapshot(await response.text())
    clearMonth()
    $('year').value=data.year
    busy=false
    paint()
    message()
  }catch{
    status(local.invalid,true)
  }finally{
    busy=false
    controls.forEach(c=>c.disabled=false)
    applyPendingLink()
  }
}
let linkPending=false
function applyPendingLink(){
  if(!linkPending||busy)return
  linkPending=false
  if(!location.hash.startsWith('#map='))return
  try{
    const link=MetroData.readHash(location.hash)
    data=link.data
    theme=link.theme
    $('motion').checked=link.motion&&!reducedMotion.matches
    $('mask').checked=true
    $('year').value=data.year
    $('user').value=''
    clearMonth()
    paint()
    message()
  }catch{
    status(local.badLink,true)
  }
}
window.addEventListener('hashchange',()=>{linkPending=true;applyPendingLink()})
translate()
if(location.hash.startsWith('#map=')){linkPending=true;applyPendingLink()}
else if(location.protocol.startsWith('http') && new URLSearchParams(location.search).get('example')==='weekcard')weekcardExample()
else if(new URLSearchParams(location.search).get('example')==='poster')openPass(true)
