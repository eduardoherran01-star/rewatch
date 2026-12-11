# ReWatch — protección del software, marca y secretos (plan de ejecución)

**Verificación 11/12/2026:** `eduardoherran01-star/rewatch` está actualmente **público** según los metadatos de GitHub. `main` es la rama predeterminada y `development` la rama de cambios. El sitio PWA se despliega con GitHub Pages desde `development`.

## Objetivo

Hacer privada la **fuente de desarrollo** y los activos no distribuidos, mantener una versión de la aplicación pública que los usuarios puedan visitar y conservar historia/auditoría. No se puede ocultar el código JavaScript que se envía al navegador; funciones de cobro, claves, IA y control de acceso deben vivir en un backend privado.

## Orden sin interrumpir el sitio

1. Comprobar en el plan actual de GitHub si Pages continuará operativo al hacer privado este repositorio. Según GitHub, Pages en repositorios privados requiere planes que lo soporten; cambiar visibilidad puede cambiar la URL o detener la publicación. **No cambiar a privado antes de probar hosting alternativo.**
2. Elegir un alojamiento estático separado (por ejemplo, Cloudflare Pages o un repositorio **público de solo distribución**, con artefactos estáticos construidos), idealmente con dominio propio. Publicar únicamente los recursos de `www/` construidos, nunca el árbol de fuente de desarrollo, pruebas internas, documentación de seguridad, archivos de firma o claves.
3. Preparar una nueva URL, desplegar, validar en iPhone: cargar, añadir un video, editar, cerrar/abrir, funcionamiento offline y política de privacidad. Dejar clara la migración: `localStorage` y datos web son por origen; mover a otro dominio no traslada automáticamente las bibliotecas. Añadir exportación/importación verificadas **antes** de cambiar la URL.
4. Comprobar que no hay secretos en el código **ni en la historia de Git**. Rotar cualquiera expuesto; borrar una clave en una rama no borra copias o forks anteriores.
5. Cambiar la visibilidad del repositorio fuente solo cuando el despliegue público y migración estén listos. Requiere acción del titular en **GitHub → Settings → General → Danger Zone → Change repository visibility** (si el plan lo permite).
6. Configurar colaboradores con privilegios mínimos, revisión de PR, protección de `main`, MFA en cuentas y respaldos privados del repositorio.
7. Revisar condiciones de todas las dependencias y materiales gráficos y documentar cesión de derechos de desarrolladores/contratistas; la asistencia con IA no sustituye el análisis jurídico de originalidad/titularidad.

## Qué se puede registrar en México

- **Programa de cómputo**: preservar una versión fuente identificable, fecha, autoría, historial Git y documentación para evaluación y registro ante INDAUTOR. El derecho de autor protege la expresión concreta del programa, no la idea genérica de guardar videos.
- **Marca ReWatch y diseño**: búsquedas de similitud literal y fonética, clases relacionadas con software/servicio en línea (sujetas al análisis de un especialista) y registro ante IMPI si hay disponibilidad. La búsqueda no equivale a una opinión favorable ni garantiza concesión.
- **Dominio y nombres de usuario**: apartar denominaciones disponibles una vez se descarte un conflicto de marca.
- **Diseño e icono**: acreditar proceso creativo y derechos de terceros, valorar protección correspondiente. No dar por hecho que los resultados creados con IA sean protegibles en todas las jurisdicciones.

## Riesgos presentes y mitigación

| Riesgo | Impacto | Control |
|---|---|---|
| GitHub público | Otros pueden estudiar/copiar archivos accesibles | Mover fuente a privado después de migrar Pages |
| JavaScript entregado al navegador | Lógica comercial visible | IA, facturación y permisos verificados en servidor |
| URL de Pages cambia | Usuarios pierden acceso y datos quedan en origen anterior | URL estable, aviso y export/import de biblioteca |
| Marca similar preexistente | Oposición o cambio de marca tardío | Búsqueda IMPI y asesoría antes de pagar publicidad |
| Secretos en GitHub Actions | Uso indebido de API/certificados | Secrets y environment approvals, nunca en repositorio |
| IA/transcripciones de terceros | Riesgo contractual/copyright | Fuentes autorizadas, consentimiento, sin extracción no permitida |
| Titularidad de código de terceros | Disputas de propiedad | Inventario de autores, cesiones y licencias |

## Primeras tareas verificables

- [x] Visibilidad **pública** comprobada (11/12/2026).
- [x] Plan de monetización y limitaciones de transcripción documentados.
- [ ] Preparar alojamiento público de solo artefactos y un dominio aprobado.
- [x] Importación y exportación agregadas al código; pruebas automáticas de combinación sin pérdida aprobadas (GitHub run 48731715842).\n- [ ] Verificar manualmente en iPhone la importación y exportación tras cambiar de dominio; la migración de origen aún no se realizó.
- [ ] Auditoría de secreto/historia y de licencias de dependencias.
- [ ] Completar búsqueda IMPI exacta + fonética y seleccionar clases adecuadas.
- [ ] Registro de fuente ante INDAUTOR, si es viable y con titular confirmado.
- [ ] Cambiar repositorio a privado **sin romper el sitio**, previa validación de la migración.

## Referencias

- GitHub Pages y repositorios privados: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
- Efectos de cambiar visibilidad: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility
- Consulta de marca: https://marcanet2.impi.gob.mx/simple
- INDAUTOR: https://www.indautor.gob.mx/

**No se ha cambiado la visibilidad del repositorio, fusionado `main`, registrado marca ni contratado servicios.**
