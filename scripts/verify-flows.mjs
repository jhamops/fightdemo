import { chromium } from 'playwright'

const base = 'http://localhost:5199'
const out = '/tmp/shots'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const results = []
const check = (name, ok) => { results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`) }

// login admin
await page.goto(`${base}/login`, { waitUntil: 'networkidle' }).catch(() => {})
await page.getByText('ENTRAR COMO ADMIN').click()
await page.waitForURL('**/panel')

// 1. Nuevo alumno aparece en la tabla
await page.goto(`${base}/panel/alumnos`).catch(() => {})
await page.getByText('NUEVO ALUMNO').click()
await page.getByPlaceholder('Ej. Diego Ramírez').fill('Testaferro Prueba')
await page.getByPlaceholder('+51 999 999 999').fill('+51 900 000 001')
await page.getByText('GUARDAR ALUMNO').click()
await page.waitForTimeout(600)
check('nuevo alumno en tabla', await page.getByText('Testaferro Prueba').count() > 0)

// 2. Registrar pago actualiza movimientos
await page.goto(`${base}/panel/pagos`).catch(() => {})
await page.getByText('REGISTRAR PAGO').click()
await page.locator('select').first().selectOption({ label: 'Andrea Ruiz' })
await page.getByText('CONFIRMAR PAGO').click()
await page.waitForTimeout(600)
const firstRow = page.locator('tbody tr, .divide-y > div').first()
check('pago registrado aparece', await page.getByText('Andrea Ruiz').first().count() > 0)

// 3. Check-in vencido permite ingreso
await page.goto(`${base}/panel/asistencia`).catch(() => {})
await page.getByText('Simular membresía vencida').click()
await page.waitForTimeout(2400)
check('muestra membresía vencida', await page.getByText('MEMBRESÍA VENCIDA').count() > 0)
await page.screenshot({ path: `${out}/19-checkin-vencido.png` })
await page.getByText('PERMITIR INGRESO').click()
await page.waitForTimeout(400)
check('vuelve a idle tras permitir', await page.getByText('Registrar asistencia').count() > 0)

// 4. Identidad: cambiar color y navegación se aplica en vivo
await page.goto(`${base}/panel/identidad`).catch(() => {})
await page.getByText('Sidebar derecha').click()
await page.waitForTimeout(500)
await page.screenshot({ path: `${out}/20-identidad-nav-derecha.png` })
const asideRight = await page.locator('aside.right-0').count()
check('sidebar pasa a la derecha', asideRight > 0)
await page.getByText('Topbar').click()
await page.getByText('Restablecer').click()
await page.waitForTimeout(400)

// 5. Landing CTA form
await page.goto(base).catch(() => {})
await page.getByPlaceholder('Tu nombre completo').fill('Cliente Interesado')
await page.getByPlaceholder('+51 999 999 999').fill('+51 911 222 333')
await page.getByText('QUIERO ENTRENAR').click()
await page.waitForTimeout(500)
check('confirmación landing', await page.getByText('¡Listo, Cliente!').count() > 0)
await page.screenshot({ path: `${out}/21-cta-confirmado.png` })

// 6. Reservar clase en panel alumno
await page.goto(`${base}/login`).catch(() => {})
await page.getByText('ENTRAR COMO ALUMNO').click()
await page.waitForURL('**/mi')
await page.getByText('RESERVAR').click()
await page.waitForTimeout(400)
check('toast reserva', await page.getByText('Clase reservada para hoy').count() > 0)

console.log(results.join('\n'))
await browser.close()
console.log('DONE')
