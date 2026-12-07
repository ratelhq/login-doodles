import puppeteer from 'puppeteer-core'
import { spawn } from 'child_process'
const srv = spawn('python3', ['-m','http.server','8901'], { cwd: '/tmp/w/www', stdio: 'ignore' })
await new Promise(r => setTimeout(r, 1200))
const base = process.argv[2] || 'http://localhost:8901/login-doodles/'
const pre = process.argv[3] || 'loc'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const sizes = [['d1440',1440,900,false],['d1024',1024,720,false],['m390',390,844,true],['m375',375,667,true]]
for (const theme of ['dark','light']) for (const [n,w,h,m] of sizes) {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: m, hasTouch: m })
  p.on('pageerror', e => console.log('ERR', e.message))
  await p.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme)
  await p.goto(base, { waitUntil: 'networkidle0' })
  await new Promise(r => setTimeout(r, 1800))
  await p.screenshot({ path: `/tmp/w/${pre}-${theme}-${n}.png` })
  if (n==='d1440' && theme==='dark') {
    await p.click('.co-switch'); await new Promise(r => setTimeout(r, 600))
    console.log('after click class:', await p.evaluate(() => document.documentElement.className + ' ' + localStorage.getItem('theme')))
  }
  await p.close()
}
await b.close(); srv.kill()
