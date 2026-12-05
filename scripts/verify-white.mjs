import { chromium } from 'playwright'

const base = 'http://localhost:5199'
const out = '/tmp/shots'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

await page.goto(base, { waitUntil: 'networkidle' }).catch(() => {})
// Asegura academia Sparta
await page.getByRole('button', { name: 'Sparta' }).click().catch(() => {})
await page.waitForTimeout(1200)
await page.screenshot({ path: `${out}/w01-landing-sparta-white.png`, fullPage: true })

await page.goto(`${base}/login`, { waitUntil: 'networkidle' }).catch(() => {})
await page.waitForTimeout(700)
await page.screenshot({ path: `${out}/w02-login-white.png` })
await page.getByText('ENTRAR COMO ADMIN').click()
await page.waitForURL('**/panel')
await page.waitForTimeout(900)
await page.screenshot({ path: `${out}/w03-dashboard-white.png` })

await page.goto(`${base}/panel/alumnos`).catch(() => {})
await page.waitForTimeout(900)
await page.screenshot({ path: `${out}/w04-alumnos-white.png` })

await page.goto(`${base}/panel/identidad`).catch(() => {})
await page.waitForTimeout(900)
await page.screenshot({ path: `${out}/w05-identidad-white.png` })

await page.goto(`${base}/panel/asistencia`).catch(() => {})
await page.waitForTimeout(700)
await page.screenshot({ path: `${out}/w06-checkin-white.png` })

// mobile landing
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } })
await mob.goto(base).catch(() => {})
await mob.getByRole('button', { name: 'Sparta' }).click().catch(() => {})
await mob.waitForTimeout(1200)
await mob.screenshot({ path: `${out}/w07-landing-mobile-white.png` })

await browser.close()
console.log('DONE')
