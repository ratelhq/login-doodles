import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await b.newPage()
await p.setViewport({ width: 1440, height: 900 })
await p.goto('http://localhost:8901/login-doodles/', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1200))
// sweep the mouse from the card center outward and across, record any doodle center inside form rect
let bad = 0
const check = () => p.evaluate(() => {
  const f = document.querySelector('[data-form]').getBoundingClientRect()
  return [...document.querySelectorAll('.doodle')].filter(d => { const r = d.getBoundingClientRect(); const cx=(r.left+r.right)/2, cy=(r.top+r.bottom)/2; return cx>f.left&&cx<f.right&&cy>f.top&&cy<f.bottom }).length
})
for (let y = 60; y < 860; y += 40) for (let x = 20; x < 1420; x += 20) { await p.mouse.move(x, y); if (x%200===0) bad += await check() }
console.log('doodles inside form:', bad)
await b.close()
