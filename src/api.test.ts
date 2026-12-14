import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, apiUrl, adminLogin, backendOrigin, frontendOrigin, message, staticData } from './api'
import { endpoints, normalizeApiBase } from './urls'

const request = vi.fn<typeof fetch>()
const warning = vi.fn()
beforeEach(() => {
  vi.stubGlobal('fetch', request)
  vi.spyOn(console, 'warn').mockImplementation(warning)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  request.mockReset()
  warning.mockClear()
})

describe('Contrato de compilación y rutas', () => {
  it.each([
    'https://api..example.org/api/v1',
    '',
    '/api/v1',
    '//example.org/api/v1',
    'ftp://api.example.org/api/v1',
    'https://credencial@api.example.org/api/v1',
    'https://api.example.org/api/v1?key=a',
    'https://api.example.org/api/v1#dato',
    'https://api.example.org/api/v1/api/v1',
    'https://api.example.org/api/v2',
    'http://api.example.org/api/v1',
    'https://backend:8000/api/v1',
    'https://api.example.org/api/v1;',
    'https://a.example.org:99999/api/v1',
  ])('rechaza %s', (value) => expect(() => normalizeApiBase(value)).toThrow('VITE_API_BASE_URL'))

  it('normaliza la base una vez y conserva rutas administrativas, plantillas y consultas', () => {
    const base = normalizeApiBase(' https://API.example.org:443//api//v1/// ')
    expect(base).toBe('https://api.example.org/api/v1')
    const urls = endpoints(base)
    expect(urls.adminLogin).toBe('https://api.example.org/admin/login')
    expect(urls.apiUrl('/api/v1/capas')).toBe(base + '/capas')
    expect(urls.apiUrl('//api/v1//capas//a?valor=//')).toBe(base + '/capas/a?valor=//')
    expect(urls.apiUrl('sesion')).toBe(base + '/sesion')
    expect(urls.apiUrl('/capas/a/xyz/1/{z}/{x}/{y}.png')).toBe(
      base + '/capas/a/xyz/1/{z}/{x}/{y}.png',
    )
    expect(urls.apiUrl('/padrones?q=A+%2B+B')).toBe(base + '/padrones?q=A+%2B+B')
    expect(normalizeApiBase('http://127.0.0.1:8000/api/v1/')).toBe('http://127.0.0.1:8000/api/v1')
    expect(adminLogin).toBe(backendOrigin + '/admin/login')
    expect(frontendOrigin).toBe(window.location.origin)
    expect(backendOrigin).not.toBe(frontendOrigin)
  })
})

it('conserva cookies e incluye CSRF solo en escrituras, incluso al subir archivos', async () => {
  request
    .mockResolvedValueOnce(Response.json({ usuario: {}, csrf: 'prueba' }))
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(Response.json({ ok: true }))
    .mockResolvedValueOnce(Response.json([]))
  await api('/sesion')
  const body = new FormData()
  body.set('archivo', new Blob(['prueba']), 'ejemplo.txt')
  await api('/expedientes/1/adjuntos', 'POST', body)
  await api('/admin/capas/norte', 'PATCH', { visible: true })
  await api('/sesion', 'DELETE')
  await api('/sesion', 'POST', {})
  const calls = request.mock.calls
  expect(calls.every(([, init]) => init?.credentials === 'include')).toBe(true)
  const headers = calls.map(([, init]) => new Headers(init?.headers))
  expect(headers.map((h) => h.get('X-CSRF-Token'))).toEqual([
    null,
    'prueba',
    'prueba',
    'prueba',
    null,
  ])
  expect(headers[1].has('Content-Type')).toBe(false)
  expect(calls[1][1]?.body).toBe(body)
  expect(headers[2].get('Content-Type')).toBe('application/json')
})

it('acepta un catálogo vacío y carga mapas locales sin credenciales', async () => {
  const empty = { items: [], localidades: [], ensayo: false, muestra_minas: false }
  request.mockResolvedValueOnce(Response.json(empty)).mockResolvedValueOnce(Response.json([]))
  expect(await api('/capas')).toEqual(empty)
  expect(await staticData('/minas.json')).toEqual([])
  expect(request.mock.calls[0][0]).toBe(apiUrl('/capas'))
  expect(request.mock.calls[1][0]).toBe(frontendOrigin + '/minas.json')
  expect(request.mock.calls[1][1]?.credentials).toBe('omit')
  expect(warning).not.toHaveBeenCalled()
})

it.each([400, 401, 403, 404, 500, 502, 503, 504])(
  'diagnostica HTTP %i sin registrar datos personales ni secretos',
  async (status) => {
    request.mockResolvedValueOnce(new Response('<html>PRIVADO</html>', { status }))
    await expect(
      api('/verificar/PRIVADO?q=PRIVADO', 'POST', { password: 'PRIVADO' }),
    ).rejects.toMatchObject({ status, kind: 'http' })
    expect(warning).toHaveBeenCalledWith(
      'Visor Urbano',
      expect.objectContaining({
        endpoint: '/api/v1/verificar',
        method: 'POST',
        status,
        durationMs: expect.any(Number),
      }),
    )
    expect(JSON.stringify(warning.mock.calls)).not.toContain('PRIVADO')
  },
)

it('distingue HTML, JSON inválido, fallos de red y demoras', async () => {
  request
    .mockResolvedValueOnce(
      new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }),
    )
    .mockResolvedValueOnce(new Response('{'))
    .mockRejectedValueOnce(new TypeError('PRIVADO'))
    .mockRejectedValueOnce(new DOMException('PRIVADO', 'TimeoutError'))
  for (const kind of ['html', 'json', 'network', 'timeout']) {
    await expect(api('/capas')).rejects.toMatchObject({ kind })
  }
  expect(JSON.stringify(warning.mock.calls)).not.toContain('PRIVADO')
})

it('una cancelación voluntaria no dispara un error visible ni un diagnóstico', async () => {
  const ctl = new AbortController()
  ctl.abort()
  request.mockRejectedValueOnce(ctl.signal.reason)
  await expect(api('/capas', 'GET', undefined, ctl.signal)).rejects.toMatchObject({
    name: 'AbortError',
  })
  expect(message(ctl.signal.reason)).toBe('')
  expect(warning).not.toHaveBeenCalled()
})
