# ReWatch — preparación de beta privada para TestFlight

**Estado al 11 de diciembre de 2026:** Este documento y el flujo manual de GitHub preparan la distribución, pero **no** existe una IPA firmada, subida a Apple, ni un grupo de TestFlight creado desde este repositorio. No se ha contratado Apple Developer desde ChatGPT. El flujo de simulador es independiente.

## Qué está automatizado

- `.github/workflows/ios-testflight.yml` solamente se ejecuta manualmente, desde la rama `development`, introduciendo `UPLOAD`. La ejecución tiene destino `testflight` para permitir revisores/protecciones si se configuran en GitHub.
- Si faltan credenciales, aborta antes de compilar o enviar nada.
- Genera Capacitor con Swift Package Manager, ejecuta `npm test` y `swift test`, integra App y ShareExtension y prepara firma **manual** independiente para ambos.
- Importa una identidad **Apple Distribution**, dos perfiles App Store compatibles con App Groups y una clave de App Store Connect; genera archive e IPA, y la sube con `xcrun altool`.
- Nunca subas una identidad `.p12`, una clave `.p8`, perfiles `.mobileprovision` ni contraseñas a Git, Issues o a este chat. Las credenciales se almacenan como secretos de GitHub y archivos efímeros en el runner.

**Este camino de firma todavía no está probado**: solo se podrá ejecutar cuando exista una cuenta Apple Developer válida, los identificadores y perfiles estén creados y App Store Connect acepte la aplicación.

## Requisitos que debe configurar el titular en Apple

1. Contratar Apple Developer Program en https://developer.apple.com/programs/enroll/ (si desea distribuir mediante TestFlight).
2. En Certificates, Identifiers & Profiles, registrar `com.rewatch.app` (App) y `com.rewatch.app.share` (Share Extension), activar **App Groups** en ambos, crear/activar `group.com.rewatch.app` y asociarlo a ambos App IDs.
3. Crear un certificado Apple Distribution exportable como `.p12`, con su contraseña; crear **dos** perfiles de distribución App Store (uno para cada App ID) que contengan el App Group correspondiente.
4. En App Store Connect https://appstoreconnect.apple.com, dar de alta la app iOS con el identificador `com.rewatch.app`, sujeto a disponibilidad, y configurar el acceso adecuado de una **API key** (Key ID, Issuer ID y archivo `.p8`).
5. Completar requisitos de beta, como contacto, descripción, clasificación por edad, política de privacidad y export compliance; configurar un grupo interno de testers. Los testers externos pueden requerir la revisión de Apple.

## Variables y secretos de GitHub

En el repositorio, abrir **Settings → Environments → testflight**, y configurar las protecciones de aprobación de despliegue deseadas. Los valores también pueden almacenarse como secrets/variables del repositorio con alcance restringido, aunque el entorno facilita gobernanza.

| Tipo | Nombre | Contenido |
|---|---|---|
| Variable | `IOS_TEAM_ID` | Team ID de Apple (10 caracteres) |
| Variable | `ASC_API_KEY_ID` | Key ID de App Store Connect |
| Variable | `ASC_ISSUER_ID` | Issuer ID de App Store Connect |
| Secreto | `IOS_DISTRIBUTION_P12_BASE64` | Archivo `.p12` Apple Distribution, codificado en Base64 |
| Secreto | `IOS_DISTRIBUTION_P12_PASSWORD` | Contraseña original del `.p12` |
| Secreto | `IOS_APPSTORE_PROFILE_BASE64` | Perfil App Store de `com.rewatch.app` en Base64 |
| Secreto | `IOS_SHARE_PROFILE_BASE64` | Perfil App Store de `com.rewatch.app.share` en Base64 |
| Secreto | `ASC_API_KEY_P8_BASE64` | Clave `.p8` de App Store Connect en Base64 |

En macOS, `base64 -i archivo -o archivo.txt` puede utilizarse para producir una copia en texto para el campo secreto. **No subir esos archivos al repositorio**. Revisa las opciones del comando `base64` en tu sistema; los archivos secretos deben conservarse fuera de Git. El flujo vuelve a verificar que los perfiles pertenecen al Team y bundle IDs correctos y tienen el grupo `group.com.rewatch.app`.

## Activación del workflow (requiere autorización para actualizar main)

**Importante:** GitHub solo habilita el botón manual `Run workflow` cuando el archivo `.github/workflows/ios-testflight.yml` está presente en la rama predeterminada `main`. Por seguridad, este flujo está **preparado únicamente en `development` y aún no es ejecutable desde la interfaz**. Antes de la primera beta, el titular debe autorizar la incorporación del archivo a `main` (mediante PR/revisión). Eso no implica subir ninguna app ni contratar Apple Developer. Una vez disponible en `main`, sí podrá elegirse la rama `development` para la ejecución manual.

## Inicio manual de la primera beta (solo después de la preparación)

1. En GitHub → **Actions** → **ReWatch iOS — TestFlight (manual, signed)** → **Run workflow**.
2. Elegir rama `development`, introducir `UPLOAD` y autorizar explícitamente la ejecución.
3. Revisar logs de archive, export y upload. Una carga exitosa todavía necesita **procesamiento de Apple** antes de aparecer como build de TestFlight.
4. En App Store Connect, asignar build a testers; abrir TestFlight en un iPhone real.
5. Verificar **Compartir → ReWatch → Guardar** con enlaces ofrecidos por Instagram, TikTok y YouTube. Confirmar que se conservan cuando se cierra la app y no se duplican.

## Pendientes reales antes de la distribución

- Revisar un **icono PNG de producción** y pantallas/splash: la compilación simulada no certifica los materiales de marca finales.
- Preparar y publicar una política de privacidad definitiva con URL y datos de contacto reales, incluyendo el uso de fuentes externas y los sitios externos abiertos.
- Completar metadatos y consentimiento/compliance según el comportamiento real, y verificar que App Store Connect acepta identificadores de la app y Share Extension.
- Ejecutar la **primera compilación firmada** y probar los permisos App Groups en dispositivo real.
- El archivo de firma no está habilitado por defecto; los secretos no se crean automáticamente.

Referencia: https://developer.apple.com/help/app-store-connect ; https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases
