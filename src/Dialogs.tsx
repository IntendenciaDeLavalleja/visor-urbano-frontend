import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Tramite } from './GestionComun'
import { FileDown, Info, X } from 'lucide-react'
import { api, message, date, prefix, useData, type User, type Session } from './api'
import { FuentesMinas } from './Minas'
export function Modal({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog ref={ref} onClose={close} aria-labelledby="title">
      <button className="icon close" aria-label="Cerrar" onClick={() => ref.current?.close()}>
        <X />
      </button>
      <h1 id="title">{title}</h1>
      {children}
    </dialog>
  )
}
export function TrialAccess({ close }: { close: () => void }) {
  const [action, select] = useState<'login' | 'register' | null>(null)
  return (
    <div className="trial-access">
      <div role="group" aria-label="Opciones de acceso" className="trial-options">
        <button type="button" aria-pressed={action === 'login'} onClick={() => select('login')}>
          Iniciar sesión
        </button>
        <button
          type="button"
          aria-pressed={action === 'register'}
          onClick={() => select('register')}
        >
          Crear cuenta
        </button>
      </div>
      <div className="trial-notice" role="status" aria-atomic="true">
        <Info aria-hidden="true" />
        <div>
          <strong>Modo de prueba</strong>
          <p>
            {action === 'login'
              ? 'El inicio de sesión está deshabilitado en esta versión de prueba.'
              : action === 'register'
                ? 'La creación de cuentas está deshabilitada en esta versión de prueba.'
                : 'Por ahora no se puede iniciar sesión ni crear una cuenta.'}
          </p>
        </div>
      </div>
      <p>Podés explorar el mapa, consultar padrones y descargar fichas sin una cuenta.</p>
      <button type="button" className="primary wide" onClick={close}>
        Volver al mapa
      </button>
    </div>
  )
}

export function Login({ done, expired }: { done: (user: User) => void; expired: boolean }) {
  const [mode, select] = useState('sesion')
  const [error, warn] = useState(expired ? 'Tu sesión venció. Volvé a ingresar.' : '')
  const [busy, wait] = useState(false)
  const [ok, success] = useState(false)
  const login = mode === 'sesion',
    reset = mode === 'recuperar'
  return (
    <>
      <form
        key={mode}
        onSubmit={async (e) => {
          e.preventDefault()
          wait(true)
          warn('')
          try {
            const v = await api<Session>(
              '/' + mode,
              'POST',
              Object.fromEntries(new FormData(e.currentTarget)),
            )
            if (reset) {
              select('sesion')
              success(true)
            } else if (v.usuario) done(v.usuario)
          } catch (e) {
            warn(message(e))
          } finally {
            wait(false)
          }
        }}
      >
        {mode === 'registro' && (
          <label>
            Nombre completo
            <input name="nombre" required maxLength={120} autoComplete="name" />
          </label>
        )}
        {!reset ? (
          <label>
            Correo electrónico
            <input name="email" type="email" required autoComplete="username" />
          </label>
        ) : (
          <label>
            Ingresá el código de recuperación que te entregó la oficina
            <input name="token" required />
          </label>
        )}
        <label>
          {login ? 'Contraseña' : 'Contraseña nueva · mínimo 12 caracteres'}
          <input
            name="password"
            type="password"
            required
            minLength={12}
            maxLength={256}
            autoComplete={login ? 'current-password' : 'new-password'}
          />
        </label>
        {login && (
          <label>
            Código de doble factor <small>(solo personal interno)</small>
            <input name="otp" inputMode="numeric" maxLength={6} autoComplete="one-time-code" />
          </label>
        )}
        {ok && <p>Contraseña actualizada.</p>}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="primary wide" disabled={busy}>
          {login ? 'Ingresar' : reset ? 'Cambiar contraseña' : 'Crear cuenta'}
        </button>
      </form>
      <div className="row between">
        {!login ? (
          <button
            className="link"
            onClick={() => {
              select('sesion')
              warn('')
            }}
          >
            Volver al ingreso
          </button>
        ) : (
          <>
            <button
              className="link"
              onClick={() => {
                select('registro')
                warn('')
              }}
            >
              Crear cuenta
            </button>
            <button
              className="link"
              onClick={() => {
                select('recuperar')
                warn('')
              }}
            >
              Recuperar contraseña
            </button>
          </>
        )}
      </div>
    </>
  )
}
export function Verify() {
  const [error, warn] = useState('')
  const [record, show] = useState<{
    tipo: string
    fecha: string
    sha256: string
  }>()
  return (
    <>
      <p>Comprobá la emisión de una ficha, una constancia o una resolución mediante su código.</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          warn('')
          show(undefined)
          const code = String(new FormData(e.currentTarget).get('codigo')).trim()
          try {
            show(
              await api(
                (code.startsWith('F-') ? '/informes/' : '/verificar/') + encodeURIComponent(code),
              ),
            )
          } catch (e) {
            warn(message(e))
          }
        }}
      >
        <label>
          Código de verificación
          <input name="codigo" required maxLength={100} />
        </label>
        <button className="primary wide">Verificar</button>
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {record && (
        <section role="status">
          <h2>{record.tipo}</h2>
          <p>Emitido el {date(record.fecha)}</p>
          <small>SHA-256 · {record.sha256}</small>
        </section>
      )}
    </>
  )
}
export function About({ muestra = false }: { muestra?: boolean }) {
  return (
    <>
      <p>
        Visor Urbano Lavalleja es un <strong>fork y adaptación de código abierto</strong> del
        proyecto original{' '}
        <a href="https://visorurbano.guadalajara.gob.mx/inicio">Visor Urbano</a>, desarrollado por
        el Gobierno de Guadalajara, México, con apoyo del Mayors Challenge 2016 de{' '}
        <a href="https://www.bloomberg.org/">Bloomberg Philanthropies</a>. No implica financiamiento,
        patrocinio ni aval de Bloomberg Philanthropies a la implementación de Lavalleja.
      </p>
      <p>
        La versión de la Intendencia Departamental de Lavalleja, Uruguay, reimplementa la interfaz,
        la gestión de trámites y el mapa con React, Flask y PostGIS.
      </p>
      <section className="source-links" aria-label="Código fuente y licencia">
        <h2>Código fuente y licencia</h2>
        <p>
          Consultá el{' '}
          <a href="https://github.com/IntendenciaDeLavalleja/visor-urbano-frontend">frontend</a> y el{' '}
          <a href="https://github.com/IntendenciaDeLavalleja/visor-urbano-backend">backend</a> de
          Lavalleja bajo la licencia{' '}
          <a href="https://github.com/IntendenciaDeLavalleja/visor-urbano-frontend/blob/main/LICENSE.txt">
            GNU AGPL v3
          </a>.
        </p>
        <p>
          Proyecto original en GitLab ·{' '}
          <a href="https://gitlab.com/visorurbano/frontend">Interfaz</a> ·{' '}
          <a href="https://gitlab.com/visorurbano/backend">API</a> ·{' '}
          <a href="https://gitlab.com/visorurbano/layer-backend">Capas</a>
        </p>
        <a href="/avisos.txt">Avisos de las dependencias</a>
      </section>
      <p>
        Cartografía de referencia ©{' '}
        <a href="https://www.openstreetmap.org/copyright">OpenStreetMap y colaboradores</a> vía
        Geofabrik. Extractos bajo <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>{' '}
        de{' '}
        <a href="/minas.json" download>
          Minas
        </a>{' '}
        y{' '}
        <a href="/varela.json" download>
          José Pedro Varela
        </a>
        .
      </p>
      {muestra && (
        <>
          <p>
            La muestra del centro de Minas combina información pública de la Intendencia de
            Lavalleja, la IDE de Uruguay y la Dirección Nacional de Catastro. Incluye geositios,
            categorías de suelo, direcciones, parcelario urbano y nueve hojas del vuelo de diciembre
            de 2025 adaptadas para la web. Recorte local bajo la{' '}
            <a href="https://visualizador.ide.uy/descargas/datos/00_Licencia_de_datos_abiertos.pdf">
              Licencia de Datos Abiertos de Uruguay
            </a>
            .
          </p>
          <FuentesMinas />
        </>
      )}
    </>
  )
}
export function Help({
  ide = false,
  ideDisponible = false,
  publicAccess,
}: {
  publicAccess: boolean
  ide?: boolean
  ideDisponible?: boolean
}) {
  if (ide)
    return (
      <>
        <p>
          Buscá el padrón 5342, escribí «Lavalleja 572» o elegí un lugar de la lista. También podés
          hacer clic en las parcelas del centro de Minas.
        </p>
        <p>
          Abrí la pestaña verde <strong>IDE 2025</strong> a la derecha del mapa. En
          <strong> Capas</strong> podés activar la ortofoto, cambiar su opacidad o volver al
          callejero. <strong>Ver cobertura</strong> muestra todo el recorte y{' '}
          <strong>Centrar</strong> vuelve a la plaza Libertad.
        </p>
        <p>
          Activá <strong>Números de puerta</strong> y acercate a una manzana para ver las
          direcciones de la IDE. Los números se muestran según el espacio disponible.
        </p>
        <p>
          Los puntos indican posiciones publicadas por la IDE. Los límites y superficies de Catastro
          pueden diferir de lo que se ve en la foto. El ensayo no otorga permisos oficiales.
        </p>
      </>
    )
  return (
    <>
      {ideDisponible && (
        <p>
          En <strong>IDE 2025</strong> podés activar y desactivar la ortofoto sin cambiar de padrón.
          Para consultar el parcelario de Catastro, elegí{' '}
          <strong>Ver Minas con datos reales</strong> en el buscador.
        </p>
      )}
      <p>
        Elegí una localidad para acotar la búsqueda. Podés ingresar el número de padrón, una
        referencia o parte de la dirección. Dejá el campo vacío para consultar la lista completa.
      </p>
      <p>
        También podés acercar el mapa y seleccionar una parcela. Si el punto toca un límite
        compartido, elegí el padrón correcto en la lista.
      </p>
      <p>
        Abrí una capa para ver la fuente, la leyenda y su opacidad. Usá «Medir» para trazar una
        distancia aproximada o elegí «Área» y marcá tres puntos o más, sin cruzar lados. Podés
        descargar el dibujo en GeoJSON.
      </p>
      <p>
        La ficha es informativa.{' '}
        {publicAccess
          ? 'Para enviar una solicitud, ingresá con tu cuenta y elegí un trámite habilitado.'
          : 'En modo de prueba podés consultar los requisitos sin iniciar sesión.'}
      </p>
    </>
  )
}

export function Procedures({
  padron,
  enter,
  publicAccess,
}: {
  padron?: string
  enter: () => void
  publicAccess: boolean
}) {
  const { data, error } = useData<Tramite[]>('/tramites')
  return (
    <>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : !data ? (
        <p>Cargando catálogo…</p>
      ) : !data.length ? (
        <p>Por ahora no hay trámites habilitados.</p>
      ) : (
        <>
          <p>
            {!publicAccess
              ? 'En modo de prueba podés consultar los requisitos, pero no presentar solicitudes.'
              : padron
                ? 'Podés iniciar una solicitud con el padrón ' + padron + '.'
                : 'Para iniciar, buscá un padrón y seleccioná «Iniciar trámite» en su ficha.'}
          </p>
          {data.map((t) => (
            <details key={t.id} className="public-procedure">
              <summary>{t.nombre}</summary>
              <small>
                {t.area} · Versión {t.version}
              </small>
              <p>Etapas · {t.pasos.join(' → ')}</p>
              {!!t.campos?.length && (
                <>
                  <b>Datos del formulario</b>
                  <ul>
                    {t.campos.map((campo) => (
                      <li key={campo.clave}>
                        {campo.etiqueta} · {campo.obligatorio ? 'Obligatorio' : 'Opcional'}
                        {campo.requisito && ' · Adjunto vinculado a ' + campo.requisito}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <b>Documentos</b>
              {t.requisitos.length ? (
                <ul>
                  {t.requisitos.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              ) : (
                <p>Sin adjuntos configurados.</p>
              )}
              <p>
                {t.costo_uyu == null
                  ? 'Costo sin definir'
                  : t.costo_uyu.toLocaleString('es-UY', {
                      style: 'currency',
                      currency: 'UYU',
                    })}{' '}
                · {t.plazo_dias == null ? 'Plazo sin definir' : t.plazo_dias + ' días corridos'}
              </p>
              <a
                className="secondary"
                download
                href={prefix + '/tramites/' + t.id + '/requisitos.pdf'}
              >
                <FileDown />
                Descargar requisitos
              </a>
            </details>
          ))}
        </>
      )}
      <button className="primary wide" onClick={enter}>
        {padron && data?.length ? 'Ingresar con este padrón' : 'Ingresar a mis trámites'}
      </button>
    </>
  )
}
