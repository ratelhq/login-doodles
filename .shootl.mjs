import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const url = 'http://localhost:8901/login-doodles/'
const sizes = [['d1440',1440,900,false],['d1024',1024,720,false],['d1280',1280,650,false],['m390',390,844,true],['m375',375,667,true]]
for (const [n,w,h,m] of sizes) {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: m, hasTouch: m })
  p.on('pageerror', e => console.log('ERR', e.message))
  p.on('console', e => { if (e.type()==='error') console.log('CERR', e.text()) })
  await p.goto(url, { waitUntil: 'networkidle0' })
  await new Promise(r => setTimeout(r, 1800))
  await p.screenshot({ path: `/tmp/w/loc-${n}.png` })
  await p.close()
}
await b.close()
