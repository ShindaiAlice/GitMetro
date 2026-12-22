'use strict'
// Optional end-to-end check. Run from the project root with playwright-core.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
async function main(){
  const channel=process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':'chrome')
  const browser=await chromium.launch({channel})
  try{
    const p=await browser.newPage({offline:true,locale:'zh-CN',viewport:{width:1440,height:980},reducedMotion:'reduce'})
    const errors=[]
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
    p.on('pageerror',e=>errors.push(e.message))
    p.setDefaultTimeout(9000)
    const app=pathToFileURL(path.resolve('index.html')).href
    await p.goto(app)
    await p.waitForSelector('#months button')
    const download=async selector=>{
      const event=p.waitForEvent('download')
      await p.click(selector)
      const file=await event
      assert.doesNotMatch(file.suggestedFilename(),/kairo|orbit-ui/)
      return fs.readFileSync(await file.path())
    }
    const passReady=async()=>p.locator('#ticket-preview').evaluate(img=>img.decode())
    assert.equal(await p.locator('#months button').count(),12)
    await p.click('#ticket')
    await passReady()
    assert.equal(await p.inputValue('#ticket-month'),'9')
    assert.match(await p.textContent('#ticket-total'),/100/)
    assert.ok(await p.isChecked('#ticket-mask'))
    const svg=(await download('#ticket-svg')).toString()
    assert.match(svg,/OCT 2025, 100 commits/)
    assert.doesNotMatch(svg,/kairo|orbit-ui|TypeScript/)
    await p.click('#ticket-info .toggle')
    assert.match((await download('#ticket-svg')).toString(),/kairo\/orbit-ui/)
    await p.selectOption('#ticket-month','0')
    await passReady()
    assert.match(await p.textContent('#ticket-total'),/39/)
    await p.keyboard.press('Escape')
    assert.equal(await p.locator('#map .in-month').count(),3)
    await p.focus('#months button:first-child')
    await p.keyboard.press('ArrowLeft')
    assert.equal(await p.getAttribute('#months button:last-child','aria-pressed'),'true')
    await p.keyboard.press('Home')
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.getAttribute('#months button:nth-child(2)','aria-pressed'),'true')
    await p.click('#ride')
    await p.waitForFunction(()=>document.querySelector('#months button:nth-child(4)').getAttribute('aria-pressed')==='true')
    await p.click('#ride')
    assert.equal(await p.getAttribute('#ride','aria-pressed'),'false')
    await p.focus('[data-stop="2-9"]')
    await p.keyboard.press('Enter')
    assert.match(await p.textContent('#detail'),/sprout/)
    assert.equal(await p.locator('#map .in-month').count(),5)
    await p.click('.local-tools .toggle')
    assert.doesNotMatch(await p.textContent('#detail'),/sprout/)
    for(const theme of ['summer','night','paper','mono','sakura']){
      await p.click('#themes [value='+theme+']')
      await p.click('#ticket')
      await passReady()
      assert.ok(await p.isDisabled('#ticket-mask'))
      assert.equal(await p.inputValue('#ticket-month'),'9')
      const png=await download('#ticket-png')
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[2240,1120])
      const pass=(await download('#ticket-svg')).toString()
      assert.ok(pass.includes('project-05'))
      assert.doesNotMatch(pass,/kairo|sprout|lunar|orbit-ui|TypeScript/)
      await p.keyboard.press('Escape')
    }
    for(const lang of ['en','zh-CN','de','ja','ko','pt-BR','es','fr']){
      await p.selectOption('#lang',lang)
      for(const width of [320,390,600,825,981,1200]){
        await p.setViewportSize({width,height:810})
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
          ![...document.querySelectorAll('.journey,#months,.key')].some(el=>el.scrollWidth>el.clientWidth+2)),lang+' at '+width)
      }
      await p.setViewportSize({width:320,height:620})
      await p.click('#ticket')
      await passReady()
      assert.ok(await p.evaluate(()=>{
        const d=document.querySelector('#ticket-info')
        return d.scrollWidth<=d.clientWidth+2&&d.getBoundingClientRect().right<=innerWidth
      }),lang)
      await p.keyboard.press('Escape')
    }
    const snap={version:1,year:2024,user:'private',lines:[{repo:'private/hidden',counts:[1,...Array(11).fill(0)]}]}
    await p.click('#open-data')
    await p.setInputFiles('#local-files',{name:'private.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(snap))})
    await p.waitForFunction(()=>document.getElementById('status').textContent.includes('2024'))
    await p.click('#months button:nth-child(2)')
    assert.equal(await p.locator('.in-month').count(),0)
    await p.click('#ticket')
    const empty=(await download('#ticket-svg')).toString()
    assert.match(empty,/NO ACTIVE LINES/)
    assert.doesNotMatch(empty,/private\/hidden/)
    await p.keyboard.press('Escape')
    const annual=(await download('#svg')).toString()
    assert.match(annual,/viewBox="0 0 1120 660"/)
    assert.doesNotMatch(annual,/month-focus|MONTHLY PASS/)
    assert.deepEqual(errors,[])
    console.log('Passed monthly playback, station sync, ticket masking, five PNG themes, eight languages and idle months.')
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e.stack.slice(0,680));process.exitCode=1})
