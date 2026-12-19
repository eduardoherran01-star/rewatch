# Política de privacidad de ReWatch — borrador para revisión

**Última revisión del borrador:** 11 de diciembre de 2026

**Estado:** propuesta preliminar. No debe publicarse como política definitiva ni utilizarse en App Store Connect hasta completar los datos de contacto y verificar el comportamiento de la versión distribuida.

## 1. Qué hace ReWatch

ReWatch permite guardar, organizar y consultar enlaces a videos publicados en servicios externos. Puedes asignarles nombres, categorías, prioridades, notas y recordatorios. ReWatch guarda enlaces; no descarga ni aloja los videos originales.

## 2. Datos que introduces en la aplicación

Los enlaces de videos, títulos, categorías, prioridades, notas, fechas de recordatorio y estados de visualización se almacenan en el dispositivo mediante almacenamiento local de la aplicación. La aplicación no incluye actualmente un sistema de cuentas ni sincronización de bibliotecas con servidores de ReWatch.

En iOS, cuando utilizas la extensión Compartir, el enlace que eliges enviar a ReWatch se almacena temporalmente mediante un **App Group** compartido entre la extensión y la aplicación hasta que lo procesas. No se guarda un video automáticamente sin tu confirmación.

## 3. Uso de servicios de terceros

La versión web de ReWatch se distribuye mediante **GitHub Pages** y solicita la fuente **DM Sans de Google Fonts**. Al cargar esos recursos, el navegador puede transmitir información técnica de conexión a esos proveedores conforme a sus políticas.

Cuando abres un enlace guardado, visitas la plataforma externa correspondiente (por ejemplo, Instagram, TikTok o YouTube). El uso de ese sitio queda sujeto a su política de privacidad, no a la de ReWatch. ReWatch no controla las prácticas de esos terceros.

En la implementación revisada no se identificó un SDK de analítica publicitaria, ni código que envíe automáticamente la biblioteca a un servidor propio de ReWatch. Esta descripción corresponde al código revisado y debe volver a verificarse antes de cualquier publicación de una nueva versión.

## 4. Retención y eliminación

La biblioteca permanece en el almacenamiento local hasta que eliminas sus elementos o los datos de la aplicación. Puedes borrar enlaces individuales y exportar un respaldo en formato JSON. Los respaldos que exportes quedan bajo tu control; conserva los archivos en un lugar seguro, ya que pueden contener enlaces, títulos, notas y recordatorios privados.

Eliminar ReWatch o borrar sus datos puede hacer que se pierda la biblioteca local si no has creado un respaldo. Los datos que ya hayas compartido directamente con plataformas externas no se eliminan al borrar ReWatch.

## 5. Seguridad y límites

ReWatch utiliza almacenamiento local del dispositivo y no incorpora actualmente una función de inicio de sesión. La seguridad de los datos locales también depende de las protecciones de tu dispositivo, sistema operativo y respaldos externos. No se garantiza que los datos sobrevivan a una desinstalación o daño del dispositivo.

## 6. Menores

ReWatch está pensado para organizar enlaces a contenidos de terceros. Antes de asignar una clasificación de edad, se deben verificar las obligaciones aplicables y la clasificación real de la app, así como las políticas de las plataformas externas.

## 7. Cambios en la política

Si se incorporan cuentas, sincronización, notificaciones remotas, analítica u otras funciones que cambien el tratamiento de datos, esta política deberá revisarse antes de ponerlas a disposición de los usuarios.

## 8. Responsable y contacto

**Responsable del servicio:** [PENDIENTE: denominación legal o nombre comercial autorizado por el titular]

**Correo de privacidad y soporte:** [PENDIENTE: dirección real de contacto]

**URL pública de esta política:** [PENDIENTE: confirmar URL estable para App Store Connect]

---

### Lista interna de verificación antes de publicar

- Confirmar quién es el responsable y cómo puede contactarse.
- Comprobar el comportamiento de la versión firmada, incluidos proveedores externos, fuentes, SDKs y posibles registros técnicos.
- Revisar requisitos legales aplicables a los países en que se ofrezca la app.
- Completar las declaraciones de privacidad y de edad en App Store Connect conforme a los datos realmente tratados.
- Obtener aprobación del texto y publicarlo en una URL estable, accesible sin iniciar sesión.
