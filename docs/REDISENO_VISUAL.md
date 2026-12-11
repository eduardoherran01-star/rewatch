# ReWatch — Rediseño visual Aurora

## Objetivo
Una experiencia moderna y atractiva para uso diario, manteniendo el flujo de guardar enlaces de video y consultar prioridades.

## Diseño entregado
- Identidad visual oscura con acentos violeta, coral, rosa y verde menta.
- Logotipo textual reforzado y encabezado con resumen de biblioteca: por ver, por revisar y vistos.
- Tarjetas de video con fondos diferentes por plataforma, símbolo central y estados claros de prioridad, visto, vencido y recordatorio.
- Navegación flotante inferior, botones de acción y filtros con estados más visibles.
- Formularios y vistas de detalle con la misma identidad visual.
- Primera ejecución sin videos: estado vacío con botón para guardar un enlace.
- Maquetación responsiva para móvil y escritorio; estilos de foco y opción de movimiento reducido.

## Archivos principales
- `styles/aurora.css`: capa de presentación; conserva IDs y elementos funcionales.
- `index.html`: encabezado, panel de actividad, etiquetas de tarjetas y encabezado semántico.
- `scripts/build-web.cjs`: incluye el nuevo CSS en el directorio web compilado.
- `sw.js`: versión nueva de caché para cargar el tema en modo offline.
- `manifest.webmanifest`: colores alineados al tema.

## Datos y funciones
No se cambia la clave `localStorage` (`rw3`), el esquema de videos, la exportación, los filtros, la edición, ni los flujos nativos de compartir. El panel de resumen calcula sus datos de la biblioteca local; no simula datos ni extrae miniaturas no autorizadas de terceros.

## Pruebas y revisión manual
El flujo de GitHub Actions ejecuta pruebas de JavaScript, inclusión del CSS en el paquete web y compilación del APK Android de prueba.
La verificación automática NO sustituye una inspección visual en Safari iPhone y Chrome Android.

### Revisión sugerida
1. Comprobar el diseño a 320, 375, 430 y 768 px de ancho, y en escritorio.
2. Probar búsqueda con el teclado abierto, filtros y scroll hasta el final sin que el dock tape las tarjetas.
3. Probar el estado vacío, guardado desde enlace, edición, vencido y marcado como visto.
4. Revisar contraste y textos con tamaño aumentado o movimiento reducido.
5. Abrir el modal en iOS/Android y confirmar que fecha, prioridad y botones siguen visibles.
6. Probar el APK nuevo, no el anterior: los estilos viejos permanecen en compilaciones anteriores.
