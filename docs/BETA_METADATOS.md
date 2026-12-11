# ReWatch — ficha de beta para App Store Connect (borrador)

Este archivo prepara el contenido de **TestFlight**. No se ha publicado en Apple ni constituye la clasificación legal/privacidad definitiva.

## Identidad y versión

- **Nombre:** ReWatch
- **Idioma principal propuesto:** Español (México)
- **Identificador de app previsto:** `com.rewatch.app` (disponibilidad pendiente de verificar en Apple)
- **Identificador de extensión:** `com.rewatch.app.share`
- **Versión inicial propuesta:** 0.1.0; cada ejecución firmada usa su número de compilación de GitHub.
- **Descripción corta propuesta:** Guarda enlaces de videos y vuelve a encontrarlos fácilmente.

## Descripción de la beta

ReWatch permite reunir enlaces de videos de distintas plataformas en una biblioteca personal. Organízalos por prioridad, categoría y recordatorios, consulta tus pendientes y marca lo que ya viste. En iPhone, la versión nativa incorpora una extensión de Compartir que recibe enlaces compatibles para clasificarlos al abrir ReWatch.

Los recordatorios actuales son verificaciones dentro de la aplicación, **no notificaciones programadas del sistema**. No se descargan automáticamente los videos de las plataformas originales.

## Qué deben probar los usuarios de TestFlight

1. Abrir ReWatch por primera vez; confirmar que no contiene videos de ejemplo.
2. Copiar y pegar enlaces de YouTube, Instagram y TikTok; confirmar plataforma, categoría y prioridad.
3. Utilizar Compartir desde una aplicación que proporcione una URL; seleccionar ReWatch, confirmar y abrir la biblioteca.
4. Cerrar y volver a abrir ReWatch; confirmar persistencia de enlaces.
5. Enviar el mismo enlace dos veces y verificar que no se guarde duplicado.
6. Cancelar un enlace compartido, enviarlo de nuevo y comprobar que no desaparece antes de guardarlo.
7. Editar notas, categorías y recordatorios; marcar un enlace como visto.
8. Verificar accesibilidad básica, modo oscuro/contraste, pantallas pequeñas y comportamiento sin conexión.
9. Reportar la red social, modelo de iPhone, versión de iOS, pasos exactos y resultado de cualquier error.

## Icono y política: preparación para TestFlight

- Se conserva el diseño SVG actual de ReWatch (`icons/rewatch.svg`). El script `scripts/generate-ios-icon.cjs` genera durante la compilación nativa un PNG **1024 × 1024 sin transparencia** y registra el recurso en el catálogo de Xcode. La versión firmada final todavía no se ha probado.
- Está redactada una **política de privacidad preliminar** en `docs/POLITICA_PRIVACIDAD_BORRADOR.md`. Se basa en almacenamiento local, App Groups, exportación de datos, Google Fonts y enlaces a sitios externos.
- **No se ha publicado como política definitiva**: faltan responsable legal, correo de contacto, URL estable y revisión de cumplimiento. No completar metadatos en Apple hasta recibir esos datos y aprobar el texto.

## Privacidad: hechos y pendientes para revisar

El código actual guarda la biblioteca localmente mediante almacenamiento del dispositivo. La extensión iOS utiliza un App Group para entregar URLs a la aplicación. No hay un sistema de cuentas o sincronización de biblioteca implementado. La versión web se aloja en GitHub Pages y carga una fuente desde Google Fonts; abrir un video lleva al sitio externo de la plataforma correspondiente.

Antes de publicar una política y completar las declaraciones de privacidad en App Store Connect, revisar los datos que pueden procesar servicios externos, el contenido real de red de la app final y las obligaciones legales aplicables.

**Falta proporcionar el titular:** URL de privacidad, URL de soporte, contacto de soporte, nombre comercial/legal para distribución, clasificación por edad y confirmación de los identificadores de Apple. No inventar estos campos ni establecer respuestas en App Store Connect sin comprobarlas.

## Estado

La app de simulador ya ha compilado y abierto en GitHub en una ejecución anterior. La automatización de carga firmada está **preparada, pero no ejecutada**. Antes de ejecutar `ios-testflight.yml` hay que autorizar su inclusión en `main`, configurar las credenciales de Apple Developer y revisar la presentación comercial.
