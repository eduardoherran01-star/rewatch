# ReWatch — migrar web a Cloudflare Pages sin perder videos

**11 de diciembre de 2026 · Preparado, no migrado.** El repositorio de desarrollo `eduardoherran01-star/rewatch` sigue público y la URL de GitHub Pages continúa vigente. No cambiar visibilidad del repositorio ni la URL habitual antes de validar.

## Paquete web verificado

GitHub Actions `ReWatch checks` creó el artefacto **rewatch-cloudflare-static**, con sólo los recursos públicos de la aplicación ya compilados, en esta ejecución:

https://github.com/eduardoherran01-star/rewatch/actions/runs/48733920296

El artefacto vencía el **18 de diciembre de 2026**. En ejecuciones posteriores de `ReWatch checks` en `development` se generará uno nuevo, con vigencia de siete días. No usar el botón `Code → Download ZIP` del repositorio: ese ZIP incluye el código fuente, scripts y documentación que queremos conservar privados.

## Primer despliegue manual, sin fusionar `main`

1. Entrar a la ejecución de GitHub Actions más reciente, encontrar **Artifacts → rewatch-cloudflare-static** y descargar el ZIP.
2. Abrir el ZIP y comprobar que contiene **`index.html` en la raíz** junto a `pro.html`, `manifest.webmanifest`, `sw.js`, carpetas `icons`, `scripts` y `styles`. Nunca subir un ZIP que contenga la carpeta `api`, `.github`, `docs`, contraseñas o certificados.
3. Abrir https://dash.cloudflare.com/ → **Workers & Pages** → **Create application** → **Pages** → opción de **Direct Upload/Drag and drop**. Los nombres exactos de botones pueden variar en el panel.
4. Elegir un nombre de proyecto libre para ReWatch y subir el ZIP **del artefacto**, o la carpeta extraída de esos recursos. No conectar el repositorio fuente.
5. Cloudflare debe devolver una URL propia de `pages.dev`. Comprobar que la web y `/pro.html` abren correctamente.
6. Guardar un enlace de prueba y cerrar/abrir; verificar que sigue allí. Exportar un respaldo en la web anterior y usar la opción **⇧ Importar respaldo** en la nueva. Verificar que el número de videos es correcto, que no se crean duplicados y que notas/categorías/recordatorios permanecen.
7. **No cambiar inmediatamente el dominio ni el repositorio a privado.** Mantener la dirección anterior disponible durante la transición y verificar Safari iPhone, instalación PWA y apertura de enlaces, incluidos enlaces compartidos.
8. Una vez que la publicación alternativa y la recuperación de datos funcionen, podremos dejar el desarrollo privado. La JavaScript necesaria para ejecutar la PWA continuará visible para los navegadores; los secretos y la lógica de IA permanecerán en un backend.

## Qué no hace este paquete

- No incluye ni habilita `api/worker.mjs`, claves OpenAI, base D1 o resúmenes con IA. La página `ai.html` del piloto se incluye **únicamente** al compilar con una URL segura de API ya configurada.
- No habilita cobros ni suscripciones.
- No registra jurídicamente ReWatch o su marca.
- No migra automáticamente `localStorage` entre dominios; hace falta exportar/importar.
- El icono actualizado de la beta iOS se trabaja en el flujo de iOS; esta versión web tiene los recursos públicos existentes.

## Referencia oficial de Cloudflare

https://developers.cloudflare.com/pages/get-started/direct-upload/

**Estado de seguridad:** publicar sólo los archivos estáticos reduce el acceso al árbol del proyecto a través del nuevo host, pero **no borra el historial ni oculta el repositorio original mientras sea público**. Nunca considerar completa la protección intelectual hasta que se revise y cambie conscientemente el acceso al repositorio fuente.
