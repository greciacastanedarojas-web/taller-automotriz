# Código fuente

Esta carpeta contiene **fragmentos representativos** del sistema, no el proyecto completo: el código completo es privado.

## Archivos

| Archivo | Qué muestra |
|---|---|
| [01_sincronizacion_cotizaciones.gs](01_sincronizacion_cotizaciones.gs) | Script de Google Apps Script que pasa las cotizaciones de AppSheet a la base de datos: busca o crea el cliente y el vehículo (sin duplicar), numera la cotización (COT-000001), guarda su detalle, genera el PDF y lo envía al correo del taller. Si una fila falla, deja una nota con el motivo y sigue con las demás. |
| [02_ingreso_vehiculos.gs](02_ingreso_vehiculos.gs) | Proceso del informe de ingreso de un vehículo: valida cliente y vehículo, asigna número de ingreso, genera el PDF, lo sincroniza con la base de datos y lo envía al correo del taller. Usa un candado (LockService) para no correr dos veces a la vez, y cada paso se puede repetir sin duplicar nada. |
| [03_inventario_reservas.sql](03_inventario_reservas.sql) | Funciones de la base de datos (PostgreSQL) del inventario: reserva repuestos para cada orden de trabajo, completa las reservas pendientes por orden de llegada cuando entra stock, calcula el costo promedio ponderado al recibir compras, registra lo que se usó y libera lo que sobró. Cada cambio de stock queda en un historial, revisa permisos por rol y bloquea el repuesto mientras se usa para que el stock nunca quede mal. |

## Cómo se protegió el código publicado
- Las claves y la dirección de la base de datos no están en el código: se leen de una configuración privada.
- Los datos privados del taller se reemplazaron por marcadores.
- No contiene información real de clientes.
