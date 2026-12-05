import { chromium } from 'playwright'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 300, height: 300 } })
await page.goto('http://localhost:5199/sparta-mark.svg')
await page.screenshot({ path: '/tmp/shots/logo-check.png' })
await browser.close()
console.log('ok')
