import { Browser, sleep } from 'file:///C:/Users/MrDona/.cache/opencode/skills/f504d85837f9443463d55edddca93dc49631828f/taste-skill/scripts/lib/cdp.mjs'
import { probe, frame, layout, app } from 'file:///C:/Users/MrDona/.cache/opencode/skills/f504d85837f9443463d55edddca93dc49631828f/taste-skill/scripts/lib/probe.mjs'
import { judge, judgeLayout, judgeApp, APP_SKIP } from 'file:///C:/Users/MrDona/.cache/opencode/skills/f504d85837f9443463d55edddca93dc49631828f/taste-skill/scripts/lib/rules.mjs'

const SEED = `try{localStorage.setItem('berita-sekolah-demo-session', JSON.stringify({id:'00000000-0000-4000-8000-000000000001',email:'admin@harapanbangsa.sch.id',full_name:'Arif Wibowo',role:'admin'}))}catch(e){}`
const paths = process.argv.slice(2)
const allow = [...APP_SKIP]
const browser = await Browser.launch()
for (const path of paths) {
  console.log('\n=== ' + path + ' ===')
  for (const width of [1440, 768, 390]) {
    const height = width === 1440 ? 900 : width === 768 ? 1024 : 844
    const page = await browser.newPage({ width, height, mobile: width < 600 })
    await page.send('Page.addScriptToEvaluateOnNewDocument', { source: SEED })
    await page.goto('http://localhost:5173' + path, { settleMs: 1200 })
    await sleep(500)
    const m = await page.eval(probe)
    const lay = await page.eval(layout)
    const appM = await page.eval(app)
    let findings = [...judge(m, { width, allow }), ...judgeLayout(lay, { width, allow }), ...judgeApp(appM, m, { width, allow: [] })]
    const screens = Math.min(11, Math.max(0, Math.ceil(m.page.height / height) - 1))
    const frames = [await page.eval(frame).catch(() => null)]
    for (let i = 1; i <= screens; i++) {
      await page.eval(`window.scrollTo({top:${i * height},behavior:'instant'})`)
      await page.wheel(2)
      await sleep(450)
      frames.push(await page.eval(frame).catch(() => null))
    }
    const covered = [...new Map(frames.filter(Boolean).flatMap((f) => f.covered.map((c) => [c.text, c]))).values()]
    if (covered.length) findings.push({ level: 'FAIL', id: 'covered-text', message: 'covered: ' + covered.map((c) => c.text).join(', ') })
    const unique = [...new Map(findings.map((f) => [f.id, f])).values()]
    console.log(width + 'px:', unique.length ? unique.map((f) => `${f.level} ${f.id}: ${f.message}`).join('\n  ') : '0 findings')
    await page.send('Target.closeTarget', { targetId: page.targetId }).catch(() => {})
  }
}
await browser.close()
