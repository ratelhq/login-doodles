import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
for (const theme of ['dark','light']) for (const [n,w,h,m] of [['d',1440,900,0],['m',390,844,1]]) {
  const p = await b.newPage()
  await p.setViewport({ width: w, height: h, isMobile: !!m, hasTouch: !!m, deviceScaleFactor: m?2:1 })
  const errs=[]; p.on('pageerror', e => errs.push(e.message))
  await p.evaluateOnNewDocument((t) => localStorage.setItem('theme', t), theme)
  await p.goto('https://ratelhq.github.io/login-doodles/', { waitUntil: 'networkidle0' })
  await new Promise(r => setTimeout(r, 1500))
  const t1 = await p.evaluate(()=>document.querySelector('.iso-col')&&getComputedStyle(document.querySelector('.iso-col')).animationName)
  await p.screenshot({ path: `/tmp/w/L2-${theme}-${n}.png` })
  const btns = await p.$$eval('button', bs => bs.map(x=>x.innerText.trim().slice(0,30)||x.getAttribute('aria-label')))
  // privacy expand
  const priv = (await p.$$('button')).find
  await p.evaluate(()=>{ [...document.querySelectorAll('button')].find(x=>/Confidentialit/.test(x.innerText))?.click() })
  await new Promise(r=>setTimeout(r,600))
  await p.evaluate(()=>{ [...document.querySelectorAll('button')].find(x=>/Empreinte/.test(x.innerText))?.click() })
  await new Promise(r=>setTimeout(r,700))
  await p.screenshot({ path: `/tmp/w/L2-${theme}-${n}-int.png` })
  const scrollW = await p.evaluate(()=>document.documentElement.scrollWidth)
  console.log(theme,n,'anim',t1,'scrollW',scrollW,'btns',JSON.stringify(btns),'errs',errs.join('|'))
  await p.close()
}
await b.close()
