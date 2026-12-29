# ZeroStressFamily · Plantilla familiar

ZeroStressFamily es una aplicación configurable para organizar la información y las fechas importantes de una familia. Esta plantilla se distribuye vacía: cada familia crea su propio espacio y añade sus miembros y contenidos.

## Funcionalidades

- Calendario familiar con cumpleaños y santos.
- Agenda con teléfonos, correos y direcciones.
- Recordatorios personales.
- Árbol genealógico dinámico con relaciones de progenitores y parejas/matrimonios.
- Administración de la identidad familiar.
- Alta, edición y eliminación de miembros.
- Importación masiva de miembros desde Excel (.xlsx, .xls) o CSV, con plantilla descargable.
- Avisos familiares con fecha y hora de activación.
- Exportación e importación de datos JSON.
- Módulo Retos opcional, desactivado por defecto.
- PWA instalable y caché de respaldo.

## Primeros pasos

1. Abre la aplicación publicada o ejecuta `index.html` desde un servidor local.
2. Selecciona **Configurar mi familia**.
3. Introduce el nombre de la familia y el nombre de la persona administradora.
4. Entra en **Administración** para añadir miembros, fechas, parentescos y avisos.

La plantilla no incluye miembros, cumpleaños, santos, contactos, avisos ni árboles familiares precargados.

## Alcance técnico y privacidad

Esta versión es un prototipo local. Los datos se guardan en el almacenamiento del navegador (`localStorage`) del dispositivo donde se utiliza. Todavía no incorpora cuentas compartidas, sincronización entre dispositivos ni aislamiento multi-familia en la nube.

No debe considerarse todavía una versión lista para prestar un servicio multi-familia ni para almacenar información personal real de terceros. Antes de ese uso será necesario integrar una arquitectura multi-tenant con autenticación, membresías por familia, roles y reglas de seguridad verificadas.

## Copias de seguridad

- Usa **Exportar datos (.json)** desde Administración para guardar una copia.
- Usa **Importar datos** para recuperar una copia JSON.
- Usa **Importar familiares desde Excel** para añadir miembros en bloque con una hoja de cálculo. La importación no elimina los miembros existentes.
- **Vaciar familia** elimina los datos locales de la familia activa en ese navegador.

## Estructura

- `index.html`: interfaz.
- `style.css`: estilos.
- `app.js`: calendario, agenda y recordatorios.
- `family-admin.js`: edición de familia, árbol, avisos y retos opcionales.
- `auth.js`: entrada local para el prototipo.
- `data.js`: plantilla vacía.
- `service-worker.js`: soporte PWA.
- `assets/`: recursos gráficos de la aplicación.
