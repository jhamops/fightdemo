import { chromium } from 'playwright'

const base = 'http://localhost:5199'
const out = '/tmp/shots'
const browser = await chromium.launch()

async function shot(page, name, opts = {}) {
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: opts.full ?? false })
  console.log('ok', name)
}

// ---- Desktop 1440x900 ----
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(base, { waitUntil: 'networkidle' }).catch(() => {})
await shot(page, '01-landing-full', { full: true })

// Login
await page.goto(`${base}/login`, { waitUntil: 'networkidle' }).catch(() => {})
await shot(page, '02-login')
await page.getByText('ENTRAR COMO ADMIN').click()
await shot(page, '03-dashboard')

// Alumnos
await page.goto(`${base}/panel/alumnos`).catch(() => {})
await shot(page, '04-alumnos')

// Perfil alumno
await page.goto(`${base}/panel/alumnos/st1`).catch(() => {})
await shot(page, '05-perfil')

// Membresías
await page.goto(`${base}/panel/membresias`).catch(() => {})
await shot(page, '06-membresias')

// Pagos
await page.goto(`${base}/panel/pagos`).catch(() => {})
await shot(page, '07-pagos')

// Check-in + simulación QR ok
await page.goto(`${base}/panel/asistencia`).catch(() => {})
await shot(page, '08-checkin')
await page.getByText('ESCANEAR QR').click()
await page.waitForTimeout(2600)
await shot(page, '09-checkin-ok')

// Horarios
await page.goto(`${base}/panel/horarios`).catch(() => {})
await shot(page, '10-horarios')

// Identidad
await page.goto(`${base}/panel/identidad`).catch(() => {})
await shot(page, '11-identidad')

// Panel alumno
await page.goto(`${base}/login`).catch(() => {})
await page.getByText('ENTRAR COMO ALUMNO').click()
await shot(page, '12-panel-alumno', { full: true })

// ---- Bulls FC ----
await page.goto(base).catch(() => {})
await page.getByRole('button', { name: 'Bulls FC' }).click()
await shot(page, '13-landing-bulls', { full: true })

await page.goto(`${base}/login`).catch(() => {})
await page.getByText('ENTRAR COMO ADMIN').click()
await shot(page, '14-dashboard-bulls')
await page.goto(`${base}/panel/alumnos`).catch(() => {})
await shot(page, '15-alumnos-bulls')

// ---- Mobile 390x844 (Sparta) ----
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } })
await mob.goto(base).catch(() => {})
await mob.getByRole('button', { name: 'Sparta' }).click()
await shot(mob, '16-landing-mobile')
await mob.goto(`${base}/login`).catch(() => {})
await mob.getByText('ENTRAR COMO ADMIN').click()
await shot(mob, '17-dashboard-mobile')
await mob.goto(`${base}/panel/asistencia`).catch(() => {})
await shot(mob, '18-checkin-mobile')

await browser.close()
console.log('DONE')
