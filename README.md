# Visor Urbano de Lavalleja · Frontend

**Proyecto de código abierto.** Visor Urbano Lavalleja es un fork y adaptación funcional de [Visor Urbano](https://gitlab.com/visorurbano), desarrollado originalmente por el Gobierno de Guadalajara, México. La reimplementación para Lavalleja se distribuye con la misma [licencia GNU AGPL v3](LICENSE.txt). Consultá el [código original, los créditos y los cambios](NOTICE.md).

**Modo de prueba.** El mapa, las fichas y los requisitos de los trámites se pueden consultar sin cuenta. Al elegir **Iniciar sesión** o **Crear cuenta**, el visor informa que el acceso está temporalmente deshabilitado. El acceso administrativo por `/admin/login` sigue disponible.

El backend controla el inicio de sesión, el registro y la recuperación de contraseña con `PUBLIC_AUTH_ENABLED=false` por defecto. Esta opción es independiente de `DEMO`. Para habilitar esos flujos, configurá `PUBLIC_AUTH_ENABLED=true`, recreá el backend y recargá la página. El frontend consulta `GET /api/v1/sesion` y solo muestra los formularios si `acceso_publico` es verdadero.

Mapa interactivo y gestión de trámites con React, TypeScript, Fluent UI y Leaflet. Vite compila los recursos y Nginx sirve la aplicación en el puerto interno 8080. El navegador accede a la interfaz, a la API y a la administración por un único dominio.

La [guía ciudadana](docs/manuales/ciudadania.md) explica cómo consultar padrones, descargar fichas y ver los requisitos sin cuenta.

## Despliegue en Coolify

1. Desplegá antes el [backend y PostGIS](https://github.com/IntendenciaDeLavalleja/visor-urbano-backend#despliegue-en-coolify) en el mismo servidor. La red externa `visor-urbano-web` debe existir y ser exclusiva del entorno.
2. En [Coolify con Docker Compose](https://coolify.io/docs/applications/builds/docker-compose) seleccioná la rama `main`, base `/` y archivo `/compose.yaml`. Reservá `compose.local.yaml` para el ensayo local.
3. Configurá las variables de [.env.example](.env.example). Repetí exactamente `SITE_URL` y `VISOR_NETWORK` del backend. Nginx usa `BACKEND_URL=http://visor-urbano-api:8000` en la red interna. Conservá `PUBLIC_API_BASE_URL=/api/v1` para compartir dominio y sesión. Las claves de Flask, PostGIS y SMTP pertenecen al backend.
4. Asigná el dominio exclusivamente al servicio `frontend`. Para el origen de ejemplo `SITE_URL=https://visor.example.org`, usá `https://visor.example.org:8080` en el campo de dominio de Coolify. El sufijo indica el puerto interno. Sustituí el dominio por el real y mantené `FORCE_HTTPS=true`.
5. Desplegá y verificá el certificado, la página inicial, `/verificar` y `/admin/login`. El control `/healthz` comprueba Nginx. El control `/api/v1/ready` también comprueba la conexión con el backend, PostGIS y la versión del esquema. En producción debe devolver `ensayo=false`.

Nginx genera `/config.js` al arrancar. Para cambiar el origen público o el destino interno, actualizá las variables y recreá el servicio. Solo agregá orígenes y hosts adicionales si son necesarios. Conservá la marca local con `MARCAS_ORIGINALES=0`. La compilación pública omite los dos logotipos usados en los ensayos de la versión de origen y conserva los créditos escritos.

El [Dockerfile](Dockerfile) incluye un control de Nginx en `http://127.0.0.1:8080/healthz` cada 10 segundos. Si desplegás las imágenes por separado, consultá la [guía de red y comprobación de los tres servicios](https://github.com/IntendenciaDeLavalleja/visor-urbano-backend/blob/main/docs/COOLIFY.md).

## Ensayo local

Prepará primero el [ensayo del backend](https://github.com/IntendenciaDeLavalleja/visor-urbano-backend#ensayo-local). Desde la raíz del frontend ejecutá el siguiente comando.

```sh
docker compose --env-file ensayo.env.example -f compose.yaml -f compose.local.yaml up -d --build --wait
```

Abrí [el visor](http://127.0.0.1:8189/) y buscá el padrón 1234. En la [muestra de Minas](http://127.0.0.1:8189/?datos=ide) podés explorar 5.497 padrones y abrir el [Teatro Lavalleja](http://127.0.0.1:8189/?datos=ide&numero=4063). Para usar otro puerto definí `HTTP_PORT` en ambos proyectos y ajustá las direcciones. Para detener el frontend usá el mismo comando de Compose reemplazando `up -d --build --wait` por `stop`.

## Desarrollo y pruebas

Con Node 22 y el proxy local de ensayo en ejecución, usá `npm ci` y `npm run dev`. Si cambiaste el puerto, apuntá `VITE_PROXY_TARGET` al origen local correspondiente.

```sh
npm run lint
npm test
npm run build
```

Para probar el aviso de modo de prueba, mantené el valor predeterminado `PUBLIC_AUTH_ENABLED=false`. Los recorridos de gestión requieren un backend de ensayo con `PUBLIC_AUTH_ENABLED=true`. Las pruebas de navegador modifican datos de ensayo. Requieren Chromium de Playwright y el backend local en `../visor-urbano-backend` o en la ruta de `VISOR_BACKEND_DIR`. Instalá el navegador con `npx playwright install chromium` y ejecutá `npm run e2e`. Las capturas y los resultados se guardan en `test-results/`.

## Datos y créditos

El visor incorpora las [240 teselas de la ortofoto de 2025](public/minas/vuelo-2025), las direcciones y los extractos del callejero. Los originales JPEG 2000 solo se usan para regenerar el mosaico. Consultá las [fuentes y el procesamiento](https://github.com/NebyX1/visorurbano/blob/daf2a6b5493bd0dc539e2b776f962895aff0aac6/docs/minas.md).

Cartografía de la Intendencia Departamental de Lavalleja, IDE Uruguay y Dirección Nacional de Catastro. Callejero © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) bajo ODbL. La aplicación toma como referencia Visor Urbano de Guadalajara. Consultá los [créditos de origen](https://github.com/NebyX1/visorurbano/blob/daf2a6b5493bd0dc539e2b776f962895aff0aac6/docs/CREDITOS.md) y los [avisos de dependencias](public/avisos.txt). Después de `npm ci`, se pueden verificar con `python scripts/creditos.py`.
