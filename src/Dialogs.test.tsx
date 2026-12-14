import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { About, TrialAccess } from './Dialogs'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('explica ambas opciones del modo de prueba sin pedir ni enviar credenciales', () => {
  const close = vi.fn()
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  const { container } = render(<TrialAccess close={close} />)
  const status = screen.getByRole('status')
  expect(status.textContent).toContain('Modo de prueba')
  for (const [name, notice] of [
    ['Iniciar sesión', 'El inicio de sesión está deshabilitado'],
    ['Crear cuenta', 'La creación de cuentas está deshabilitada'],
  ]) {
    const button = screen.getByRole('button', { name })
    fireEvent.click(button)
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(status.textContent).toContain(notice)
    expect(container.querySelector('form, input')).toBeNull()
  }
  fireEvent.click(screen.getByRole('button', { name: 'Volver al mapa' }))
  expect(close).toHaveBeenCalledOnce()
  expect(fetch).not.toHaveBeenCalled()
})

it('identifica la adaptación y enlaza las fuentes y la licencia', () => {
  render(<About />)
  expect(screen.getByText(/fork y adaptación de código abierto/)).toBeTruthy()
  const root = 'https://github.com/IntendenciaDeLavalleja/visor-urbano-'
  for (const name of ['frontend', 'backend']) {
    expect(screen.getByRole('link', { name }).getAttribute('href')).toBe(root + name)
  }
  expect(screen.getByRole('link', { name: 'GNU AGPL v3' }).getAttribute('href')).toBe(
    root + 'frontend/blob/main/LICENSE.txt',
  )
  expect(screen.getByRole('link', { name: 'Interfaz' }).getAttribute('href')).toBe(
    'https://gitlab.com/visorurbano/frontend',
  )
})
