# Guía para agentes de desarrollo — ReWatch

Proyecto original: aplicación web de archivo único `index.html`. Objetivo: guardar enlaces de videos de redes sociales, categorizarlos, priorizarlos, establecer recordatorios y sincronizarlos entre web, iOS y Android usando compartir nativo.

## Antes de modificar código
1. Lee `docs/PLAN_MIGRACION.md` y todo el contenido de `index.html`.
2. Comienza con diagnóstico y plan de cambios, indicando qué pruebas ejecutarás.
3. Protege `main` y el diseño visual existente. Trabaja en `development` o en ramas derivadas.
4. Haz cambios incrementales y verificables, no una reescritura sin justificación.

## Criterios obligatorios
- No perder los datos existentes de `localStorage` clave `rw3`.
- No aceptar HTML/script sin escape en campos de usuario y URLs.
- Validar y normalizar URLs; abrir solo esquemas permitidos.
- Evitar demo-data en producción.
- Preservar filtros, prioridades, guardado, apertura, marcado de vistos y eliminación.
- Añadir pruebas de regresión y reportar qué se pudo y no se pudo comprobar.
- El guardado nativo significa entrada del sistema Share Sheet / Share Intent, NO insertar un botón propio en Instagram/TikTok.
- ReWatch guarda *enlaces*; no presentar una función de descarga o reproducción de videos como si ya estuviese implementada.
- Jamás agregar credenciales ni tokens al control de versiones.

## Primera tarea sugerida
Realiza la Fase 0 de `docs/PLAN_MIGRACION.md`: examina la aplicación, identifica y corrige las vulnerabilidades y defectos reproducibles, agrega estructura/test mínimos, documenta la migración desde `rw3` y conserva la experiencia de usuario. Entrega cambios en un PR sin fusionar a `main`.
