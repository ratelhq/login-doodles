import puppeteer from 'puppeteer-core'
import { spawn } from 'child_process'
const srv = spawn('python3', ['-m','http.server','8905'], { cwd: '/tmp/w/www', stdio: 'ignore' })
await new Promise(r => setTimeout(r, 1000))
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const themes = process.argv[2].split(','), vs=[2,3]
for (const v of vs) for (const theme of themes) for (const [n,w,h,m] of [['d',1440,900,0],['m',390,844,1]]) {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h, isMobile: !!m, hasTouch: !!m, deviceScaleFactor: m?2:1 })
  p.on('pageerror', e => console.log('ERR', e.message))
  await p.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme)
  await p.goto(`http://localhost:8905/login-doodles/?v=${v}`, { waitUntil: 'networkidle0' })
  await new Promise(r => setTimeout(r, 2500))
  await p.screenshot({ path: `/tmp/w/v${v}-${theme}-${n}.png` })
  await p.close()
}
await b.close(); srv.kill()
