# ReWatch — Diagnóstico y plan de migración

Fecha de auditoría inicial: 2026-12-10

## Estado verificado

La rama `main` contiene solo `index.html` (HTML, CSS y JavaScript sin framework ni gestor de paquetes). El archivo implementa una interfaz móvil, alta manual de enlaces, detección básica de plataforma, prioridad alta/media/baja, caducidad visual calculada a 1/7/30 días, filtros, búsqueda, marcado de vistos y eliminación. Los datos se guardan exclusivamente en `localStorage` bajo `rw3`. Hay registros ficticios de demostración cuando no existen datos previos. El botón de abrir dirige al sitio original; **no se descarga ni se hospeda el video**.

### Brechas verificadas
- Sin autenticación, backend, base de datos compartida ni sincronización entre dispositivos.
- Sin notificaciones programadas reales ni configuración de hora por video; `expiresAt` se usa únicamente en interfaz.
- Sin Share Extension de iOS ni Android Sharesheet/intent receiver.
- No hay estructura de proyecto iOS/Android, `package.json`, pruebas ni CI.
- No hay soporte fiable de reproducción o miniaturas embebidas entre plataformas.
- El service worker se intenta registrar desde un URL `blob:`; debe sustituirse por un script same-origin convencional y validarse. No asumir que la instalación PWA funciona.
- Se insertan títulos y URLs provenientes del usuario en plantillas `innerHTML` sin escape: riesgo de inyección de HTML/JS; sustituir por creación segura de nodos o sanitización adecuada.
- El campo de URL vuelve a crear el modal en cada pulsación y puede causar errores de edición/selección; mantener el input y actualizar solo elementos dependientes.
- La detección de plataforma usa búsquedas con `includes`; validar `URL` y dominios/hosts permitidos para evitar falsos positivos y esquemas peligrosos.
- La app no detecta duplicados; ids se generan con `Date.now()+Math.random()`; considerar UUIDs, URL canónica e índices únicos por usuario.
- Los elementos de muestra carecen de marcación de demo y pueden confundirse con datos reales.

## Objetivo de producto
Guardar enlaces compartidos desde Instagram, TikTok, YouTube, Facebook, X y otras aplicaciones mediante los mecanismos nativos del sistema; permitir clasificación, prioridad, recordatorios, búsqueda, consulta y sincronización entre web, iOS y Android. No prometer descarga de contenido protegido, reproducción interna universal ni integración de botones personalizados dentro de apps de terceros.

## Estrategia recomendada (incremental)

### Fase 0 — Base y seguridad
1. Conservar `index.html` sin alterar la rama `main`.
2. Separar HTML/CSS/JS en módulos con un entorno reproducible y tests de regresión.
3. Corregir XSS, validación de URLs, errores del flujo de formulario y fallos de persistencia.
4. Asegurar que datos locales antiguos `rw3` se puedan migrar sin pérdida y que no se conviertan automáticamente los demos a cuentas reales.
5. Definir criterios de aceptación para guardar, filtrar, marcar visto, eliminar y abrir enlaces.

### Fase 1 — Datos y experiencia de usuario
1. Definir modelo: user, saved_item, source_platform, title, original_url, canonical_url, priority, reminder_at, viewed_at, tags/categories, notes, timestamps.
2. Implementar editar prioridad/título, categorías, programación explícita de recordatorios, duplicados y accesibilidad.
3. Añadir respaldo/migración de los datos web y pruebas de migración.

### Fase 2 — Backend y sincronización
1. Evaluar Supabase/Postgres y autenticación con Row Level Security (alternativas justificadas si procede).
2. Migración idempotente desde `localStorage` con confirmación previa del usuario.
3. Manejo offline y conflictos de sincronización; seguridad de API, cifrado en tránsito, políticas de privacidad.
4. Nunca almacenar credenciales en el repositorio.

### Fase 3 — Apps móviles e integración de compartir
1. Evaluar React Native con Expo y un paquete/implementación de extensión para iOS y recepción de `ACTION_SEND` en Android; comparar contra conservar web+Capacitor cuando proceda.
2. En iOS, implementar Share Extension con paso mínimo de guardar; gestionar contexto de autenticación y transferencia segura a la app host.
3. En Android, registrar filtros adecuados para URL/texto compartido, procesar intents y duplicados.
4. Probar en dispositivos físicos y cada red social por separado: algunas apps solo exponen un enlace desde su menú compartir y otras difieren por versión.
5. Mantener modo manual de pegar un enlace como respaldo universal.

### Fase 4 — Notificaciones y lanzamiento
1. Notificaciones locales/remotas según recordatorios programados, zona horaria y permisos.
2. Pruebas de notificación al cambiar zona horaria, con app cerrada y luego de actualizarse.
3. CI, revisión de seguridad, políticas de privacidad, iconografía, requisitos de App Store/Play Store y publicación controlada.

## Decisiones pendientes para Codex
- Inspeccionar el código fuente real antes de elegir React Native/Expo frente a alternativas. No asumir que el proyecto ya usa React.
- Definir si la expiración 1/7/30 días representa fecha límite visual, recordatorio de dispositivo o ambas.
- Acordar semántica de categorías, privacidad, cuentas, edición y qué sucede cuando el enlace deja de existir.
- Definir fuente y permisos de metadatos; nunca usar scraping o descargadores que incumplan condiciones de plataformas.

## Reglas de implementación
- Trabajar únicamente en una rama de funcionalidad o `development`; no escribir ni fusionar en `main` sin revisión.
- Entregar cambios pequeños con pruebas y descripción de impacto.
- No eliminar funciones, cambiar diseño ni sustituir datos reales sin justificarlo.
- No introducir claves o secretos en GitHub; documentar variables de entorno con valores de ejemplo.
- Separar características soportadas, prototipos y limitaciones conocidas en documentación y mensajes de la interfaz.
