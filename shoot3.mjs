import puppeteer from 'puppeteer-core'
import { spawn } from 'child_process'
const srv = spawn('python3', ['-m','http.server','8904'], { cwd: '/tmp/w/www', stdio: 'ignore' })
await new Promise(r => setTimeout(r, 1000))
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const tag = process.argv[2]
for (const [n,w,h,m] of [['d1440',1440,900,0],['d1920',1920,1080,0],['m390',390,844,1]]) for (const theme of ['dark','light']) {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h, isMobile: !!m, hasTouch: !!m, deviceScaleFactor: m?2:1 })
  p.on('pageerror', e => console.log('ERR', e.message))
  await p.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme)
  await p.goto('http://localhost:8904/login-doodles/', { waitUntil: 'networkidle0' })
  await new Promise(r => setTimeout(r, 1800))
  await p.mouse.move(w*0.3, h*0.3)
  await new Promise(r => setTimeout(r, 700))
  await p.screenshot({ path: `/tmp/w/${tag}-${theme}-${n}.png` })
  await p.close()
}
await b.close(); srv.kill()
