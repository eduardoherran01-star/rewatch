# ReWatch AI — resúmenes mediante enlaces de videos

## Experiencia requerida
Pegar o compartir un enlace público de Facebook, Instagram, TikTok o YouTube desde ReWatch. El usuario no tiene que escribir notas, descargar archivos ni subir medios.

## Integración piloto
El Worker de Cloudflare valida origen e invitación, aplica cuotas de uso y consulta el endpoint `GET https://api.supadata.ai/v1/transcript` con `text=true&mode=auto`. El texto recibido, nunca la clave, se envía a OpenAI Responses para generar el resumen. La respuesta se guarda en la biblioteca local cuando la prueba se abrió desde el video.

Configurar en Cloudflare **Workers & Pages → rewatch-ai-private → Settings → Variables and Secrets**:
- `SUPADATA_API_KEY` (tipo **Secret**; nunca incluir en GitHub, HTML o capturas).
- Mantener `OPENAI_API_KEY`, `DB`, `ALLOWED_ORIGIN` y `OPENAI_MODEL`.

Implementación actual: el Worker admite resultados inmediatos y sondea durante unos segundos los trabajos de transcripción asíncronos. Un video largo podría requerir una continuación asíncrona aún no implementada. Las cuotas de invitación siguen limitando las llamadas al modelo. El proveedor externo puede cobrar por la obtención o generación de transcripciones, incluso cuando la síntesis no finalice.

## Limitaciones relevantes
- Los videos privados, de grupos cerrados, que requieren login o están restringidos no se pueden procesar sin permisos específicos.
- Enlaces Facebook `/share/v/` están permitidos como entrada, pero el proveedor puede requerir el enlace canónico `/reel/` o `/watch/`; no se ha comprobado la transcripción del ejemplo del usuario.
- No hay interpretación visual de los fotogramas. La etiqueta indica que el resultado se basa en el audio transcrito.
- Si no se obtiene transcripción fiable, mostrar error en lugar de inventar notas.
- Debe cumplirse la autorización aplicable para procesar contenido externo.

Documentación: https://docs.supadata.ai/get-transcript y https://supadata.ai/pricing
