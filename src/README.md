# Código fuente

Esta carpeta contiene **fragmentos representativos** del sistema, no el proyecto completo: el código completo es privado.

## Archivos

| Archivo | Qué muestra |
|---|---|
| [01_sincronizacion_cotizaciones.gs](01_sincronizacion_cotizaciones.gs) | Script de Google Apps Script que pasa las cotizaciones de AppSheet a la base de datos: busca o crea el cliente y el vehículo (sin duplicar), numera la cotización (COT-000001), guarda su detalle, genera el PDF y lo envía por correo. Si una fila falla, deja una nota con el motivo y sigue con las demás. |
| [02_ingreso_vehiculos.gs](02_ingreso_vehiculos.gs) | Proceso del informe de ingreso de un vehículo: valida cliente y vehículo, asigna número de ingreso, genera el PDF, lo sincroniza con la base de datos y lo envía por correo. Usa un candado (LockService) para no correr dos veces a la vez, y cada paso se puede repetir sin duplicar nada. |
| [03_inventario_reservas.sql](03_inventario_reservas.sql) | Funciones de la base de datos (PostgreSQL) del inventario: reserva repuestos para cada orden de trabajo, completa las reservas pendientes por orden de llegada cuando entra stock, calcula el costo promedio ponderado al recibir compras, registra lo que se usó y libera lo que sobró. Cada cambio de stock queda en un historial, revisa permisos por rol y bloquea el repuesto mientras se usa para que el stock nunca quede mal. |

> Las claves y la URL de la base de datos se leen de las *Propiedades del script*, no están en el código. Los IDs de Drive y el correo están reemplazados por marcadores.

## Qué se puede publicar aquí
- **Lógica de un módulo:** por ejemplo, el cálculo del resumen mensual de Finanzas o del stock.
- **Una o dos pruebas automáticas** que muestren cómo se valida esa lógica.
- **Un script de sincronización de Apps Script**, con las claves y URLs reemplazadas.

## Antes de subir un archivo, revisar que NO tenga
- Claves (`key`, `token`, `secret`, `service_role`).
- La dirección del proyecto de base de datos (`https://xxxx.supabase.co`).
- IDs de hojas de Google o carpetas de Drive.
- Nombres, documentos, placas o teléfonos reales.

Reemplazarlos por marcadores, por ejemplo `REEMPLAZAR_CON_URL_DEL_PROYECTO` o `REEMPLAZAR_CON_ID_DE_HOJA`.
