# ZeroStressFamily v0.1 · Prototipo familiar

ZeroStressFamily parte de la experiencia funcional de CELAM, pero elimina todos los datos, imágenes, textos y reglas particulares de esa familia.

## Qué incluye

- Calendario anual con cumpleaños y santos.
- Agenda familiar con teléfonos, correos y direcciones.
- Recordatorios personales guardados en el navegador.
- Árbol genealógico dinámico a partir de las relaciones configuradas.
- Administración de la identidad familiar.
- Alta, edición y eliminación de miembros.
- Cumpleaños, santos y datos de contacto.
- Avisos familiares con fecha/hora de activación.
- Exportación e importación de datos JSON.
- Módulo Retos opcional, con alta, finalización y eliminación de propuestas; desactivado por defecto.
- PWA instalable y caché de respaldo.

## Primera puesta en marcha

1. Descomprime el ZIP.
2. Abre `index.html` en el navegador.
3. Pulsa **Crear espacio familiar**.
4. Introduce el nombre de la familia y el nombre de la persona administradora.
5. Entra en **Administración** para configurar los miembros, fechas, parentescos y avisos.

Para la prueba piloto, crea el espacio **Familia Somacarrera**. Se deja vacío de miembros deliberadamente: añadiremos los datos familiares contigo y comprobaremos que el calendario y el árbol se generan correctamente.

## Importante: alcance de esta versión

Esta es una **versión piloto local**. Los datos se guardan en el almacenamiento del navegador (`localStorage`) del dispositivo donde se utiliza. No hay todavía cuentas reales, sincronización entre móviles ni aislamiento multi-familia en la nube.

Por tanto:
- No publiques esta versión como servicio multi-familia.
- No introduzcas todavía datos personales sensibles ni direcciones privadas reales.
- Para usarla en varios dispositivos o con distintos familiares, el siguiente paso es integrar Firebase con una arquitectura multi-tenant: `families/{familyId}`, membresías por UID, roles, reglas de Firestore y separación estricta de datos.

La configuración Firebase de CELAM y su UID administrador se han retirado de esta copia. El ZIP no modifica el repositorio ni el proyecto Firebase original de CELAM.

## Privacidad y respaldo

- No contiene el censo de CELAM ni su árbol genealógico.
- No contiene credenciales ni configuración Firebase de CELAM.
- Los datos de prueba quedan en el navegador.
- Usa **Exportar datos (.json)** desde Administración para guardar una copia.
- El botón **Vaciar familia** borra los datos locales de la familia actual.

## Estructura

- `index.html`: interfaz.
- `style.css`: estilos.
- `app.js`: calendario, agenda y recordatorios.
- `family-admin.js`: edición de familia, árbol, avisos y retos opcionales.
- `auth.js`: entrada local de la persona administradora para el prototipo.
- `data.js`: plantilla vacía.
- `service-worker.js`: soporte PWA.
