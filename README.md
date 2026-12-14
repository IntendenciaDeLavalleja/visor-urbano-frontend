# Visor Urbano de Lavalleja · Frontend

**Proyecto de código abierto.** Visor Urbano Lavalleja es un fork y adaptación funcional de [Visor Urbano](https://gitlab.com/visorurbano), desarrollado originalmente por el Gobierno de Guadalajara, México. La reimplementación para Lavalleja se distribuye con la misma [licencia GNU AGPL v3](LICENSE.txt). Consultá el [código original, los créditos y los cambios](NOTICE.md).

**Modo de prueba.** El mapa, las fichas y los requisitos de los trámites se pueden consultar sin cuenta. Al elegir **Iniciar sesión** o **Crear cuenta**, el visor informa que el acceso está temporalmente deshabilitado. El acceso administrativo sigue disponible en el dominio del backend.

El backend controla el inicio de sesión, el registro y la recuperación de contraseña con `PUBLIC_AUTH_ENABLED=false` por defecto. Esta opción es independiente de `DEMO`. Para habilitar esos flujos, configurá `PUBLIC_AUTH_ENABLED=true`, recreá el backend y recargá la página. El frontend consulta `GET /api/v1/sesion` y solo muestra los formularios si `acceso_publico` es verdadero.

Mapa interactivo y gestión de trámites con React, TypeScript, Fluent UI y Leaflet. El navegador carga el visor y sus recursos locales desde [el sitio institucional](https://visorurbano.lavalleja.uy/) y se comunica directamente con la [API Flask](https://github.com/IntendenciaDeLavalleja/visor-urbano-backend) por HTTPS. El origen del visor se obtiene de `window.location.origin`.

La [guía ciudadana](docs/manuales/ciudadania.md) explica cómo consultar padrones, descargar fichas y ver los requisitos sin cuenta.

## Despliegue en Coolify

1. Actualizá primero el [backend según la guía de Coolify](https://github.com/IntendenciaDeLavalleja/visor-urbano-backend/blob/main/docs/COOLIFY.md). Verificá en su dominio que `/api/v1/ready`, `/api/v1/capas` y `/api/v1/sesion` devuelvan 200. Una lista de capas vacía es válida.
2. En la aplicación del frontend, elegí la rama `main`, método **Dockerfile**, directorio base `/`, archivo `/Dockerfile`, dominio `https://visorurbano.lavalleja.uy` y puerto interno `8080`. Traefik gestiona HTTPS en cada dominio.
3. En **Environment Variables** dejá únicamente la siguiente [variable de compilación](https://coolify.io/docs/applications/configuration/environment-variables) de la aplicación. Marcá **Build Variable** y guardá. El valor es público.

   ```dotenv
   VITE_API_BASE_URL=https://mapi.visorurbano.lavalleja.uy/api/v1
   ```

4. Reconstruí la imagen y desplegá. Si cambia la dirección, volvé a compilar. Vite valida la base y usa su origen para generar tanto las URLs como la política CSP de Nginx. Una URL ausente, con credenciales, con una ruta incorrecta o con HTTP fuera del equipo local detiene la compilación.
5. Comprobá `/healthz` en el frontend, el mapa, una recarga de `/verificar` y los pedidos de capas y sesión en la pestaña Red del navegador. Deben ir al dominio de la API. El [Dockerfile](Dockerfile) comprueba Nginx en el puerto 8080 cada 10 segundos.

### Sesión y recursos

- [Ingresar a administración](https://mapi.visorurbano.lavalleja.uy/admin/login) abre el backend. Tras el segundo factor, el navegador regresa a `/?gestion=1`. Una recarga consulta la sesión y conserva el panel. Sin sesión se ofrece un enlace de ingreso. El cierre administrativo vuelve al login.
- Ambos orígenes deben pertenecer al mismo sitio HTTPS. El [cliente HTTP](src/api.ts) incluye las cookies de la API y conserva el valor CSRF solo en memoria. El backend autoriza el origen exacto. Los archivos estáticos y las fuentes Inter se sirven localmente. Las teselas XYZ publicadas se piden a la API. La ortofoto de Minas y los extractos de OpenStreetMap se sirven desde el visor.
- Nginx solo entrega archivos estáticos, las entradas `/` y `/verificar` y el control de salud. Las rutas `/api`, `/admin` y los archivos inexistentes en el frontend devuelven 404. Las aplicaciones pueden estar en servidores distintos.
- Si falla una consulta, la consola indica el recurso, método, duración, clase de error y estado HTTP disponible. Si la API solo responde en `ready`, comprobá [el transporte HTTPS y los hosts](https://github.com/IntendenciaDeLavalleja/visor-urbano-backend/blob/main/docs/COOLIFY.md#diagnosticar-un-404).

## Ensayo local

Prepará el [ensayo del backend](https://github.com/IntendenciaDeLavalleja/visor-urbano-backend#ensayo-local) y creá un archivo `.env` en este directorio con una única línea. Usá el mismo nombre de host local en los dos proyectos para que el navegador pueda enviar la cookie de sesión.

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

```sh
docker compose -f compose.yaml -f compose.local.yaml up -d --build --wait
```

Abrí [el visor](http://127.0.0.1:8189/) y buscá el padrón 1234. La [muestra de Minas](http://127.0.0.1:8189/?datos=ide) permite explorar 5.497 padrones y abrir el [Teatro Lavalleja](http://127.0.0.1:8189/?datos=ide&numero=4063). El [acceso administrativo local](http://127.0.0.1:8000/admin/login) vuelve al puerto 8189. Para detener el frontend usá `docker compose stop`.

## Desarrollo y pruebas

Usá Node 22, el mismo `.env` local y la API de ensayo. Para desarrollo ejecutá `npm ci` y `npm run dev -- --host 127.0.0.1` y abrí [Vite](http://127.0.0.1:5173/). Para probar el retorno administrativo en Vite, el origen de retorno configurado en el backend debe coincidir con esa URL sin la barra final.

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
```

Playwright requiere el frontend de Compose en el puerto 8189 y el repositorio de la API en `../visor-urbano-backend`. Ejecutalo solo sobre una instalación aislada de ensayo. Crea cuentas y expedientes sintéticos. El modo de prueba conserva el ingreso administrativo. Para ejecutar también los recorridos de gestión ciudadana, habilitá `PUBLIC_AUTH_ENABLED=true` únicamente en el backend de ensayo y recrealo. Los resultados quedan en `test-results/`.

## Datos y créditos

El visor incorpora las [240 teselas de la ortofoto de 2025](public/minas/vuelo-2025), las direcciones y los extractos del callejero. Los originales JPEG 2000 solo se usan para regenerar el mosaico. Consultá las [fuentes y el procesamiento](https://github.com/NebyX1/visorurbano/blob/daf2a6b5493bd0dc539e2b776f962895aff0aac6/docs/minas.md).

Cartografía de la Intendencia Departamental de Lavalleja, IDE Uruguay y Dirección Nacional de Catastro. Callejero © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) bajo ODbL. La aplicación toma como referencia Visor Urbano de Guadalajara. Consultá los [créditos de origen](https://github.com/NebyX1/visorurbano/blob/daf2a6b5493bd0dc539e2b776f962895aff0aac6/docs/CREDITOS.md) y los [avisos de dependencias](public/avisos.txt). Después de `npm ci`, se pueden verificar con `python scripts/creditos.py`.
