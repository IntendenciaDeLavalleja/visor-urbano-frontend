import { useEffect, useState } from 'react'
import { endpoints } from './urls'

// Vite valida y normaliza la misma base que utiliza para la CSP.
export const { apiUrl, adminLogin, backendOrigin } = endpoints(import.meta.env.VITE_API_BASE_URL)
export const frontendOrigin = window.location.origin
let csrf = ''

const statuses: Record<number, string> = {
  400: 'Revisá los datos de la solicitud.',
  401: 'Necesitás iniciar sesión para continuar.',
  403: 'No tenés permiso para esta operación.',
  404: 'No encontramos el recurso solicitado.',
  500: 'El servidor no pudo completar la solicitud. Volvé a intentar.',
  502: 'No se pudo acceder al servicio. Intentá de nuevo en unos minutos.',
  503: 'El servicio está temporalmente fuera de línea. Intentá más tarde.',
  504: 'El servicio tardó demasiado en responder. Volvé a intentar.',
}
const invalidData = 'El servicio devolvió datos que no se pudieron leer.'
const network = 'No se pudo llegar al servicio. Revisá tu conexión y volvé a intentar.'
const timeout = 'La consulta demoró demasiado. Volvé a intentar.'

export class RequestError extends Error {
  constructor(
    public readonly kind: 'timeout' | 'network' | 'http' | 'html' | 'json',
    message: string,
    public readonly status?: number,
  ) {
    super(message)
  }
}

// Solo los nombres fijos de recursos. No exponer parámetros, códigos ni identificadores.
function endpoint(url: string) {
  const path = new URL(url).pathname
  const resource = path.match(
    /^\/api\/v1\/(adjuntos|admin|areas|auditoria|avisos|capas|documentos|expedientes|informes|padrones|perfil|recuperar|registro|reportes|sesion|tramites|usuarios|verificar|ready|live)(?=[/.]|$)/,
  )
  return resource ? '/api/v1/' + resource[1] : path.startsWith('/api/') ? '/api/v1' : '/recursos'
}

function isNamedError(e: unknown, name: string) {
  return typeof e === 'object' && e !== null && 'name' in e && e.name === name
}

async function requestJson<T>(url: string, init: RequestInit, signal?: AbortSignal): Promise<T> {
  const method = init.method || 'GET'
  const deadline = AbortSignal.timeout(method === 'GET' ? 18000 : 100000)
  const started = performance.now()
  let status: number | undefined
  try {
    const response = await fetch(url, {
      ...init,
      redirect: 'error',
      signal: signal ? AbortSignal.any([signal, deadline]) : deadline,
    })
    status = response.status
    const text = await response.text()
    const html = response.headers.get('content-type')?.includes('text/html') || /^\s*</.test(text)
    let value
    if (!html) {
      try {
        value = JSON.parse(text)
      } catch {
        if (response.ok) throw new RequestError('json', invalidData, status)
      }
    }
    if (!response.ok) {
      const detail =
        status < 500 && typeof value?.error === 'string' && value.error !== 'Recurso no encontrado'
          ? value.error
          : ''
      throw new RequestError(
        'http',
        detail || statuses[status] || 'No se pudo completar la solicitud.',
        status,
      )
    }
    if (html)
      throw new RequestError(
        'html',
        'Se recibió una página web en lugar de los datos del visor.',
        status,
      )
    if (value == null) throw new RequestError('json', invalidData, status)
    return value as T
  } catch (e) {
    if (signal?.aborted || (isNamedError(e, 'AbortError') && !deadline.aborted)) throw e
    const failure =
      e instanceof RequestError
        ? e
        : deadline.aborted || isNamedError(e, 'TimeoutError')
          ? new RequestError('timeout', timeout, status)
          : new RequestError('network', network, status)
    console.warn('Visor Urbano', {
      endpoint: endpoint(url),
      method,
      status,
      kind: failure.kind,
      durationMs: Math.round(performance.now() - started),
    })
    throw failure
  }
}

export function staticData<T>(path: string, signal?: AbortSignal) {
  const url = new URL(path, frontendOrigin)
  if (url.origin !== frontendOrigin) throw new Error('Recurso local inválido.')
  return requestJson<T>(url.href, { credentials: 'omit' }, signal)
}

export async function api<T>(
  path: string,
  method = 'GET',
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const headers = new Headers()
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && csrf) headers.set('X-CSRF-Token', csrf)
  const form = data instanceof FormData
  if (data !== undefined && !form) headers.set('Content-Type', 'application/json')
  try {
    const value = await requestJson<T & { csrf?: string }>(
      apiUrl(path),
      {
        credentials: 'include',
        method,
        headers,
        body: form ? data : JSON.stringify(data),
      },
      signal,
    )
    if (method === 'DELETE' && path === '/sesion') csrf = ''
    else if (typeof value.csrf === 'string') csrf = value.csrf
    return value
  } catch (e) {
    if (e instanceof RequestError && path !== '/sesion') {
      let expired = e.status === 401
      // Flask protege los recursos privados con un 404 si la sesión venció.
      if (e.status === 404 && csrf) {
        const session = await api<Session>('/sesion', 'GET', undefined, signal).catch(() => null)
        expired = session?.usuario === null
      }
      if (expired) {
        csrf = ''
        window.dispatchEvent(new Event('expired'))
      }
    }
    throw e
  }
}

export function useData<T>(path: string, revision = 0) {
  const [state, set] = useState<{ path: string; data?: T; error?: string }>({ path: '' })
  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    const { signal } = controller
    set({ path })
    api<T>(path, 'GET', undefined, signal)
      .then((data) => {
        if (!signal.aborted) set({ data, path })
      })
      .catch((e) => {
        if (!signal.aborted) set({ path, error: message(e) })
      })
    return () => controller.abort()
  }, [path, revision])
  return state.path === path ? state : { path }
}
export function message(e: unknown) {
  if (isNamedError(e, 'AbortError')) return ''
  if (isNamedError(e, 'TimeoutError')) return timeout
  return e instanceof Error && !(e instanceof TypeError || e instanceof DOMException)
    ? e.message
    : network
}
export const date = (v: string) =>
  v
    ? new Date(v.length === 10 ? v + 'T12:00:00Z' : v).toLocaleDateString('es-UY', {
        timeZone: 'America/Montevideo',
      })
    : 'Sin fecha'
export const number = (n: number) => n.toLocaleString('es-UY', { maximumFractionDigits: 2 })
export interface User {
  id: number
  username?: string | null
  is_superuser?: boolean
  nombre: string
  email: string
  roles: string[]
  area: string
  localidad: string
  activo: boolean
}
export interface Session {
  acceso_publico: boolean
  usuario: User | null
  csrf: string
}
export interface Layer {
  id: string
  nombre: string
  zoom_min: number
  opacidad: number
  color: string
  leyenda: string
  atribucion: string
  visible: boolean
  version: number
  fecha: string
  vigente: boolean
  tipo: string
  orden: number
}
export interface Catalog {
  items: Layer[]
  localidades: string[]
  ensayo: boolean
  muestra_minas?: boolean
}
export interface Parcel {
  id: number
  numero: string
  localidad: string
  direccion: string
  seccion: string
  zona: string
  referencia: string
  unidad: string
  version: number
  bbox: [number, number, number, number]
}
export interface Results {
  items: Parcel[]
  pagina: number
  limite: number
  total: number
}
export interface Detail extends Parcel {
  minas?: {
    manzana: string
    regimen: string
    categoria: string | null
    direcciones: string[]
    sitios: string[]
  }
  fuente: string
  fecha: string
  vigente: boolean
  superficie_m2: number
  superficie_oficial_m2: number | null
  revision: boolean
  estado_normativa: string
  area_afectada_m2: number
  normativa: {
    actividad: string
    excepcion: string
    nombre: string
    articulo: string
    fuente: string
    fecha: string
    version: number
    area_m2: number
    borde: boolean
    vigente: boolean
    parametros: Record<string, string | number>
    documento: string | null
  }[]
}
