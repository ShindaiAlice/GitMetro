#!/usr/bin/env node
import './data.js'
import './art.js'
import './map.js'
import {writeFile} from 'node:fs/promises'

const [user,year=String(new Date().getUTCFullYear()),theme='paper',file='metro.svg',motion='on']=process.argv.slice(2)
if(!user || user==='--help'){
  console.log('node cli.mjs USER [YEAR] [summer|paper|night|sakura|mono] [out.svg] [on|off]\nUse --demo as USER for the sample, or set GITMETRO_TOKEN for GraphQL.')
  process.exit(user?0:1)
}
try{
  if(!Object.hasOwn(GitMetro.themes,theme) || !file.endsWith('.svg') || !['on','off'].includes(motion)) throw Error('Invalid theme, output extension or animation option')
  const token=process.env.GITMETRO_TOKEN
  const data=user==='--demo'?MetroData.demo:token?await MetroData.graph(user,Number(year),token):await MetroData.search(user,Number(year))
  if(data.partial)console.warn('Partial results: GitHub API limit or incomplete search.')
  await writeFile(file,GitMetro.render(data,theme,motion==='on'))
  console.log('@'+data.user+' · '+data.year+' → '+file)
}catch(e){
  console.error('GitMetro:',e.message)
  process.exitCode=1
}
