# ReWatch — estado de implementación de monetización e IP

Última actualización: 2026-12-11. Fuente: rama `development`.

## Completado y verificado

- [x] Detectar que GitHub `eduardoherran01-star/rewatch` está público; la rama principal sigue siendo `main`.
- [x] Redactar plan de protección legal, riesgos de marca y despliegue de solo recursos públicos.
- [x] Agregar aviso de derechos reservados sin afirmar titularidad documental que no ha sido acreditada.
- [x] Incorporar importación y exportación de respaldo; las pruebas del 11 de diciembre pasan.
- [x] Preparar pipeline manual `.github/workflows/cloudflare-static.yml`, limitado a distribuir `www/` con variables/secrets (no lo hemos ejecutado).
- [x] Implementar primer endpoint de resúmenes con IA en `api/worker.mjs`, con consentimiento, invitación, cuota D1, URL permitida, respuesta JSON y sin clave de API en el frontend.
- [x] Crear interfaz de piloto `pilot/ai.html`, solo incluida cuando se configure `REWATCH_AI_ENDPOINT`.
- [x] Crear `api/schema.sql`, `api/wrangler.toml`, `scripts/issue-pilot-token.cjs` y guías de activación.
- [x] Pruebas automáticas del Worker con modelo simulado, incluida autorización, cupo y reembolso por error: aprobadas en GitHub Actions.
- [x] Excluir secretos y certificados mediante `.gitignore`.

## Pendiente y fuera de alcance sin cuentas externas

- [ ] Crear proyecto y cuenta Cloudflare Pages/D1 y desplegar web en nueva URL; aún sin credenciales disponibles en esta conversación.
- [ ] Configurar OpenAI API propia, facturación de API, presupuestos y secret `OPENAI_API_KEY` en Worker.
- [ ] Generar invitación y obtener **primer resumen real** en entorno controlado.
- [ ] Validar migración de respaldo en iPhone real en ambas URL.
- [ ] Cambiar repositorio de GitHub a privado solo después de comprobar el alojamiento y con permisos explícitos; el conector GitHub de esta conversación no proporciona cambio de visibilidad.
- [ ] Investigar marca `ReWatch` con una búsqueda registral completa en IMPI y contratar revisión legal si corresponde; no hay registro presentado.
- [ ] Autenticación de usuarios, plan Pro/Creator, cobros webhooks y acceso premium verificado por servidor.
- [ ] Firma y beta TestFlight en iPhone físico.

## Precauciones

El JavaScript enviado a navegadores será visible independientemente de que GitHub pase a privado. El procesamiento de IA, permisos y pagos deben ejecutarse en backend protegido.

El prototipo **no cobra, no genera resúmenes reales sin API y no constituye propiedad intelectual registrada**.

Documentos: `docs/ACTIVACION_PRO_Y_MIGRACION.md`, `docs/ESTRATEGIA_PRO_MONETIZACION.md`, `docs/PROTECCION_IP_Y_REPOSITORIO.md`.
