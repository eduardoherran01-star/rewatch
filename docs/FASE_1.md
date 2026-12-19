# ReWatch — Fase 1: organización y recordatorios web

## Qué se implementó
- Se puede asignar una **categoría libre** al guardar un video y escoger entre categorías ya utilizadas.
- Las categorías se muestran en las fichas y se pueden filtrar mediante chips horizontales.
- Desde el detalle del video se puede **editar título, prioridad, categoría, notas y recordatorio**.
- El campo `reminderAt` es independiente de `expiresAt` (plazo visual asociado a la prioridad), y se guarda en formato ISO con zona horaria.
- Los recordatorios vencidos aparecen en la ficha, en el detalle y en una notificación **dentro de la aplicación** al abrirla o mientras está en primer plano (comprobación cada 30 segundos). No son notificaciones push ni se disparan si el sitio está cerrado.
- La búsqueda incluye categorías y notas.
- Se conservan los registros `rw3` anteriores; `category`, `notes` y `reminderAt` son opcionales.
- El respaldo JSON previo incorpora los campos nuevos sin cambiar su formato (arreglo de elementos).

## Límites explícitos
- No hay push notifications, notificaciones en segundo plano ni sistema nativo de iOS/Android. Se implementarán cuando existan clientes móviles.
- Las categorías se deducen de los videos que las usan; si la última referencia se borra, la categoría desaparece del filtro.
- La prioridad conserva su plazo original `expiresAt` si se cambia posteriormente; no se modifica automáticamente el recordatorio específico.
- No hay sincronización entre navegadores, usuarios ni dispositivos.
- Sigue pendiente la **importación** de respaldos JSON. No borres los datos del navegador.
- No existe todavía un entorno de pruebas automatizadas de interfaz con navegador real.

## Verificación manual recomendada
1. En un navegador vacío, guardar URL con categoría, prioridad y recordatorio; comprobar la ficha y el filtro.
2. Editar un video y comprobar que persisten título, prioridad, categoría, notas y fecha al recargar.
3. Crear un recordatorio próximo; observar el aviso con la app abierta y comprobar que no se promete aviso con la app cerrada.
4. Abrir una instalación antigua con `rw3` y confirmar que los videos siguen apareciendo, sin pérdida de enlaces.
5. Exportar JSON de respaldo y comprobar que incluye los campos nuevos.
6. Probar acceso, foco y desplazamiento del formulario en iPhone/Android cuando haya dispositivos disponibles.

## Ejecución de pruebas automatizadas
`npm test` con Node.js 18 o superior; GitHub Actions ejecuta el mismo comando en cada push a `development`.
