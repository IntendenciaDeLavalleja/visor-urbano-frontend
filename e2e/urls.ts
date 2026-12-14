import { loadEnv } from 'vite'
import { endpoints, normalizeApiBase } from '../src/urls'

const base = normalizeApiBase(
  loadEnv('development', process.cwd(), 'VITE_API_BASE_URL').VITE_API_BASE_URL,
)
if (!['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname)) {
  throw new Error('Los recorridos con datos de ensayo solo se ejecutan contra una API local.')
}
export const { apiUrl, adminLogin, backendOrigin } = endpoints(base)
