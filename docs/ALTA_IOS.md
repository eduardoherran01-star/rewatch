# ReWatch — alta y distribución en iOS

## Estado del proyecto
- La versión web Studio 2.0 funciona sin instalación nativa en Safari mediante GitHub Pages.
- El código base Swift de ReWatchInbox y la extensión de Compartir está en `native/ios/`; **no está integrado todavía en un proyecto Xcode firmado**.
- `.github/workflows/ios-simulator.yml` prepara una app iOS de simulador usando Capacitor 9 y Swift Package Manager; compila sin firmar ni incluir todavía el target Share Extension. Un simulador NO produce un IPA instalable en un iPhone real.
- El bundle identifier propuesto de la app es `com.rewatch.app`; antes del alta final se debe confirmar que esté disponible y sea el identificador comercial deseado.

## 1. Crear o revisar Apple Developer Program
1. Abrir https://developer.apple.com/programs/enroll/ con tu Apple Account.
2. Elegir inscripción como persona física o como organización. Como persona física Apple muestra el nombre legal del titular como vendedor en App Store; como organización requiere la información y verificaciones correspondientes.
3. Completar verificación y cuota anual que indique Apple (en general US$99, en moneda local si se ofrece).
4. Ingresar a https://appstoreconnect.apple.com/ y comprobar la membresía y los permisos de creación de aplicaciones.
5. No proporcionar a desarrolladores contraseñas, códigos 2FA, claves privadas ni certificados de distribución por chat.

Documentación oficial de Apple:
- https://developer.apple.com/help/account/membership/program-enrollment/
- https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases

## 2. Preparación local para Xcode
Capacitor 9 requiere macOS con Xcode 27 o posterior y Node 24 o compatible. Recomendado Swift Package Manager.

```sh
git checkout development
npm install
npm test
npm run build:web
npx cap add ios --packagemanager SPM
npx cap sync ios
npx cap open ios
```

El proyecto iOS nativo `ios/` está excluido en el .gitignore actual. Se debe decidir versionarlo antes de configurar firmados y extensiones, evitando subir perfiles y credenciales.

## 3. Configuración de app y Share Extension
En Xcode:
1. Seleccionar el target `App`, marcar **Automatically manage signing**, elegir el Team de Apple Developer y configurar Bundle Identifier.
2. Añadir App Groups `group.com.rewatch.app` en el target `App`, siempre que Apple lo permita para el equipo.
3. Agregar `native/ios/App/ReWatchInboxPlugin.swift` y `native/ios/App/ReWatchViewController.swift` al target principal y configurar `ReWatchViewController` en el storyboard. Validar en simulador.
4. Crear target Share Extension, añadir `native/ios/ShareExtension/ShareViewController.swift` y su Info.plist; configurar bundle ID único (p. ej. `com.rewatch.app.share`, sujeto a disponibilidad) y App Groups idéntico. No asumir que el código Swift/plantillas están validados hasta compilar ambos targets.
5. Instalar en iPhone físico, probar Compartir desde YouTube, Instagram y TikTok (según enlaces ofrecidos por cada app) y confirmar almacenamiento/cola de enlaces.

## 4. TestFlight y App Store
1. Crear el registro de ReWatch en App Store Connect: nombre, plataforma iOS, idioma principal, bundle ID y SKU interno.
2. Completar metadata, soporte/contacto, política de privacidad, clasificación de edad y declaraciones de uso de datos (revisarlas conforme a la funcionalidad real).
3. Desde Xcode generar un archive firmado con el Team de Apple Developer y subirlo a App Store Connect.
4. Activar TestFlight, invitar testers internos y validar los flujos en iPhone físico.
5. Tras completar requisitos legales/de privacidad, enviar la versión de producción a App Review.

## Pendiente de validar
- Compilación de simulador iOS en GitHub Actions con Xcode 27.
- Integración y compilación de Share Extension en proyecto Xcode final.
- Firma real y acceso a equipo Developer y a App Store Connect.
- Pruebas físicas del menú Compartir y persistencia en iOS.
- Notificaciones locales reales, sincronización y publicación pública.

No se ha creado ninguna app en el Apple Account del usuario ni se ha enviado contenido a App Store Connect.
