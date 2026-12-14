// Esta validación se comparte entre Vite y las pruebas de las dos aplicaciones.
export function normalizeApiBase(value?: string) {
  const raw = value?.trim()
  const invalid = new Error(
    'Definí VITE_API_BASE_URL con la URL HTTPS completa del backend terminada en /api/v1. HTTP solo se admite en desarrollo local.',
  )
  if (!raw || !/^https?:\/\/[^/\\\s?#@]+\/+api\/+v1\/*$/i.test(raw)) throw invalid
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    throw invalid
  }
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  if (
    (!local && (url.protocol !== 'https:' || !url.hostname.includes('.'))) ||
    (!local &&
      !url.hostname
        .split('.')
        .every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) ||
    url.pathname.replace(/\/+/g, '/').replace(/\/$/, '') !== '/api/v1'
  )
    throw invalid
  return url.origin + '/api/v1'
}

export function endpoints(base: string) {
  const origin = new URL(base).origin
  return {
    backendOrigin: origin,
    adminLogin: origin + '/admin/login',
    apiUrl(path: string) {
      // Se preservan la consulta y las plantillas {z}/{x}/{y} de Leaflet.
      const query = path.indexOf('?')
      const route = query < 0 ? path : path.slice(0, query)
      const params = query < 0 ? '' : path.slice(query)
      const relative = route
        .replace(/\/{2,}/g, '/')
        .replace(/^\//, '')
        .replace(/^(?:api\/v1(?:\/|$))+/, '')
      return base + (relative ? '/' + relative : '') + params
    },
  }
}
