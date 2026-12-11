# ReWatch — primera base móvil (Capacitor + PWA)

## Compilación Android Debug realizada

El 11/12/2026, el workflow `.github/workflows/android-debug.yml` generó un APK Debug correctamente. La ejecución verificable es: https://github.com/eduardoherran01-star/rewatch/actions/runs/48714638275

En **Artifacts** descarga `rewatch-android-debug`; descomprime y obtiene el APK. Es una compilación interna no destinada a Play Store. Aún falta verificar el comportamiento en un teléfono real.

## Lo que YA funciona

- El proyecto web tiene un manifiesto `manifest.webmanifest` con una entrada `share_target` de tipo GET, que permite que **una PWA instalada en navegadores Android compatibles** pueda aparecer en el menú del sistema para recibir un enlace o texto compartido.
- El enlace compartido se extrae tanto de `url` como de textos con descripción + URL, y pasa al formulario de ReWatch; el usuario **confirma prioridad/categoría** antes de guardar.
- El título compartido también se usa como valor inicial editable del formulario.
- Funciona el guardado manual de un enlace sin instalar nada.
- `npm run build:web` crea un directorio `www/` para una app de Capacitor con los archivos actuales.

## Preparación del empaquetado móvil

Se elige **Capacitor**, y no una reescritura inmediata en React Native, porque hoy ReWatch está hecho en HTML/JavaScript sin framework. Permite conservar el diseño, compartir código y generar proyectos nativos.

Requisitos: Node compatible con Capacitor, entorno Android Studio y para iOS un Mac con Xcode y cuenta Apple Developer para distribución.

```sh
npm install
npm test
npm run build:web
npx cap add android
npx cap add ios
npx cap sync
npx cap open android
npx cap open ios
```

Los directorios nativos generados se excluyen del repositorio en este primer esqueleto; se deben integrar/versionar en una etapa posterior con sus ajustes de permisos.

**Actualización:** el receptor nativo `ACTION_SEND` Android se integró y compiló en CI. El código de Share Extension iOS existe, pero todavía requiere creación del target y validación con Xcode y dispositivo real. El manifiesto PWA es un flujo independiente. El manifiesto `share_target` aplica a PWA instaladas que lo soporten y NO equivale al mecanismo nativo de apps empaquetadas con Capacitor.

## Próximos incrementos (imprescindibles para el objetivo del producto)

1. **Android nativo**: el código de `ACTION_SEND` ya está integrado y compilado. Falta probar la recepción en dispositivo físico, incluyendo arranque en frío y diversos menús de compartir.
2. **iOS nativo**: crear un Share Extension target en Xcode con App Groups para comunicar el enlace a ReWatch y autenticación en caso necesario.
3. **Notificaciones**: migrar recordatorios visuales a notificaciones locales y evaluar sincronización remota; solicitar permiso al usuario.
4. **Almacenamiento**: diseñar migración de datos `rw3` a una base de datos común con autenticación; `localStorage` web y `localStorage` del WebView NO se sincronizan ni comparten automáticamente.
5. **Instalación PWA**: agregar imágenes PNG de 192/512 y probar en Android; SVG por sí solo no garantiza que el navegador ofrezca instalar la PWA.
6. Probar cada flujo en dispositivos reales y plataformas reales; no prometer soporte de todos los menús de terceros.

## Pruebas rápidas de Share Target (Android con Chrome compatible)

1. Publicar esta versión por HTTPS con el manifiesto y service worker en mismo origen.
2. Instalar la PWA desde Chrome Android (si el navegador ofrece la opción).
3. Abrir un video en YouTube/TikTok/Instagram y elegir **Compartir**; seleccionar ReWatch si se ofrece.
4. ReWatch abre el formulario, recoge enlace y título si se proporcionan, y pide confirmar prioridad.
5. Si la app de origen no expone la PWA en Compartir, usar el enlace manual. iOS Safari no ofrece Web Share Target equivalente.

## Referencias técnicas
- https://capacitorjs.com/docs/getting-started
- https://capacitorjs.com/docs/v9
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/share_target
