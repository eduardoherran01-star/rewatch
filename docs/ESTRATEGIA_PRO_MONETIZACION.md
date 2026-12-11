# ReWatch — estrategia comercial y roadmap de producto (borrador operativo)

**Fecha:** 11 diciembre 2026  
**Rama de trabajo:** development (no autorizado fusionar a main).  
**Posicionamiento:** "Guarda cualquier idea en video; encuentra, entiende y aplica lo importante después".  
**Estado:** estrategia y precios propuestos, no funciones implementadas, demanda demostrada ni promesa de transcripción universal.

## 1. Cliente prioritario y promesa de valor

**Entrada (B2C):** estudiantes, profesionales, viajeros y personas que guardan decenas de reels/TikToks/shorts pero nunca los vuelven a encontrar. 
**Mayor disposición potencial a pagar:** creadores, community managers, equipos pequeños y personas que estudian a partir de videos. **Hipótesis** por validar entrevistando clientes, no hecho de mercado.

ReWatch hoy ofrece guardar enlaces, prioridad, categorías, notas, recordatorios internos, búsqueda y exportación local; la extensión de compartir iOS está compilada en simulador, pero no probada en iPhone real. La biblioteca NO tiene cuentas, backend, nube ni funciones IA actuales. No prometer capacidades Premium hasta implementar sus dependencias.

## 2. Catálogo de beneficios

| Beneficio | Resultado real para el usuario | Dependencias/riesgos | Prioridad |
|---|---|---|---|
| Resumen de video con IA | Entender en 30 s lo esencial de un video de varios minutos, con 3–5 conclusiones y advertencia si la fuente es incompleta | **Requiere texto/transcripción autorizada**; URL sola no basta. Modelo y servidor, consentimiento y costes | P0 piloto |
| Acciones extraídas | "Qué hacer", materiales, receta o pasos concretos a partir de una transcripción, enlazados al video original | Transcripción + modelo; no presentar inferencias como hechos | P0 piloto |
| Preguntas sobre contenido (Chat con video) | Preguntar "¿qué ingrediente usaron?" sin revisar todo | Fuente verificable, citas a fragmentos y límites de IA | P1 |
| Guardado inteligente | Sugerir título, etiquetas, carpeta y prioridad a partir de la descripción/texto autorizado | Fuente, IA, aprobación del usuario; no sobrescribir | P0 |
| Duplicados y colecciones | Evitar 10 copias del mismo reel y clasificar por tema/proyecto | Canonicalización cuidadosa de URL, búsqueda semántica | P0/P1 |
| Búsqueda semántica | "El tutorial de la pasta con limón" aunque no recuerdes el título | Índice privado, embeddings y sincronización | P1 |
| Recordatorios reales | Alertas de sistema para ver contenidos guardados | Push/notifications, permisos, backend en web, código nativo | P1 |
| Sincronización segura | Continuar entre iPhone, Android y navegador sin perder biblioteca | Login, cifrado, políticas de retención, migración de datos | P1, antes de cobrar suscripción |
| Colecciones compartidas | Listas colaborativas para viajes, recetas, marketing o aprendizaje | Roles, privacidad y control de acceso | P2 |
| Comparar videos con IA | Consolidar varios tutoriales de un tema y mostrar discrepancias | Fuentes permitidas, búsqueda, trazabilidad, coste | P2 |
| Modo estudio | Flashcards, preguntas y repaso inteligente sobre contenido autorizado | Fuente + LLM; límites de precisión | P2 |
| ReWatch Creator | Análisis de referencias guardadas, guiones e ideas para contenido | Audiencia profesional y consentimiento | P2/B2B |
| Exportar conocimiento | Exportar resúmenes/notas a Markdown/PDF/Notion | Integraciones y formatos | P1 |

**Principio:** la IA no debe afirmar que vio/escuchó un video si solo tiene su URL, título o descripción. Mostrar siempre **fuente de análisis** y estado: "transcripción", "texto proporcionado" o "solo descripción"; dar "No disponible" cuando no haya contenido suficiente. No descargar videos ni extraer audio mediante métodos prohibidos por las plataformas.

## 3. Flujo IA recomendado (primer MVP realizable)

1. Usuario guarda un enlace de YouTube/TikTok/Instagram.
2. ReWatch solicita **pegar transcripción** o texto/nota autorizado para analizar; después admitir subtítulos propios o accesibles mediante API oficial y permisos adecuados.
3. Backend recibe texto; comprueba autenticación, consentimiento, longitud, límites por plan y crédito disponible. No poner claves API en JavaScript ni app distribuida.
4. Modelo devuelve JSON validado: resumen en 3 puntos, idea principal, pasos accionables, palabras clave, dudas/advertencias y posibles timestamps **solo si están presentes en la fuente**.
5. Mostrar atribución y opción "Ver fuente"; permitir editar y reportar resumen inexacto.
6. Cache por usuario/fuente cuando sea legal y seguro. Borrar textos de transcripción según retención explícita; no entrenar modelos propios con contenido de usuarios sin autorización.

**Próxima fase técnica:** auth + API + pagos; luego endpoint `POST /v1/ai/summaries` que solo admita texto legítimamente suministrado, tenga rate limits y sea auditable. No existe aún.

**Reglas de producto:** URLs por sí solas no generan un "resumen del video". Si solo hay descripción, etiquetar como **resumen de descripción**, nunca como resumen del video.

## 4. Paquetes y precios para prueba de demanda (MXN, hipótesis)

| | Gratis | Pro (prueba) | Creator (prueba) |
|---|---|---|---|
| Precio/mes | $0 | $79 | $149 |
| Guardar enlaces, categorías, prioridades | Sí | Sí | Sí |
| Respaldo manual | Sí | Sí | Sí |
| IA a partir de texto autorizado | — | Hasta 20 resúmenes/mes | Hasta 80/mes |
| Acciones, etiquetas sugeridas | — | Sí, dentro de créditos | Sí, dentro de créditos |
| Sincronización entre dispositivos | — | Sí (cuando se implemente) | Sí (cuando se implemente) |
| Búsqueda semántica | — | Versión beta futura | Versión beta futura |
| Colecciones colaborativas | — | Futuro | Futuro |
| Uso profesional y exportaciones | Básico | Personal | Creator / productividad |

**Anual propuesto:** Pro $699 y Creator $1,299 MXN. Precios de ensayo de 2–4 semanas, no tarifas aprobadas. No crear una suscripción recurrente sin mecanismos claros de cancelación, reembolsos y entregables actuales.

**Costo variable IA:** establecer presupuesto por cada 1,000 resúmenes = tokens de entrada + salida + extracción/transcripción autorizada + almacenamiento + pagos. Cerrar el límite por usuario y tener alerta de gasto, protección antiabuso y "fair use". Los resúmenes sobre texto aportado por el usuario son la opción más barata y verificable para empezar.

## 5. Monetización en dos etapas

**Etapa A — demanda antes de construir todo (2 semanas de validación, no compromiso de entrega):**
- Landing pública con 2 mensajes: "Tu biblioteca de videos con IA" y "Encuentra lo que guardaste"; formulario voluntario de interés con información de privacidad.
- Entrevistar 10–15 usuarios; anotar número real de enlaces que guardan, frecuencia de revisión y su disposición a pagar.
- Si se ofrece una beta fundadora de pago, especificar exactamente lo que ya funciona y si el pago es único o recurrente. **No cobrar acceso premium futuro como si ya existiera.**
- Métrica: interés demostrable y usuarios que realmente regresan/usan la herramienta, no solo clics.

**Etapa B — membresía automatizada (tras validación):**
- Servicio backend con autenticación, verificación server-side de suscripción mediante webhooks de Stripe, límites de créditos y un registro de derechos `entitlements` privado.
- En app iOS, revisar compras integradas de Apple para beneficios digitales, sin esquivar reglas de distribución. PWA/web puede cobrar mediante flujo de web pertinente.
- Desplegar en dominio comercial bajo control del titular; mantener app pública como artefactos estáticos sin claves, y el repositorio principal privado.

## 6. Embudo y medición

- Adquisición: demostraciones breves antes/después (video de 10 min → ideas clave; biblioteca caótica → búsqueda).
- Activación: usuario guarda 3 enlaces distintos y recupera al menos 1 en los primeros 7 días.
- Valor: genera/lee un resumen fundamentado o vuelve a abrir un enlace guardado.
- Conversión: demuestra interés o compra con precio transparente.
- Retención: vuelve a encontrar contenido útil durante varias semanas.

Indicadores a medir **solo con consentimiento y una política apropiada**: activación, uso del resumen, coste unitario, tasa de errores/falta de transcripción, pago y cancelación. No se han instrumentado todavía.

## 6A. Competencia comprobada y diferenciación

Verificación pública en diciembre de 2026: ya existen soluciones que combinan guardar videos de redes sociales y resúmenes con IA. No presentar ese conjunto de funciones como una invención exclusiva de ReWatch.

| Competidor | Propuesta documentada | Aprendizaje para ReWatch |
|---|---|---|
| Recl | Guarda enlaces de varias apps, resúmenes, preguntas a biblioteca, recordatorios de repaso y etiquetado | No basta con "guardar + resumir"; enfatizar resultados específicos y español |
| RecapIt | Share sheet de Instagram/TikTok/YouTube; transcripción/resumen; extrae lugares, recetas, productos y rutinas | El diferenciador podría ser ficha de acción por tipo de video y calidad verificable |
| SavedThat | Biblioteca transversal de videos + búsqueda + resúmenes y transcripciones | Validar el precio y retención antes de competir solo por una lista de funcionalidades |
| ReelBook | Enlaces, títulos y etiquetas, resúmenes donde la fuente lo permita | Informar al usuario cuándo faltan transcripciones; no alucinar |

Propuesta de diferenciación a validar: **de video guardado a proyecto ejecutable**, con módulos específicos:
- **Recetas** → ingredientes, cantidades confirmadas, lista de compra y pasos; señalar lo que no dice la fuente.
- **Viajes** → lugares identificados, lista de puntos y checklist del viaje (no inventar horarios ni direcciones).
- **Compras** → modelo, ventajas, límites y preguntas para investigar, separando hechos de opiniones.
- **Aprendizaje** → fichas de repaso y preguntas con fuente.
- **Trabajo/creadores** → guión, tareas accionables, carpeta de ideas y fecha para retomar.

Esta especialización puede elevar disposición a pagar, pero debe probarse mediante entrevistas y análisis de uso real.

Referencias: https://www.recl.app/ ; https://apps.apple.com/mx/app/recapit-ai-video-summarizer/id6757269239 ; https://play.google.com/store/apps/details?id=app.savedthat ; https://play.google.com/store/apps/details?id=com.credantic.reelbook

## 7. Orden de construcción propuesto

1. Proteger repositorio/despliegue sin romper GitHub Pages; auditoría de secretos, historial y licencias.
2. Investigar disponibilidad de **ReWatch** en IMPI y, si se pretende mercado global, oficinas relevantes. No asumir que el nombre está libre.
3. Crear una landing para validar demanda y hoja de precios **sin botón de cobro hasta que haya producto entregable**.
4. Implementar entrada de transcripción autorizada + formato del resumen + pruebas de fuentes insuficientes.
5. Añadir identidad, backend, límites/costes IA y primeros resúmenes reales.
6. Habilitar pagos solo tras probar el valor, flujo de cancelación y términos.
7. Sincronización y TestFlight en iPhone real; después funciones Creator.

## 8. Fuentes de plataforma, restricciones de acceso

- Google YouTube Data API, `captions.download`: requiere permiso para editar subtítulos (no da acceso universal a subtítulos de videos de terceros). https://developers.google.com/youtube/data/reference/rest/v3/captions/download
- TikTok Display API: endpoints para perfil y videos; no API universal de transcripciones para cualquier enlace. https://developers.tiktok.com/docs/en/display-api-overview
- Stripe México: https://stripe.com/mx/payments/payment-links y https://stripe.com/mx/billing
- Apple, normas de la App Store: https://developer.apple.com/app-store/review/guidelines/

**Decisiones pendientes del titular:** mercado (México o internacional), marca tras búsqueda, dominio, privacidad y promesa exacta del plan fundador; ningún pago, cuenta o registro legal se activa por crear este documento.
