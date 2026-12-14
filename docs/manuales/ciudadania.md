# Consultar un padrón y presentar una solicitud

En **modo de prueba** podés consultar padrones, descargar fichas y ver los requisitos de los trámites sin una cuenta. Al elegir **Ingresar** y pulsar **Iniciar sesión** o **Crear cuenta**, el visor explica que esa opción está deshabilitada. Elegí **Volver al mapa** para seguir consultando. Los documentos del ensayo no tienen validez oficial.

Usá el logo de Visor Urbano para volver al mapa inicial. El logo de Bloomberg Philanthropies abre **Acerca de y créditos**, donde podés consultar las fuentes de datos, el código de Lavalleja, el proyecto original y su licencia. También podés abrir los créditos al pie del buscador.

## Explorar la muestra de Minas

Los ejemplos de esta guía usan el [ensayo local](../../README.md#ensayo-local). La cobertura, los padrones y los trámites disponibles en un sitio público dependen de los datos publicados por la Intendencia.

En el borde derecho del mapa elegí **IDE 2025 → Ortofoto IDE 2025**. Podés abrir el [Teatro Lavalleja](http://127.0.0.1:8189/?datos=ide&numero=4063), seleccionar una parcela sobre la foto aérea o buscar «Lavalleja 572». En el panel lateral podés ajustar la transparencia o volver a las calles sin perder el padrón seleccionado. Para cambiar de parcelario elegí **Ver padrones de prueba**.

## Buscar sin tocar el mapa

1. En **Por padrón**, escribí 1234 y elegí **Buscar**. Podés dejar todas las localidades o elegir una. El ejemplo devuelve Minas y José Pedro Varela. Compará lugar, referencia y dirección antes de abrir. Si elegís **Por dirección**, probá con «Treinta y Tres 500».
2. Con el teclado, avanzá con Tab, elegí opciones con las flechas y confirmá con Entrar. Para ver la lista completa, buscá sin número. Podés volver desde la ficha a los resultados. **Limpiar resultados** restablece la búsqueda.
3. Si usás el mapa, acercate con + y seleccioná una parcela. Sobre un borde compartido aparecen las opciones posibles. En el celular, usá la flecha en el borde de la ficha para expandirla. La búsqueda sigue disponible si el callejero no carga.
4. Abrí cada fila de **Capas del mapa** para consultar leyenda, fuente, fecha y opacidad. El interruptor la muestra u oculta. **Medir** permite estimar distancias o áreas de un dibujo sencillo. No cruces lados. Las medidas no sustituyen la superficie oficial. **Compartir** copia un enlace sin datos de sesión. Si hay cobertura de padrones en la ventana también permite descargar su GeoJSON.

## Interpretar la ficha

Para guardar una copia elegí **Descargar ficha PDF**. La superficie calculada se obtiene de la geometría. En los padrones de Catastro, la categoría de suelo es informativa y las normas de ensayo no se aplican. «Sin datos» significa que no hay información suficiente. «Sin afectaciones en la capa consultada» solo describe el cruce de esa capa. Ante dos reglas distintas, leé los artículos y derivá la duda mediante un trámite de consulta. En el ejemplo local, ingresá «Taller» en el buscador de actividad. No sumes superficies parciales porque las zonas pueden superponerse.

## Consultar requisitos sin cuenta

El botón **Iniciar trámite** está en la misma ficha con foto aérea, calles, mapa gris o sin fondo. En el celular expandí el panel y desplazate hasta las acciones.

Para ver los requisitos antes de crear una cuenta, abrí **Trámites**, elegí el procedimiento y usá **Descargar requisitos**. Por ejemplo, **Permiso de construcción** muestra un plano de ensayo. Revisá la vigencia y la versión del PDF al presentar. Si cambió el catálogo mientras tenías un borrador, comprobá los requisitos de la versión vigente.

## Iniciar y seguir un trámite con el acceso habilitado

1. Seleccioná **Iniciar trámite**. Ingresá o usá **Crear cuenta** con una contraseña de al menos 12 caracteres. En el ensayo usá solo datos ficticios. Para recuperar acceso se necesita el código de un solo uso que proporciona la oficina previa identificación.
2. Revisá el padrón ya cargado, elegí el tipo ofrecido y escribí el detalle y la representación cuando corresponda. Elegí **Crear borrador**. La bandeja de trámites permite reanudarlo.
3. Adjuntá la documentación requerida en PDF, JPEG o PNG de hasta 8 MiB por archivo. Al presentar se asignan un número y una constancia. Si hay una interrupción, volvé al mismo expediente.
4. Revisá **Avisos** y **Expedientes**. Si hay una observación, leé el motivo, corregí el detalle o agregá una versión del archivo indicado y elegí **Subsanar**. Se conserva el historial.
5. Descargá el documento emitido desde el expediente. En **Verificar documento** ingresá el código completo del pie del PDF. Compará también la huella SHA-256 si necesitás confirmar que el archivo no cambió. El código verifica el registro de emisión. No acredita una firma electrónica.

### Completar las preguntas de un trámite

Si el trámite incluye **Formulario**, leé las indicaciones debajo de cada pregunta. Podés guardar un borrador con preguntas pendientes y volver a abrirlo desde **Expedientes**. Antes de presentar, completá las que digan **Obligatorio al presentar**.

- Para texto, escribí hasta 500 caracteres sin formato.
- Para cantidades, ingresá un número no negativo sin separadores de miles. Podés usar coma o punto para separar hasta dos decimales, con un máximo de diez cifras enteras.
- Para fechas, elegí el día con el calendario o escribilo según el formato de tu dispositivo.
- Para preguntas de sí o no, elegí una opción. **Sin respuesta** deja la pregunta pendiente.

Si una pregunta menciona un adjunto relacionado, cargá el documento en **Adjuntos** con ese requisito. Elegí **Guardar cambios** para continuar en otro momento. Una vez presentada la solicitud, las respuestas se muestran en el detalle del expediente junto a la versión del formulario. Si te piden una corrección, modificá la respuesta y elegí **Subsanar**. Cuando la observación indique un archivo específico, también tendrás que adjuntar su versión corregida.

## Cambiar la contraseña

Con la sesión iniciada, abrí **Trámites → Mi perfil**. Confirmá que el correo mostrado corresponde a tu cuenta. Escribí tu contraseña actual e ingresá dos veces la nueva, de al menos 12 caracteres. Si usás segundo factor, ingresá un código nuevo. Al elegir **Guardar contraseña** se cierran todas tus sesiones y volvés al mapa. Ingresá otra vez con la contraseña nueva.
