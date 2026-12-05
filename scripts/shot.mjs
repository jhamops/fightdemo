import { chromium } from 'playwright'
const [,, url, out, w='1440', h='900', full='false'] = process.argv
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: +w, height: +h } })
await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 }).catch(()=>{})
await page.waitForTimeout(1500)
await page.screenshot({ path: out, fullPage: full === 'true' })
await browser.close()
