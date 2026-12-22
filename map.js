(function(root) {
  const themes = {
    summer: ['#183b31','#f7f7d7','#cedac4','#204439','#28564d','#2c5140','#0b281f',['#ffdb55','#8ad3c6','#92d467','#ff9674','#b4b9fa']],
    paper: ['#f8f8f4','#17232f','#4a5965','#ebece6','#bddde8','#dce9da','#fffefa',['#dc3828','#166bc1','#07876b','#e49314','#8054b6']],
    night: ['#122744','#fff4dc','#b4c9e3','#1c3350','#244873','#1b394a','#0b1c35',['#ff816d','#64baff','#5bdabb','#ffc25d','#c6a2ff']],
    sakura: ['#fff9f3','#502d46','#805566','#f6eae5','#cddfe8','#f6dbe0','#fff2e7',['#ce365c','#7954b3','#098581','#de6a30','#4051a5']],
    mono: ['#fcfcf7','#1c2b2e','#4f5b5f','#efefea','#dce1e0','#e1e5e1','#f8f7ef',['#101d20','#717c80','#33474c','#939c9b','#505b5f']]
  }
  const month = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const sum = a => a.reduce((x,y)=>x+y,0)
  // Coordinates are tracks on an octilinear grid. Adjacent tracks can form a transfer.
  const lanes = [
    [1,1,1,2,2,2,1,0,0,1,1,1],
    [3,3,2,1,0,0,2,2,3,3,3,2],
    [4,5,5,5,4,3,3,4,4,5,5,5],
    [7,7,6,6,6,7,7,6,5,4,4,4],
    [8,8,8,7,8,8,8,8,7,7,7,8]
  ]
  function tracks(n) {
    if(n===5) return lanes
    if(n===4) return [lanes[0],lanes[1],lanes[2],lanes[3]]
    if(n===3) return [lanes[0].map(y=>y+1),[5,5,4,4,4,4,3,3,4,5,5,4],lanes[4].map(y=>y-1)]
    if(n===2) return [[2,2,3,3,2,2,2,3,4,4,3,3],[6,6,5,4,4,5,6,6,5,5,4,4]]
    return [[4,4,3,3,4,4,5,5,4,3,3,4]]
  }
  function path(points) {
    let d = 'M'+points[0]
    for (let i=1;i<points.length;i++) {
      const [x,y] = points[i-1], [u,v] = points[i]
      if(y!==v){
        const sign = Math.sign(v-y), width = Math.min(62,Math.abs(v-y))
        const a = (x+u-width)/2, b = a+width
        d += ` H${a-8} Q${a} ${y} ${a+8} ${y+8*sign} L${b-8} ${v-8*sign} Q${b} ${v} ${b+8} ${v}`
      }
      d += ' H'+u
    }
    return d
  }
  function byMonth(data){
    return month.map((label,index)=>{
      const counts=data.lines.map(line=>line.counts[index])
      return {index,label,counts,total:sum(counts),active:counts.filter(Boolean).length}
    })
  }
  function ticket(data,theme,index){
    if(!Number.isInteger(index)||index<0||index>=month.length)throw Error('Invalid month')
    return render(data,theme,false,byMonth(data)[index])
  }
  function render(data,theme='paper',animate=true,period=null) {
    const {lines,user,year} = data
    const [bg,ink,sub,grid,river,park,card,palette] = themes[theme]
    // Mirror the schematic according to the busiest half of the year.
    const firstHalf=sum(lines.map(l=>sum(l.counts.slice(0,6))))
    const positions = tracks(lines.length).map(row=>!data.demo && firstHalf*2<sum(lines.map(l=>sum(l.counts))) ? row.slice().reverse() : row.slice())
    // Give isolated stations an outward bend when the adjacent corridors are free.
    if(!data.demo && lines.length>2) positions.forEach((row,i)=>{
      for(let j=1;j<11;j++){
        const counts=lines[i].counts
        if(!counts[j] || counts[j-1] || counts[j+1])continue
        const lane=row[j]+(row[j]<4?-1:1)
        if(lane<0 || lane>8 || Math.abs(lane-row[j-1])>2 || Math.abs(lane-row[j+1])>2)continue
        if(!positions.some(other=>other[j]===lane))row[j]=lane
      }
    })
    const colors = []
    const lang = {TypeScript:0,JavaScript:3,Go:1,Vue:2,Python:4,Rust:3,'C#':4,GDScript:1,Swift:0,Java:0}
    for(const l of lines){
      const preferred = palette[lang[l.language]]
      colors.push(preferred && !colors.includes(preferred) ? preferred : palette.find(c=>!colors.includes(c)))
    }
    const x = j => 87+j*86
    const coords = positions.map(row=>row.map((k,j)=>[x(j),289+k*29]))
    const total = sum(lines.map(l=>sum(l.counts)))
    const active = sum(lines.map(l=>l.counts.filter(Boolean).length))
    const t = (a,b,str,size=16,weight=400,color=ink,anchor='start',extra='') =>
      `<text x="${a}" y="${b}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" ${extra}>${esc(str)}</text>`
    const circle = (a,b,r,c,stroke='none',w=0) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
    const fitText=(value,size,width)=>{
      const est=Array.from(value).reduce((n,c)=>n+(/[WM@]/.test(c)?.95:/[. iltjf]/.test(c)?.34:/[A-Z]/.test(c)?.74:.6),0)*size
      return est>width?'textLength="'+width+'" lengthAdjust="spacingAndGlyphs"':''
    }
    const contrast = c => {
      const v = [1,3,5].map(k=>parseInt(c.slice(k,k+2),16))
      return v[0]*.3+v[1]*.59+v[2]*.11>163?'#102737':'#ffffff'
    }
    const badge = (a,b,i,r=14) => circle(a,b,r,colors[i])+t(a,b+r*.36,i+1,r*1.13,700,contrast(colors[i]),'middle')
    const name='@'+user, source=data.demo?'DEMO':data.partial?'PARTIAL':(data.source||'').toUpperCase()
    const stamp = (source?'    /    '+source:'')
    const summer=theme==='summer'
    const fg=theme==='night'?'#fff1cc':ink
    const photo=MetroArt[theme]
    const h=Math.round(570*photo.ratio), y=Math.min(0,Math.max(228-h,Math.round(114-h*photo.y)))
    const seam=theme==='sakura'?566:634
    const accent=({summer:'#ffdb55',paper:'#d83525',night:'#ffb446',sakura:'#cf3956',mono:ink})[theme]
    const tag=photo.place+'  /  '+(theme==='paper'?'CH':'JP')
    const header=summer?`
    <desc>${esc(photo.foliage.name)} · ${photo.foliage.author} · ${photo.foliage.url} · Cropped, tinted and combined. Visual: https://creativecommons.org/licenses/by-sa/4.0/</desc>
    <defs>
      <clipPath id="strip"><rect width="1120" height="228"/></clipPath>
      <linearGradient id="trees"><stop stop-color="white" offset=".74"/><stop stop-color="black" offset="1"/></linearGradient>
      <mask id="blend" maskUnits="userSpaceOnUse" x="0" y="0" width="695" height="228"><rect width="695" height="228" fill="url(#trees)"/></mask>
      <linearGradient id="exposure"><stop stop-color="#032c22" stop-opacity=".87"/><stop offset=".34" stop-color="#0c301e" stop-opacity=".54"/><stop offset=".6" stop-color="#476d29" stop-opacity=".05"/><stop offset="1" stop-color="#315228" stop-opacity=".08"/></linearGradient>
      <linearGradient id="film" x2="0" y2="1"><stop stop-color="#001b15" stop-opacity=".43"/><stop offset=".37" stop-color="#d3e784" stop-opacity=".05"/><stop offset="1" stop-color="#062216" stop-opacity=".51"/></linearGradient>
      <filter id="cinema" color-interpolation-filters="sRGB">
        <feColorMatrix values=".74 .16 .01 0 .016  .08 .85 .03 0 .037  .06 .18 .59 0 .05  0 0 0 1 0"/>
      </filter>
    </defs>
    <g clip-path="url(#strip)">
      <image x="506" y="-93" width="614" height="409" filter="url(#cinema)" href="${photo.src}"/>
      <image width="695" height="927" y="-106" mask="url(#blend)" href="${photo.foliage.src}"/>
      <rect width="1120" height="228" fill="url(#film)"/>
      <rect width="1120" height="228" fill="url(#exposure)"/>
      <g transform="translate(864 22)">
        <path d="M26-22V0M184-22V0" stroke="#102016" stroke-width="3"/>
        <rect width="213" height="45" fill="#091912" rx="2"/>
        <path d="M15 22H41M30 11L41 22 30 33" stroke="#ffdc47" stroke-width="4" fill="none"/>
        ${t(56,20,'小乔站',15,700,'#ffdf54','start','letter-spacing="3"')}
        ${t(56,35,'XIAOQIAO',10,700,'#fffde5','start','letter-spacing="1.4"')}
        <path d="M135 8V37" stroke="#d2e4bb" opacity=".4"/>
        ${t(151,31,'郑州',20,700,'#f7ffe7','start','letter-spacing="2"')}
      </g>
      <path d="M0 226H1120" stroke="#efc83f" stroke-width="4"/>
    </g>` : `
    <defs>
      <clipPath id="window"><path d="M${seam} 0H1120V228H550Z"/></clipPath>
      <linearGradient id="shade" x2="0" y2="1"><stop stop-color="#101928" stop-opacity=".46"/><stop offset="1" stop-color="#101928" stop-opacity="0"/></linearGradient>
    </defs>
    <g clip-path="url(#window)">
      <image x="550" y="${y}" width="570" height="${h}" preserveAspectRatio="none" href="${photo.src}"/>
      <rect x="550" width="570" height="83" fill="url(#shade)"/>
    </g>
    <path d="M${seam-18} 0H${seam-6}L544 228H532Z" fill="${accent}"/>
    <path d="M${seam-27} 0H${seam-24}L526 228H523Z" fill="${accent}"/>
    <path d="M937 14H1120V50H924Z" fill="#0a1622" opacity=".79"/>
    <g transform="translate(944 21)">
      <path d="M10 22Q2 12 2 9A8 8 0 1 1 18 9Q18 12 10 22Z" fill="none" stroke="#fff" stroke-width="2"/>
      <circle cx="10" cy="9" r="3" fill="white"/>
    </g>
    ${t(974,38,tag,14,700,'#fff','start','letter-spacing="1.7" xml:space="preserve"')}

`
    const height=period?560:660
    const title=period?`${user} GitMetro ${period.label} ${year}, ${period.total} commits in ${period.active} repositories`:
      `${user} GitMetro ${year}, ${total} commits in ${lines.length} repositories`
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="${height}" viewBox="0 0 1120 ${height}" font-family="Arial,Helvetica,sans-serif" role="img" aria-label="${esc(title)}">
    <defs>
      <pattern id="city" width="252" height="168" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
        <path d="M-1 0H253V168H-1Z M32 0V84M72 0V168 M118 0V84 M154 0V168 M206 0V168 M0 42H154M154 53H252 M0 124H154 M154 138H252 M46 84V168M109 124V168" fill="none" stroke="${grid}" stroke-width="1"/>
        <path d="M0 84H252M152 0V168" fill="none" stroke="${grid}" stroke-width="3"/>
      </pattern>
      <pattern id="grove" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14L14 0" stroke="${sub}" stroke-width="1.2" opacity=".1"/></pattern>
      <clipPath id="town"><rect y="228" width="1120" height="326"/></clipPath>
    </defs>
    <rect width="1120" height="${height}" fill="${card}"/>
    <desc>${esc(photo.name)} · ${esc(photo.author)} · ${photo.license} · ${esc(photo.url)}</desc>
${header}
    <g transform="translate(40 32)" fill="${accent}">
      <path d="M0 5H10V8H3ZM4 10H10V13H7ZM30 5H40L37 8H30ZM30 10H36L33 13H30ZM12 22L17 16H23L28 22H24L22 20H18L16 22Z"/>
      <rect x="12" y="0" width="16" height="17" rx="4"/>
      <path d="M14 5H26V10H14Z M15 12H18V14H15Z M22 12H25V14H22Z" fill="${card}"/>
    </g>`
    svg+=t(90,49,'GITMETRO',17,700,summer?accent:fg,'start','letter-spacing="2"')
    const credits=(y)=>t(560,y,'Photos · Windmemories (commons.wikimedia.org/?curid=143243977) + Teame01 (commons.wikimedia.org/?curid=169970832)  /  Crop & tint  ·  CC BY-SA 4.0  ·  creativecommons.org/licenses/by-sa/4.0/',11,400,sub,'middle')
    if(period){
      // The ticket carries only this month's active lines. No yearly
      // counts, hidden names or data from a different month are embedded.
      const labels='letter-spacing="1.7"'
      const state=[data.demo?'DEMO':'',data.partial?'PARTIAL':''].filter(Boolean).join(' / ')
      svg+=t(227,49,'/  MONTHLY PASS'+(state?'  /  '+state:''),13,700,sub,'start','letter-spacing="1.1" xml:space="preserve"')
      svg+=t(36,137,period.label+' '+year,74,700,fg,'start','letter-spacing="-2"')
      const last=new Date(Date.UTC(year,period.index+1,0)).getUTCDate()
      const caption=user==='local'?'01 '+period.label+'  —  '+last+' '+period.label:name
      svg+=t(41,190,caption,26,700,summer?accent:fg,'start',fitText(caption,26,450))
      svg+=`<rect y="228" width="1120" height="302" fill="${bg}"/>
        <rect x="814" y="228" width="306" height="302" fill="${card}"/>
        <path d="M814 230V530" fill="none" stroke="${sub}" opacity=".54" stroke-width="2" stroke-dasharray="6 7"/>
        <path d="M0 228H1120 M0 530H1120" fill="none" stroke="${sub}" opacity=".3"/>`
      svg+=t(42,266,'LINE  /  REPOSITORY',14,700,sub,'start',labels)
      svg+=t(768,266,'COMMITS',14,700,sub,'end',labels)
      const peak=Math.max(...period.counts)
      let order=0
      for(const [i,n] of period.counts.entries()){
        if(!n)continue
        const line=lines[i],repo=line.repo.split('/').pop()
        const short=repo.length>25?repo.slice(0,24)+'…':repo
        const y=399+(order++-(period.active-1)/2)*Math.min(65,222/period.active)
        const end=387+Math.round(243*n/peak),color=colors[i]
        svg+=`<g><title>${esc(line.repo)} · ${n} commits</title>`
        svg+=badge(58,y,i,15)+t(90,y+7,short,20,700,ink,'start',fitText(short,20,255))
        svg+=`<path d="M375 ${y}H630" stroke="${sub}" opacity=".33" stroke-width="3" stroke-dasharray="4 6"/>
          <path d="M375 ${y}H${end}" stroke="${color}" stroke-width="10" stroke-linecap="round"/>`
        svg+=circle(end,y,9,card,color,4)+t(768,y+8,n.toLocaleString('en-US'),23,700,ink,'end')+'</g>'
      }
      if(!period.active){
        svg+=`<path d="M48 390H766" stroke="${sub}" stroke-width="4" stroke-dasharray="7 8"/>`
        svg+=circle(48,390,9,card,sub,3)+circle(766,390,9,card,sub,3)
        svg+=`<rect x="279" y="365" width="256" height="50" rx="25" fill="${card}" stroke="${sub}"/>`
        svg+=t(407,396,'NO ACTIVE LINES',16,700,sub,'middle',labels)
      }
      svg+=t(967,281,'TOTAL COMMITS',15,700,sub,'middle',labels)
      const count=period.total.toLocaleString('en-US')
      svg+=t(967,368,count,Math.min(86,Math.floor(380/count.length)),700,summer?accent:fg,'middle')
      svg+=t(967,409,period.active+(period.active===1?' ACTIVE LINE':' ACTIVE LINES'),16,700,ink,'middle',labels)
      svg+=`<path d="M863 452H1072" stroke="${sub}" stroke-width="2"/>`
      for(let j=0;j<12;j++)svg+=circle(863+j*19,452,j===period.index?7:3.5,j===period.index?ink:card,sub,1.6)
      svg+=t(967,494,'MONTH  '+String(period.index+1).padStart(2,'0')+'  /  12',15,700,sub,'middle',labels)
      svg+=summer?credits(550):t(560,550,'Photo · '+photo.author+'  /  '+photo.license+'  ·  Wikimedia Commons',13,400,sub,'middle')
      return svg+'</svg>'
    }
    svg+=t(227,49,'/   '+year+stamp,15,700,sub,'start','letter-spacing="1.5" xml:space="preserve"')
    const size=Math.min(67,Math.floor(825/(name.length+1)))
    const fit=name.length>6?'textLength="'+Math.min(480,Math.floor(name.length*size*.56))+'" lengthAdjust="spacingAndGlyphs"':''
    svg+=t(36,122-(67-size)*.29,name,size,700,fg,'start',fit+' letter-spacing="'+(-size*.028)+'"')
    ;[[40,total.toLocaleString('en-US'),'COMMITS'],[215,lines.length,'LINES'],[357,active,'STATIONS']].forEach(([a,num,label])=>{
      svg+=t(a,177,num,30,700,summer?accent:fg)+t(a,199,label,13,700,sub,'start','letter-spacing="1.7"')
    })
    svg+=`<path d="M175 155V197M317 155V197" stroke="${sub}" stroke-width="1.4" opacity=".35"/>
    <g clip-path="url(#town)">
      <rect y="228" width="1120" height="326" fill="${bg}"/>
      <rect y="228" width="1120" height="326" fill="url(#city)"/>
      <path d="M-54 424L399 221 821 596 M640 65L829 489 1150 346 M160 150L381 641" stroke="${card}" stroke-width="8" fill="none"/>
      <path fill="${park}" d="M60 374l101 -45 23 51 -101 45Z M321 251l91 -41 28 60 -91 41Z M705 469l81 -36 35 78 -81 36Z M944 292l173 -77 25 57 -173 77Z M251 501l68 -30 37 83 -68 30Z"/>
      <path fill="url(#grove)" d="M60 374l101 -45 23 51 -101 45Z M321 251l91 -41 28 60 -91 41Z M705 469l81 -36 35 78 -81 36Z M944 292l173 -77 25 57 -173 77Z M251 501l68 -30 37 83 -68 30Z"/>
      <path d="M206 580C215 425 518 521 545 356S688 351 776 235 S812 125 935 71" stroke="${river}" stroke-width="24" fill="none"/>
      <path d="M303 437l20 49 M516 368l55 12 M709 254l37 44" stroke="${card}" stroke-width="7"/>
      <path d="M0 228H1120" stroke="${card}" opacity=".6" stroke-width="88"/>
      <path d="M0 228H1120" stroke="${ink}" opacity=".18" stroke-width="2"/>
    </g>
    <path d="M0 554H1120" stroke="${sub}" stroke-width="1.4" opacity=".45" stroke-dasharray="5 5"/>`
    month.forEach((m,j)=>{
      svg+=t(x(j),258,m,14,700,sub,'middle','letter-spacing="1.6"')
    })

    let markers='',trains=''
    lines.forEach((l,i)=>{
      const points=coords[i], c=colors[i], start=l.counts.findIndex(Boolean), end=l.counts.findLastIndex(Boolean)
      const d=path(points.slice(start,end+1))
      const all=path(points)
      svg+=`<g fill="none" stroke-linejoin="round" stroke-linecap="round">
        <path d="M51 ${points[0][1]}H87 ${all} H1070" stroke="${c}" stroke-width="4.5" stroke-dasharray="3 8" opacity=".59"/>
        <path d="${d}" stroke="${bg}" stroke-width="15"/>
        <path d="${d}" stroke="${c}" stroke-width="8.5"/></g>`
      markers+=badge(39,points[0][1],i)+badge(1081,points[11][1],i)
      if(animate && start!==end) {
        trains+=`<g pointer-events="none"><animateMotion dur="${14+i*3}s" begin="-${i*4+2}s" repeatCount="indefinite" rotate="auto" path="${d}"/>
        <rect x="-17" y="-8" width="34" height="16" rx="6" fill="${card}" stroke="${ink}" stroke-width="2.2"/>
        <path d="M-10 -3v6M-4 -3v6M2 -3v6" stroke="${ink}" stroke-width="4"/><path d="M10 -4v8" stroke="${c}" stroke-width="6"/></g>`
      }
    })
    month.forEach((m,j)=>{
      const stops = lines.map((l,i)=>({y:coords[i][j][1],n:l.counts[j],i})).filter(s=>s.n).sort((a,b)=>a.y-b.y)
      for(let k=1;k<stops.length;k++) {
        const a=stops[k-1].y,b=stops[k].y
        if(b-a<=30) markers+=`<path d="M${x(j)} ${a}V${b}" stroke="${ink}" stroke-width="15"/><path d="M${x(j)} ${a}V${b}" stroke="${card}" stroke-width="10"/>`
      }
      for(const {i,y,n} of stops){
        const radius=6.8+Math.min(4,Math.floor(Math.sqrt(n)/1.4))
        markers+=`<g data-stop="${i}-${j}"><title>${esc(lines[i].repo)} · ${m} · ${n} commits</title>${circle(x(j),y,radius,card,ink,2.6)}${circle(x(j),y,Math.max(2.1,radius-5.4),colors[i])}</g>`
      }
    })
    if(lines.length<=2){
      lines.forEach((l,i)=>{
        const peak=Math.max(...l.counts), j=l.counts.indexOf(peak)
        const [cx,cy]=coords[i][j], up=i===0, a=Math.min(861,Math.max(29,cx-115)), b=up?278:476
        const name=l.repo.split('/').pop()
        const trimmed=name.length>21?name.slice(0,20)+'…':name
        markers+=`<path d="M${cx} ${cy+(up?-13:13)}V${up?b+54:b}" stroke="${ink}" stroke-width="2"/>
        <rect x="${a}" y="${b}" width="230" height="54" rx="7" stroke="${colors[i]}" stroke-width="2" fill="${card}"/>`
        markers+=t(a+14,b+20,month[j]+'  /  '+peak+(peak===1?' COMMIT':' COMMITS'),14,700,sub)+t(a+14,b+41,trimmed,17,700,ink,'start',fitText(trimmed,17,199))
      })
    }
    svg+=markers+trains
    const step=1080/lines.length
    if(summer)svg+='<g transform="translate(0 -10)">'
    lines.forEach((l,i)=>{
      const a=20+step*i, full=l.repo.split('/').pop()
      const limit=lines.length<=2?32:15
      const name=full.length>limit?full.slice(0,limit-1)+'…':full
      svg+=`<g><title>${esc(l.repo)}</title>`+badge(a+34,604,i,16)+t(a+61,600,name,Math.min(20,(step-69)*1.5/name.length),700,ink,'start',fitText(name,Math.min(20,(step-69)*1.5/name.length),step-74))
      const meta=(l.language||'Other').slice(0,12)+'  ·  '+sum(l.counts)
      svg+=t(a+61,624,meta,15,400,sub,'start',meta.length>18?fitText(meta,15,step-74):'')+'</g>'
    })
    if(summer){
      svg+='</g>'
      svg+=credits(649)
    }
    return svg+'</svg>'
  }
  root.GitMetro={render,themes,month,byMonth,ticket}
})(globalThis)
