# Proceso de trabajo: de la entrevista al sistema

> Este proyecto no empezó con código: empezó con una conversación con el dueño del taller.

## 1. Cómo se desarrolló

![Proceso de trabajo](../diagramas/01_proceso_de_trabajo.png)

La flecha punteada indica que el diseño **se fue ajustando** con el uso real: cada mejora volvía a los bocetos.

## 2. Entrevista con el dueño
Antes de diseñar nada, me reuní con el dueño para entender cómo trabajaba el taller y qué le preocupaba.

**Problemas detectados:**
- Los ingresos de vehículos, las cotizaciones y las órdenes estaban en registros dispersos, así que no se sabía en qué estado estaba cada auto.
- El stock de repuestos no cuadraba con lo que se usaba en cada trabajo.
- Las ventas, compras y gastos estaban en una hoja, sin una vista clara de la utilidad del mes.
- No se hacía seguimiento a los clientes después del servicio.

## 3. Bocetos: cómo ordené la información
Con lo que salió de la entrevista, dibujé a mano el sistema antes de construirlo.

### 3.1 Los módulos del negocio
Dividí el taller en cinco áreas: Clientes y vehículos, Operación, Finanzas, Inventario y CRM.

![Módulos del sistema](../bocetos/01_modulos.png)

### 3.2 El recorrido de un vehículo
El flujo de Operación: recepción → revisión y diagnóstico → cotización → orden de trabajo → servicio o venta → entrega. Los repuestos usados actualizan el inventario.

![Flujo de operación](../bocetos/02_flujo_operacion.png)

### 3.3 Los datos de la operación
Qué información guarda cada etapa y cómo se conectan: cliente → vehículo → ingreso, y la cotización con su detalle.

![Tablas de operación](../bocetos/03_tablas_operacion.png)

### 3.4 Los datos de finanzas
Las tablas de ventas, compras y repuestos vendidos, con los campos tributarios (base imponible, IGV y crédito fiscal) y las comisiones.

![Tablas de finanzas](../bocetos/04_tablas_finanzas.png)

### 3.5 Los datos del CRM
Seguimientos, actividades, campañas, clientes por campaña y oportunidades, con identificadores únicos (uuid).

![Tablas del CRM](../bocetos/05_tablas_crm.png)

## 4. Del apunte al análisis: tableros ordenados
Después de los bocetos, pasé los apuntes a limpio en tableros digitales. Así ordené los requerimientos antes de construir.

### 4.1 Módulos y necesidades identificadas
![Tablero de módulos](../tableros/tablero_1_modulos.png)

### 4.2 Flujo operativo y relación entre módulos
![Tablero de flujo y relaciones](../tableros/tablero_2_flujo_y_relaciones.png)

### 4.3 Estructura de datos inicial
Las tablas tal como las diseñé al inicio, con sus atributos.

![Datos de la operación](../tableros/datos_1_operacion.png)

![Datos de finanzas](../tableros/datos_2_finanzas.png)

![Datos del CRM](../tableros/datos_3_crm.png)

## 5. Del boceto al sistema: qué cambió en el camino
El diseño inicial se mantuvo como base, pero el uso real mostró qué faltaba. Esta es la comparación entre mis apuntes y la base de datos final ([ver modelo de datos](modelo_de_datos.md)).

| En el boceto | En el sistema final | Por qué cambió |
|---|---|---|
| Una tabla de **ingresos** con todo junto | `recepciones_vehiculo`, separada de `evidencias_recepcion` (fotos), `checklist_recepcion` y `diagnosticos_vehiculo` | Una recepción tiene varias fotos, varios ítems revisados y varios diagnósticos. Separarlos permite registrar cada uno |
| **Orden de trabajo** con campos generales e `id_orden_trabajo` | `ordenes_trabajo` con `id_ot_uuid` y `numero_ot`, más `hallazgos_ot`, `trabajos_adicionales_ot`, `servicios_realizados` y `ot_observaciones` | Durante un trabajo aparecen hallazgos y trabajos adicionales que el cliente debe aprobar. Cada uno necesita su propio estado |
| **Repuestos → Movimientos** | Catálogo `repuestos`, más `movimientos_inventario`, `inventario_reservas` y `compras_inventario` | El stock debe cuadrar: cada entrada, reserva, consumo o liberación queda registrada con su motivo y su usuario |
| IDs numéricos en todas las tablas | Las tablas nuevas usan **UUID**. A las antiguas se les agregó una columna UUID única | Evita choques de IDs entre la captura en AppSheet y el SaaS, y permite conectar tablas nuevas y antiguas |
| Estados escritos libremente | Estados controlados con `CHECK`, por ejemplo de la OT: PENDIENTE, EN PROCESO, EN PAUSA, FINALIZADO, ENTREGADO, ANULADO | Así no entran valores mal escritos ni inválidos |
| Finanzas solo en la hoja de Google | La hoja sigue siendo la fuente, y se sincroniza a `ventas_finanzas`, `compras_finanzas` y `gastos_finanzas` con el ID de la hoja como valor único | El dueño sigue trabajando igual, y los datos llegan a la base sin duplicarse |
| Sin control de acceso | 8 tablas de **roles y permisos** por módulo y acción, con auditoría | El trabajador no debe ver las finanzas, y cada cambio de permisos queda registrado |

## 6. Lo que aprendí del proceso
- **Entrevistar primero ahorró trabajo:** los bocetos sacaron a la luz dudas que habrían costado caro en el código.
- **El primer diseño no es el final:** el uso real mostró lo que faltaba, como las reservas de repuestos y el detalle de la OT.
- **Dibujar los datos antes de crear las tablas** hizo que las relaciones quedaran claras desde el inicio.
