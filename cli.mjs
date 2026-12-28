#!/usr/bin/env node
import './data.js'
import './art.js'
import './map.js'
import {readFile,stat,writeFile} from 'node:fs/promises'

const [user,year=String(new Date().getUTCFullYear()),...options]=process.argv.slice(2)
const ticket=user==='--ticket'
const poster=user==='--poster'
const month=ticket?options.shift():null
const [theme='paper',...rest]=options
const link=user==='--link'
const [file='metro.svg',motion='on']=link?[undefined,...rest]:rest
if(!user || user==='--help'){
  console.log('node cli.mjs USER [YEAR] [summer|paper|night|sakura|mono] [out.svg] [on|off]\nnode cli.mjs --snapshot FILE.json [THEME] [out.svg] [on|off]\nnode cli.mjs --link FILE.json [THEME] [on|off]\nnode cli.mjs --ticket FILE.json MONTH [THEME] [out.svg] (months 1–12, names hidden)\nnode cli.mjs --poster FILE.json [THEME] [out.svg] (annual poster, names hidden)\nUse --demo as USER for the sample, or set GITMETRO_TOKEN for GraphQL.')
  process.exit(user?0:1)
}
try{
  if(!Object.hasOwn(GitMetro.themes,theme) || !file.endsWith('.svg') || !['on','off'].includes(motion)) throw Error('Invalid theme, output extension or animation option')
  const token=process.env.GITMETRO_TOKEN
  let data
  if(user==='--snapshot'||link||ticket||poster){
    if(poster&&rest.length>1)throw Error('Use --poster FILE.json [THEME] [out.svg]')
    if(ticket&&(!/^(?:0?[1-9]|1[0-2])$/.test(month)||rest.length>1))throw Error('Use --ticket FILE.json MONTH [THEME] [out.svg]')
    if(link && rest.length>1)throw Error('Use --link FILE.json [THEME] [on|off]')
    if(!process.argv[3] || !year.toLowerCase().endsWith('.json') || (await stat(year)).size>2*1024*1024)
      throw Error('Expected a snapshot JSON file up to 2 MiB')
    data=MetroData.readSnapshot(await readFile(year,'utf8'))
  }else data=user==='--demo'?MetroData.demo:token?await MetroData.graph(user,Number(year),token):await MetroData.search(user,Number(year))
  if(data.partial)console.warn('Partial results: some activity may be missing.')
  if(poster){
    const output=rest[0]||'poster.svg'
    await writeFile(output,GitMetro.poster(MetroData.snapshot(data,true),theme),{flag:'wx'})
    console.log(data.year+' → '+output)
  }else if(ticket){
    const output=rest[0]||'ticket.svg'
    await writeFile(output,GitMetro.ticket(MetroData.snapshot(data,true),theme,Number(month)-1),{flag:'wx'})
    console.log(data.year+'-'+month.padStart(2,'0')+' → '+output)
  }else if(link){
    console.log('https://shindaialice.github.io/GitMetro/'+MetroData.shareHash(data,theme,motion==='on'))
  }else{
    await writeFile(file,GitMetro.render(data,theme,motion==='on'))
    console.log('@'+data.user+' · '+data.year+' → '+file)
  }
}catch(e){
  console.error('GitMetro:',e.message)
  process.exitCode=1
}
