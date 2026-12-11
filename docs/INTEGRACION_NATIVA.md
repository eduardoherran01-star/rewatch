# ReWatch — Receptor nativo de enlaces (avance de implementación)

## Primera compilación Android verificada

El **11 de diciembre de 2026** se compiló el primer APK Android Debug con éxito en GitHub Actions.

- Ejecución: https://github.com/eduardoherran01-star/rewatch/actions/runs/48714638275
- Artefacto: `rewatch-android-debug`, ZIP descargable desde la sección **Artifacts** de la ejecución.
- Se instalaron dependencias, Android SDK 37.0, se generó el proyecto Capacitor, se integró el receptor `ACTION_SEND`, se ejecutó Gradle `assembleDebug` y se publicó el artefacto.
- Las pruebas web de Node.js también pasaron durante la ejecución.
- El APK es para **pruebas**, no está firmado para publicación comercial ni validado en un teléfono físico. No se ha verificado todavía el menú compartir de las distintas redes sociales.
- El artefacto expira automáticamente el 25 de diciembre de 2026; se puede generar otro con el flujo `.github/workflows/android-debug.yml`.

## Resumen

Se agregó código fuente real para dos componentes nativos **aún no compilados en dispositivos**:
- Android: receptor `ACTION_SEND` (`text/plain`) dentro de `MainActivity`, cola persistente con `SharedPreferences` y plugin Capacitor `ReWatchInbox`.
- iOS: código de Share Extension, cola persistente en App Groups y plugin Swift Capacitor `ReWatchInbox`.

El JavaScript `scripts/native-inbox.js` usa la misma interfaz para ambos:
`getPending() -> {share: {id, title, text} | null}` y `ack({id})`.

**Importante:** la app no guarda automáticamente los videos al compartir. Abre su formulario para seleccionar prioridad y categoría. El elemento se elimina de la cola nativa solo después de guardar el enlace o confirmar que ya existe. Si se cancela, queda pendiente para una siguiente sesión. Actualmente solo se conservan 30 enlaces en la cola; al alcanzar ese límite se descarta el más antiguo. Estos elementos son enlaces, no videos descargados.

## Android — generación e instalación

Requisitos: Node.js >=24, Java, Android Studio y Android SDK compatibles con Capacitor 9.

```bash
npm install
npm test
npm run build:web
npx cap add android
npm run native:android:install
npx cap sync android
npx cap open android
```

`npm run native:android:install` copia los 3 archivos Java desde `native/android/app/src/main/java/com/rewatch/app/` a `android/app/src/main/java/com/rewatch/app/` y añade el filtro de `native/android/intent-filter.xml` al `AndroidManifest.xml`. Es idempotente: no duplica el filtro, pero **se niega a sobrescribir un MainActivity personalizado**. Si tienes uno personalizado, integra los cambios manualmente.

Pruebas necesarias en Android físico:
1. Instalar y abrir ReWatch (versión compilada).
2. En YouTube, TikTok o Instagram, tocar Compartir → ReWatch, si la app de origen lo permite.
3. Comprobar que ReWatch muestra el enlace, permite elegir prioridad/categoría y lo guarda.
4. Repetir con la app cerrada y luego abierta; compartir dos enlaces seguidos.
5. Cancelar una importación y reiniciar la app: el elemento debe reaparecer.
6. Volver a compartir un enlace ya guardado: verificar duplicados y confirmación de la cola.
7. Rotar el dispositivo y verificar que no duplique el mismo Intent.

Limitación: Android solo declara `text/plain` compartido, no archivos multimedia (`video/*`) ni URL de videos privados que no admitan compartir.

## iOS — integración obligatoria en Xcode (NO automatizada)

1. Ejecutar `npm install && npm run build:web && npx cap add ios && npx cap sync ios && npx cap open ios` desde un Mac compatible.
2. Dentro del target principal `App`, agregar al proyecto Xcode los archivos `native/ios/App/ReWatchInboxPlugin.swift` y `native/ios/App/ReWatchViewController.swift`; comprobar Target Membership.
3. Abrir `Main.storyboard` del target principal, cambiar la clase del `CAPBridgeViewController` a `ReWatchViewController` en su módulo. El `capacitorDidLoad()` registra el plugin en el bridge.
4. Agregar capability **App Groups** al target principal y activar `group.com.rewatch.app`. El archivo de ejemplo `native/ios/App/ReWatch.entitlements` documenta los derechos necesarios; la configuración final debe realizarse en Signing & Capabilities del proyecto real.
5. Crear un nuevo target **Share Extension** con nombre `ShareExtension`. Incluir el código `native/ios/ShareExtension/ShareViewController.swift` en ese target y configurar su `Info.plist` según la plantilla del repositorio. Verificar Target Membership y el module name de `NSExtensionPrincipalClass`.
6. Agregar capability **App Groups** también al target Share Extension, con el mismo grupo `group.com.rewatch.app`; configurar identificadores de firma, provisioning y bundling de ambos targets.
7. Compilar y probar el dispositivo. Desde una red social elegir Compartir → ReWatch Share Extension → Guardar enlace. **La extensión deja el enlace en una cola; el usuario después abre ReWatch y selecciona prioridad/categoría**. No se utiliza ningún método no soportado para abrir la app principal desde la extensión.

No se garantiza la aparición de la extensión en el panel de compartir de todas las redes sociales: depende del contenido expuesto por cada aplicación.

## Qué NO está terminado

- Android ya cuenta con un APK Debug generado por CI, pero no se ha validado la ejecución en un dispositivo físico. iOS sigue sin compilarse ni firmarse.
- El target Share Extension iOS debe crearse/configurarse en Xcode. No hay un proyecto iOS ya firmado.
- Falta configurar y probar notificaciones de sistema con app cerrada, base de datos y sincronización.
- La PWA Android de `manifest.webmanifest` es un flujo distinto de la app Android nativa.
- La cola iOS se comparte solo dentro de App Groups; la base web `rw3` no se sincroniza automáticamente.
- No uses la app como servicio de descarga de videos: únicamente guarda enlaces.

## Verificación automatizada

Ejecutar `npm test` y `npm run build:web`; las pruebas cubren el receptor JavaScript y la instalación del manifiesto en un Android simulado, pero NO sustituyen una compilación nativa.
