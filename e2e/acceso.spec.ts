import { expect, test } from '@playwright/test'
import { adminLogin, apiUrl, backendOrigin } from './urls'
import { readFile } from 'node:fs/promises'

test('El frontend solo sirve rutas públicas y recursos existentes', async ({ request }) => {
  for (const path of [
    '/api/v1/capas',
    '/admin',
    '/admin/login',
    '/admin/dashboard',
    '/__panel',
    '/config.js',
    '/index.html',
    '/ruta-inexistente',
    '/assets/falta.js',
    '/minas/falta.jpg',
  ]) {
    const r = await request.get(path, { maxRedirects: 0 })
    expect(r.status(), path).toBe(404)
    expect(await r.text()).not.toContain('id="root"')
  }
  expect((await request.get('/healthz')).status()).toBe(200)
  expect((await request.get('/verificar')).status()).toBe(200)
})

test('El backend conserva los 404 anónimos y el ingreso administrativo', async ({
  page,
  request,
}) => {
  for (const path of [
    '/admin',
    '/admin/',
    '/admin/2fa',
    '/admin/dashboard',
    '/admin/login/',
    '/admin/usuarios',
    '/admin/logout',
    '/api/v1/usuarios',
    '/api/v1/admin/capas',
    '/api/v1/auditoria',
  ]) {
    const r = await request.get(backendOrigin + path, { maxRedirects: 0 })
    expect(r.status(), path).toBe(404)
    expect(r.headers().location).toBeUndefined()
  }
  await page.goto('/?gestion=1')
  await page.getByRole('link', { name: 'Acceder a administración' }).click()
  await expect(page).toHaveURL(adminLogin)
  await expect(page.getByRole('heading', { name: 'Acceso de administración' })).toBeVisible()
  await expect(page.getByLabel('Correo electrónico')).toBeVisible()
  await expect(page.getByLabel(/Cuánto es/)).toBeVisible()
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 320)
  await page.screenshot({ path: 'test-results/capturas/acceso-admin.png' })
})

test('Dos orígenes, políticas de seguridad y CORS con credenciales', async ({
  page,
  request,
  baseURL,
}) => {
  expect(backendOrigin).not.toBe(baseURL)
  const calls: string[] = []
  const violations: string[] = []
  page.on('request', (r) => calls.push(r.url()))
  page.on('console', (m) => {
    if (/content.security.policy|refused to load/i.test(m.text())) violations.push(m.type())
  })
  const home = await page.goto('/', { waitUntil: 'networkidle' })
  const policy = home!.headers()['content-security-policy']
  expect(policy).toContain("connect-src 'self' " + backendOrigin)
  expect(policy).toContain("font-src 'self'")
  expect(policy).not.toMatch(/\*|googleapis|gstatic/)
  expect(violations).toEqual([])
  expect(calls).toContain(apiUrl('/capas'))
  expect(calls).toContain(apiUrl('/sesion'))
  expect(
    calls.some((url) => url.startsWith(baseURL + '/api/') || /googleapis|gstatic/.test(url)),
  ).toBe(false)
  expect(calls.some((url) => url.startsWith(baseURL + '/assets/') && url.endsWith('.woff2'))).toBe(
    true,
  )
  expect((await request.get(apiUrl('/ready'))).status()).toBe(200)
  for (const method of ['POST', 'PATCH', 'DELETE']) {
    const cors = await request.fetch(apiUrl('/sesion'), {
      method: 'OPTIONS',
      headers: {
        Origin: baseURL!,
        'Access-Control-Request-Headers': 'Content-Type, X-CSRF-Token',
        'Access-Control-Request-Method': method,
      },
    })
    expect(cors.status()).toBe(204)
    expect(cors.headers()['access-control-allow-origin']).toBe(baseURL)
    expect(cors.headers()['access-control-allow-credentials']).toBe('true')
    expect(cors.headers()['access-control-allow-headers']).toMatch(/x-csrf-token/i)
  }
  const mala = 'https://ejemplo.invalid'
  const denegada = await request.get(apiUrl('/sesion'), { headers: { Origin: mala } })
  expect(denegada.status()).toBe(403)
  expect(denegada.headers()['access-control-allow-origin']).toBeUndefined()
  const asset = await request.get('/marca.svg', { headers: { Origin: mala } })
  expect(asset.headers()['access-control-allow-origin']).toBeUndefined()
  const host = await request.get(apiUrl('/capas'), { headers: { Host: 'ejemplo.invalid' } })
  expect(host.status()).toBe(404)
})

test('Catálogo vacío y error de conexión tienen mensajes diferentes', async ({ page, baseURL }) => {
  const headers = {
    'Access-Control-Allow-Origin': baseURL!,
    'Access-Control-Allow-Credentials': 'true',
  }
  await page.route(apiUrl('/capas'), (route) =>
    route.fulfill({
      headers,
      json: { ensayo: false, items: [], localidades: [], muestra_minas: false },
    }),
  )
  await page.goto('/')
  await expect(page.getByText('Todavía no hay capas publicadas.')).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.route(apiUrl('/capas'), (route) =>
    route.fulfill({ headers, status: 503, body: 'no available server' }),
  )
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('temporalmente fuera de línea')
  await expect(page.getByText('Todavía no hay capas publicadas.')).toHaveCount(0)
})

test('Descarga GeoJSON con el nombre correcto desde otro origen', async ({ page, request }) => {
  const rows = await request.get(apiUrl('/padrones?q=1234&localidad=Minas'))
  const d = (await rows.json()).items[0]
  await page.goto('/?padron=' + d.id)
  const downloaded = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Descargar geometría GeoJSON' }).click()
  const file = await downloaded
  expect(file.suggestedFilename()).toBe('padron-' + d.id + '.geojson')
  expect(JSON.parse(await readFile(await file.path(), 'utf8')).type).toMatch(/Polygon/)
})
