# ReWatch AI — activación del piloto de resúmenes y migración del alojamiento

**Estado:** código + pruebas + interfaz privada preparados en rama `development`. **No desplegado.** Ningún pago, clave, cuenta Cloudflare o OpenAI se ha creado desde aquí.

## A. Resumen con IA (piloto por invitación)

**Qué hace:** el usuario pega una transcripción, subtítulos autorizados, sus notas o una descripción. El servicio devuelve una idea principal, de 1 a 6 puntos, acciones, y las limitaciones de la fuente. La interfaz llama al servicio HTTPS mediante invitación. **No descarga ni transcribe automáticamente contenidos de Instagram, TikTok o YouTube** y no guarda la transcripción en nuestra base de datos D1.

**Componentes:**
- `api/worker.mjs`: Cloudflare Worker, verifica origen, token, consentimiento, tamaño, cuota mensual y respuesta JSON estructurada del proveedor.
- `api/schema.sql`: D1 con `pilot_accounts` (solo token SHA-256) y `pilot_usage` por mes.
- `api/wrangler.toml`: configuración de Worker y marcador del ID de D1, que debe sustituir el titular.
- `pilot/ai.html`: pantalla de prueba que solo se incluye al compilar con `REWATCH_AI_ENDPOINT`; no almacena el código de invitación.
- `scripts/issue-pilot-token.cjs`: genera en un entorno seguro un código y su hash para un tester; **no ejecutarlo en GitHub Actions**.
- `tests/ai-worker.test.cjs` y `tests/ai-summary-contract.test.cjs`: verifican consentimiento, respuesta de IA simulada, atribución, límites, invitaciones y manejo de errores.

### Activación (requiere Cloudflare y OpenAI API)

1. Abrir una cuenta de Cloudflare y crear una base D1 llamada `rewatch-ai-pilot`. Con `npx wrangler d1 create rewatch-ai-pilot`, Cloudflare entrega un `database_id` que debe reemplazar `REPLACE_WITH_D1_DATABASE_ID` en `api/wrangler.toml`. Nunca guardar claves en el repositorio.
2. Crear las tablas mediante `npx wrangler d1 execute rewatch-ai-pilot --remote --file=api/schema.sql`, desde el directorio raíz con la cuenta Cloudflare autenticada.
3. Configurar `OPENAI_API_KEY` mediante `cd api && npx wrangler secret put OPENAI_API_KEY`. El plan de ChatGPT no sustituye la cuenta y facturación de OpenAI API.
4. Revisar `ALLOWED_ORIGIN` para que coincida exactamente con el origen de la web que va a utilizar el piloto. Actualmente propone `https://eduardoherran01-star.github.io` por el sitio publicado; si migra a Cloudflare Pages, **actualizarlo**.
5. Ejecutar `cd api && npx wrangler deploy`. Asegurarse de que el Worker responde en `/v1/ai/summaries`.
6. En un ordenador de confianza, ejecutar `node scripts/issue-pilot-token.cjs tester1 20`. El resultado incluye una clave y un SQL. Ejecutar **únicamente la sentencia SQL de hash** en D1 remota mediante un cliente seguro. Entregar el código por un canal privado al tester. La clave original nunca entra en GitHub.
7. Publicar la web con la variable **pública** `REWATCH_AI_ENDPOINT=https://TU-WORKER.workers.dev/v1/ai/summaries`, mediante el pipeline de assets de Pages; el compilador incluye `ai.html` solo si esta variable existe y es HTTPS. **Nunca poner OPENAI_API_KEY ni el código de invitación en esa variable**.
8. Verificar un caso real de 150–300 palabras aportadas por el usuario. Revisar precisión, errores, costos reales y trazabilidad antes de ampliar invitaciones.


### Verificación previa a usuarios reales (sin gastar tokens)

Después de desplegar el Worker y las tablas de D1, usa:

```bash
node scripts/smoke-ai-pilot.cjs https://TU-WORKER.workers.dev https://eduardoherran01-star.github.io
```

- `GET /healthz` devuelve `200 {"status":"ready"}` solo cuando hay origen HTTPS configurado, clave de API presente, binding D1 y las tablas esenciales disponibles; de lo contrario devuelve `503`.
- El comprobador verifica que una solicitud **sin token de invitación** reciba `401` y que un origen externo reciba `403`.
- El comprobador **no llama a OpenAI**, no requiere una clave de invitación y no consume cupos de resúmenes. Si la web migra de dominio, sustituye el segundo argumento por el origen HTTPS exacto de la nueva web.
- Importante: `/healthz` no comprueba el saldo ni la validez de la cuenta de OpenAI API. La primera generación real requiere una prueba controlada y facturación habilitada.

En este estado, el enlace «Resumir con IA» de cada video se muestra solamente cuando `REWATCH_AI_ENDPOINT` está configurada en la compilación web. No es una suscripción ni valida pagos.

**Control de costos:** el backend impone un máximo mensual de llamadas global para todo el piloto (predeterminado: 200) mediante `pilot_global_usage`, además de la cuota mensual por invitación. El límite se puede reducir con `PILOT_GLOBAL_MONTHLY_LIMIT` en el entorno; no constituye un límite monetario de OpenAI. Antes de implementar estos cambios en un D1 que ya exista, aplicar el esquema actualizado de `api/schema.sql`.

**Límite preventivo de gastos:** además de los créditos mensuales de resúmenes, el piloto ahora incluye **intentos diarios no reembolsables**: 8 por invitación y 40 para todo el servicio por defecto. Esto evita llamadas ilimitadas al proveedor cuando responde con errores y los créditos de resumen se reponen. Los valores se ajustan mediante `PILOT_DAILY_USER_ATTEMPTS` y `PILOT_DAILY_GLOBAL_ATTEMPTS`. Los intentos que fallen también pueden contarse para la cuota diaria, por seguridad. `api/schema.sql` incluye `pilot_attempts` y `pilot_global_attempts`; aplicar estas tablas antes de desplegar el Worker actualizado. **No es un techo exacto de gasto monetario:** establecer un presupuesto y alertas en el proveedor y probar los precios reales antes de abrir invitaciones.

**Seguridad/privacidad:** no introducir información sensible sin evaluar condiciones del proveedor. Worker llama a Responses API con `store:false`; eso **no garantiza retención cero absoluta** por parte del proveedor. D1 almacena identificadores hash y consumo, no transcripciones. Aun así, el proveedor de IA procesa el texto enviado. La API usa `Access-Control-Allow-Origin` fijo, tokens de 256 bits y reserva de crédito por actualización condicional en D1.

**Limitaciones:** un token de invitación puede ser compartido; no equivale a una cuenta de usuario. No se ofrecen pagos automáticos, sincronización ni obligaciones de nivel de servicio. El límite mensual por tester no sustituye un límite monetario global del proveedor. Configurar presupuestos/alertas de API antes de repartir invitaciones. Las pruebas automáticas simulan las respuestas de OpenAI: todavía no hemos confirmado una generación real ni compatibilidad de permisos de producción.

## B. Preservar la web al hacer privada la fuente

Actualmente GitHub confirmó que `eduardoherran01-star/rewatch` es **público**. La PWA se aloja en GitHub Pages desde la rama `development`; volverla privada directamente podría interrumpir el sitio en un plan sin Pages privado.

### Migración segura propuesta

1. El titular crea un proyecto **Direct Upload** de Cloudflare Pages, sin conectar el repositorio completo. Esto publica exclusivamente el directorio construido `www/` (que no incluye tests, documentación interna ni el servidor).
2. En GitHub, crear el entorno `web-production` y las credenciales necesarias:
   - secreto `CLOUDFLARE_API_TOKEN` con permisos mínimos de Pages;
   - variable `CLOUDFLARE_ACCOUNT_ID`;
   - variable `CLOUDFLARE_PAGES_PROJECT` (nombre exacto del proyecto ya creado);
   - variable opcional `REWATCH_AI_ENDPOINT` **solo cuando el piloto esté listo**.
3. El flujo `.github/workflows/cloudflare-static.yml` necesita aprobación para quedar disponible en `main` como workflow manual. No lo hemos fusionado: `main` requiere autorización separada. El pipeline solo despliega `www/`.
4. Probar la nueva URL en Safari/iPhone. El origen de `localStorage` cambia; los datos de la web antigua no se transfieren solos. Usar **Exportar respaldo ⇩** en la URL anterior e **Importar respaldo ⇧** en la nueva, primero con una biblioteca de prueba y luego con la real. Conservar la URL antigua durante la transición.
5. Solo después de verificar que se puede acceder, importar y recuperar enlaces, solicitar al titular cambiar la visibilidad del repositorio fuente a privada (GitHub Settings → General → Change repository visibility) y comprobar el nuevo despliegue. Para el plan gratuito, usar Pages externo; la web pública sigue entregando JS visible, pero el backend, pruebas y proyectos futuros quedan privados.
6. Revisar forks y copias pasadas; cambiar visibilidad **no revoca clones existentes ni hace secreto el JavaScript publicado históricamente**.

## C. Titularidad legal y marca

- Conservar el historial de commits, diseños, documentos y versiones y verificar quién puede reivindicar derechos sobre cada componente. Preparar dossier para un profesional de propiedad intelectual.
- Verificar `ReWatch` por coincidencia exacta y fonética, incluido posible conflicto con marcas/apps similares. **No se ha ejecutado una búsqueda registral concluyente ni presentado solicitud.**
- Herramienta oficial: https://marcanet2.impi.gob.mx/ ; marca comercial: https://www.gob.mx/impi/documentos/registro-de-marcas
- Programa de cómputo (INDAUTOR): https://tramitesindautor.cultura.gob.mx/tramites-mas-informacion/01/indautor-01-001.html
- Registrar software y nombre en función del análisis y la autorización del titular; ningún documento de ReWatch equivale a un registro otorgado.

## D. Aún no habilitado

- No existe una suscripción comercial Pro con Stripe ni App Store.
- No se han creado cuentas individuales, facturación recurrente o dashboards.
- No se han generado resúmenes reales con una clave OpenAI porque **no hay ninguna credencial ni servicio conectado**.
- No se ha cambiado visibilidad de GitHub, ni creado el proyecto Cloudflare, ni migrado dominio.
- El trabajo existente en `development` no se ha fusionado a `main`.

## Referencias técnicas

- https://developers.openai.com/api/reference/resources/responses/methods/create
- https://developers.cloudflare.com/workers/wrangler/configuration/
- https://developers.cloudflare.com/d1/get-started/
- https://developers.cloudflare.com/pages/get-started/direct-upload/
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
