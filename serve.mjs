// Loopback-only preview server. Exposes a fixed list of files and public stats.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import './data.js'
const files = {'/':'text/html','/index.html':'text/html','/inter.woff2':'font/woff2','/style.css':'text/css','/locales.js':'text/javascript','/app.js':'text/javascript','/art.js':'text/javascript','/map.js':'text/javascript','/data.js':'text/javascript'}
files['/examples/local.json']='application/json'
const server=createServer(async (req,res)=>{
  if(req.headers.host!==server.address().address+':'+server.address().port ||
    req.method!=='GET' || req.headers['sec-fetch-site']==='cross-site') return res.writeHead(403).end()
  const {pathname,searchParams}=new URL(req.url,'http://localhost')
  if(pathname==='/stats'){
    res.setHeader('Content-Type','application/json')
    const args=[searchParams.get('user')||'',Number(searchParams.get('year'))]
    try{
      const result=process.env.GITMETRO_TOKEN?
        await MetroData.graph(...args,process.env.GITMETRO_TOKEN):await MetroData.search(...args)
      res.end(JSON.stringify(result))
    }catch(e){
      res.end(JSON.stringify({error:['username','year','missing','empty','rate'].includes(e.message)?e.message:'request'}))
    }
    return
  }
  if(!Object.hasOwn(files,pathname))return res.writeHead(404).end()
  try{
    const file=await readFile(new URL('.'+(pathname==='/'?'/index.html':pathname),import.meta.url))
    res.setHeader('Content-Type',files[pathname])
    res.end(file)
  }catch{res.writeHead(500).end()}
})
server.listen(0,'127.0.0.1',()=>{
  const address='http://127.0.0.1:'+server.address().port+'/?local=1'
  console.log(address)
  if(process.platform==='win32' && process.argv.includes('--open'))execFile('explorer.exe',[address])
})
