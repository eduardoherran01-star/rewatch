# ReWatch — alta y distribución en iOS

## Estado del proyecto
- La versión web Studio 2.0 funciona sin instalación nativa en Safari mediante GitHub Pages.
- El plugin ReWatchInbox y la extensión Compartir están integrados y compilados en un proyecto iOS de simulador **sin firmar**. La firma de distribución todavía no se ha realizado.
- `.github/workflows/ios-simulator.yml` genera, compila e instala la app con Share Extension en un simulador iOS, sin Apple Developer. Este artefacto NO es un IPA instalable en un iPhone real.
- El bundle identifier propuesto de la app es `com.rewatch.app`; antes del alta final se debe confirmar que esté disponible y sea el identificador comercial deseado.

## Prueba gratuita en tu propio iPhone con una Mac

**Estado verificado:** GitHub Actions run 48719419775 generó con éxito una app iOS para el simulador de Xcode 27, usando Capacitor 9 y Swift Package Manager. Este artefacto no se instala en un iPhone físico; el proceso siguiente lo compila y firma localmente.

**Sin pagar Apple Developer:** Apple permite iniciar sesión con una Apple Account personal y usar el equipo `Personal Team` para instalar y probar apps personales desde Xcode. Los perfiles gratuitos caducan periódicamente (normalmente a los 7 días); tendrás que volver a iniciar la aplicación desde Xcode para renovar la firma. Las capacidades de App Groups/Share Extensions pueden requerir la membresía de pago.

### 1. Preparación en Mac

Instalar Xcode 27 o posterior desde la App Store; abrirlo una vez para completar licencias/componentes. Instalar Node.js 24 o posterior desde nodejs.org. También se necesita Git, disponible mediante Xcode Command Line Tools.

En la app **Terminal** de la Mac:

```bash
git clone https://github.com/eduardoherran01-star/rewatch.git
cd rewatch
git switch development
npm run ios:preview
```

El comando `npm run ios:preview` ejecuta automáticamente: comprobar la versión de Node/Xcode; instalar las dependencias; ejecutar tests; construir la versión web; generar la plataforma iOS si no existe; sincronizar y abrir Xcode.

Si el repositorio ya está descargado, en su carpeta ejecuta `git switch development && git pull && npm run ios:preview`. No ejecutes `git clone` dentro de una copia existente.

### 2. Firma gratuita en Xcode

1. En **Xcode → Settings → Accounts**, agregar la Apple Account personal. Sin membresía aparecerá como **Personal Team**.
2. Seleccionar el proyecto azul `App` en el navegador izquierdo y el target **App**.
3. Ir a **Signing & Capabilities**; activar **Automatically manage signing** y seleccionar tu **Personal Team**.
4. Si el identificador `com.rewatch.app` no es aceptado, asignar un identificador único de prueba (por ejemplo, uno derivado de un dominio bajo tu control); no cambiar sin razón el identificador final de producción.
5. Conectar el iPhone a la Mac con cable, desbloquearlo y elegir **Confiar en este ordenador** si aparece.
6. En el selector de destino de Xcode, elegir tu iPhone (no un simulador). Para el primer arranque iOS puede pedir habilitar **Developer Mode** en Ajustes → Privacidad y seguridad → Modo de desarrollador, y reiniciar el teléfono.
7. Presionar el botón **Run ▶** de Xcode. Si iOS solicita confiar en el desarrollador, seguir las indicaciones del teléfono.
8. Abrir **ReWatch** desde su propio icono. Verificar guardar, editar, prioridades y persistencia local. Para introducir un video, copiar el enlace y pegarlo dentro de la app.

### Límites de la prueba gratuita

- La app principal y la Share Extension ya compilan juntas, pero usar la extensión en un iPhone físico requiere firma y capacidades App Groups correctas; esta prueba con cuenta gratuita no valida el menú Compartir real.
- La app instalada por Xcode utiliza su propio almacenamiento WebView; la biblioteca local de Safari no se transfiere automáticamente.
- No es una distribución TestFlight; tampoco permite compartir instaladores públicos.
- Si eliges otro Bundle Identifier, Xcode puede tratar la instalación como una app distinta, con datos locales independientes.
- No compartas contraseñas, Apple Account ni certificados de firma.

Referencia oficial: https://developer.apple.com/help/account/basics/about-your-developer-account/ y https://capacitorjs.com/docs/getting-started/environment-setup

---
## Resultado confirmado: iOS nativo compila en GitHub Actions

El 11 de diciembre de 2026, **la ejecución 48723724015 finalizó correctamente**: generación Capacitor 9 con Swift Package Manager, integración del plugin nativo, target Share Extension, incrustación de la extensión en la app y compilación completa de simulador con Xcode 27.

- Evidencia: https://github.com/eduardoherran01-star/rewatch/actions/runs/48723724015
- Artefacto: `rewatch-ios-simulator`, 1.6 MB aprox., expira el 18 de diciembre de 2026.
- **No es un IPA instalable en iPhone ni está firmado**. Tampoco se ha probado en dispositivo real el menú Compartir.
- Próxima etapa técnica: pruebas funcionales de recepción/cola mediante simulador o pruebas instrumentadas; revisión de bundle ID, iconos y metadatos; posteriormente firma y TestFlight si se contrata Apple Developer.

## Pruebas del intercambio nativo de enlaces

- El proyecto usa un único archivo `native/ios/Shared/ReWatchShareQueue.swift` **compilado dentro de ambos targets**, App y ShareExtension. La extensión escribe el enlace y el plugin de la app lo lee y confirma mediante el mismo App Group.
- El paquete `Package.swift` permite ejecutar en macOS los tests de la cola real con `swift test`: almacenamiento compartido, FIFO, límite de 30 enlaces, título/texto truncados y confirmación explícita.
- `tests/native-inbox.test.cjs` valida el comportamiento del puente JavaScript: confirmación, cancelación, duplicados, segundo plano y reintentos.
- Los tests de Swift usan un grupo de UserDefaults temporal aislado, **no** el grupo de Apple firmado. Por eso las pruebas son una verificación del código nativo, no una validación de los entitlements de producción.
- La prueba de simulador anterior `48725768204` instaló, lanzó la app y tomó una captura. No reprodujo interacciones reales en Instagram/TikTok.

**Falta comprobar físicamente:** aparecer como destino de Compartir, recibir un enlace desde una red social y persistirlo con los App Groups firmados mediante Apple Developer.

## Robustez del enlace recibido de otras aplicaciones

La extensión iOS extrae ahora la primera URL web válida del texto que recibe, mediante `native/ios/Shared/ReWatchShareLink.swift`, **antes de enviarla a la cola nativa**. Esto permite procesar enlaces rodeados de texto de Instagram, TikTok o YouTube, incluyendo mensajes largos, sin truncar la URL por cortar primero la descripción.

`tests/ios-native/ReWatchShareQueueTests.swift` incluye casos de formatos de enlace, texto sin URL, datos de usuario/contraseña en la URL y descripciones largas. La integración de la clase en ambos targets se realiza en `scripts/setup-ios.rb`. Estas pruebas no simulan la aplicación real de Instagram/TikTok ni sustituyen una prueba física del menú Compartir.

## Integración automatizada de Compartir (preparación en GitHub)

Ahora existe `scripts/setup-ios.rb`, que agrega al proyecto de Capacitor 9 una **Share Extension** y su integración nativa. El script:
- copia y registra `ReWatchInboxPlugin.swift` y `ReWatchViewController.swift` en la app;
- usa la entrada SwiftUI `CapacitorView.swift` para cargar `ReWatchViewController` (Capacitor 9 ya no usa `Main.storyboard`);
- crea el target `ShareExtension`, añade `ShareViewController.swift`, configura `Info.plist`, crea la dependencia y embebe el `.appex`;
- agrega los archivos de derechos App Groups a ambos targets.

El flujo `.github/workflows/ios-simulator.yml` ejecuta este paso automáticamente y compila **sin firma** en la nube. La compilación completa de simulador ya está verificada; la firma con cuenta Developer y las pruebas físicas de Compartir siguen siendo necesarias. Ni un build de simulador ni el `.app` resultante constituyen una IPA para instalar directamente en un iPhone.

**El Apple Developer Program sigue sin contratarse.** Hasta distribuir la versión nativa, sigue utilizando la web desde Safari.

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
3. Ejecutar `gem install xcodeproj --no-document && ruby scripts/setup-ios.rb` para integrar automáticamente el plugin Swift y `ReWatchViewController` con la entrada SwiftUI `CapacitorView.swift`.
4. El mismo script crea el target Share Extension (`com.rewatch.app.share`) con Info.plist y entitlements `group.com.rewatch.app`; comprobar que ambos identificadores y App Groups puedan firmarse por tu equipo de Apple Developer.
5. Instalar en iPhone físico, probar Compartir desde YouTube, Instagram y TikTok (según enlaces ofrecidos por cada app) y confirmar almacenamiento/cola de enlaces.

## 4. TestFlight y App Store
1. Crear el registro de ReWatch en App Store Connect: nombre, plataforma iOS, idioma principal, bundle ID y SKU interno.
2. Completar metadata, soporte/contacto, política de privacidad, clasificación de edad y declaraciones de uso de datos (revisarlas conforme a la funcionalidad real).
3. Desde Xcode generar un archive firmado con el Team de Apple Developer y subirlo a App Store Connect.
4. Activar TestFlight, invitar testers internos y validar los flujos en iPhone físico.
5. Tras completar requisitos legales/de privacidad, enviar la versión de producción a App Review.

## Pendiente de validar
- Compilación de simulador iOS con Xcode 27: **aprobada** en GitHub Actions run 48719419775. Falta compilación y firma local en el iPhone.
- La generación, inclusión y compilación de la Share Extension están verificadas en el simulador; falta firmarla y probarla en dispositivo real.
- Firma real y acceso a equipo Developer y a App Store Connect.
- Pruebas físicas del menú Compartir y persistencia en iOS.
- Notificaciones locales reales, sincronización y publicación pública.

No se ha creado ninguna app en el Apple Account del usuario ni se ha enviado contenido a App Store Connect.
