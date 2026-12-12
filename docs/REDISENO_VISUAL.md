# ReWatch Studio 2.0 — rediseño estructural

## Motivo
La primera capa visual Aurora conservaba casi la misma disposición que la interfaz original. Studio 2.0 sustituye la **estructura de la página principal**, no solo los colores.

## Diferencias visibles
- Diseño editorial **claro**, fondo crema, portada grande verde lima con ilustración abstracta creada por CSS, tipografía negra y detalles violeta.
- Encabezado simplificado con marca rewatch, no una barra pesada de búsqueda.
- Módulo de biblioteca con tres indicadores: pendientes, por revisar y vistos.
- Sección **Para ver ahora**: recomienda un video real guardado que esté pendiente. Cuando la biblioteca está vacía, presenta un mensaje con acción de guardado, nunca videos de muestra.
- Biblioteca con búsqueda, filtros y tarjetas **horizontales** (imagen abstracta a la izquierda y detalles a la derecha), en lugar de la vieja cuadrícula de miniaturas sobre el texto.
- Fuentes sociales al final de la colección y navegación flotante para acceso rápido.
- Adaptación a pantallas de iPhone y escritorio, con soporte de movimiento reducido.

## Archivos
- `index.html`: estructura de la página principal y función `renderSpotlight()`; se conservan la edición, guardado, filtros y el puente de compartir.
- `styles/studio.css`: capa de estilos de Studio 2.0, aplicada después de `styles/aurora.css`.
- `scripts/build-web.cjs`: empaqueta Studio para web y Capacitor.
- `sw.js`: nueva versión de caché de archivos estáticos.
- `manifest.webmanifest`: fondo y color del tema actualizados.
- `tests/core.test.cjs`: comprobaciones de nueva estructura, sección destacada y assets.

## Datos y privacidad
Los videos continúan almacenándose en la clave `localStorage` `rw3`. No se migran ni se eliminan los datos existentes. No se obtienen miniaturas reales de sitios externos ni se atribuyen videos inexistentes al usuario.

## Comprobación y publicación web iOS
1. Abrir `https://github.com/eduardoherran01-star/rewatch/settings/pages`.
2. En Build and deployment seleccionar Deploy from a branch, rama **development**, carpeta **/ (root)** y guardar.
3. Comprobar que GitHub Pages muestre el enlace publicado; una URL posible para el repositorio es `https://eduardoherran01-star.github.io/rewatch/` **solo después de que Pages confirme la publicación**.
4. Abrir Safari en el iPhone y cargar la página. Identificar el marcador **REWATCH · STUDIO 2.0**.
5. Si la app instalada sigue con la versión vieja, abrir primero la URL en una pestaña privada de Safari para distinguir un problema de publicación de uno de caché. No borrar datos de Safari ni desinstalar la app antes de exportar un respaldo de los videos guardados.
6. Si aparece la versión correcta, en Safari usar Compartir → Agregar a pantalla de inicio.

GitHub Actions verifica JavaScript y archivos de construcción, pero no reemplaza revisión visual manual en Safari.
