# Modelo de datos

> Estructura real de la base de datos (PostgreSQL en Supabase), organizada por módulo.
> Se publica solo la **estructura**: no incluye datos, claves ni direcciones del proyecto.

**Cómo leer este documento**
- **PK** (llave primaria): identifica cada registro; no se repite.
- **FK** (llave foránea): apunta a la PK de otra tabla; así se conectan las tablas.
- `──<` en los diagramas significa **uno a muchos**: por ejemplo, un cliente tiene muchos vehículos.

---

## 1. Clientes, vehículos y recepción

![Clientes, vehículos y recepción](../diagramas/05_bd_recepcion.png)

### clientes
- **PK:** `id_cliente` (número automático)
- **También:** `id_cliente_uuid` (UUID automático, único)
- **Campos:** nombre, tipo_documento, numero_documento, telefono, fecha_registro
- **Reglas:** `numero_documento` único · nombre y documento obligatorios

### vehiculos
- **PK:** `id_vehiculo` (número automático) · **También:** `id_vehiculo_uuid`
- **FK:** `id_cliente` → clientes
- **Campos:** placa, marca, modelo, anio, color, kilometraje, fecha_registro
- **Reglas:** `placa` única · `kilometraje ≥ 0`

### recepciones_vehiculo
- **PK:** `id_recepcion_uuid`
- **FK:** `id_cliente` → clientes · `id_vehiculo` → vehiculos
- **Campos:** numero_recepcion, fecha_recepcion, kilometraje, tecnico_recibe, motivo_ingreso, tablero, parabrisas, obs_parabrisas, carroceria, obs_carroceria, lunas_espejos, obs_lunas, obs_testigos, observaciones, estado
- **Reglas:** `numero_recepcion` único · `estado` ∈ RECIBIDO, DIAGNOSTICO, EN_REPARACION, ESPERA_APROBACION, FINALIZADO, ENTREGADO

### evidencias_recepcion
- **PK:** `id_evidencia_uuid` · **FK:** `id_recepcion_uuid` → recepciones_vehiculo
- **Campos:** tipo_foto, url_foto, descripcion, nombre_archivo, mime_type, fecha_carga, origen

### checklist_recepcion
- **PK:** `id_checklist_uuid` · **FK:** `id_recepcion_uuid` → recepciones_vehiculo
- **Campos:** item, estado, observacion

### diagnosticos_vehiculo
- **PK:** `id_diagnostico_uuid` · **FK:** `id_recepcion_uuid` → recepciones_vehiculo
- **Campos:** tecnico, sistema_revision, hallazgo, recomendacion, prioridad, fecha_diagnostico

---

## 2. Cotización y orden de trabajo

![Cotización y orden de trabajo](../diagramas/06_bd_cotizacion_ot.png)

### cotizaciones
- **PK:** `id_cotizacion` (número automático) · **También:** `id_cotizacion_uuid`
- **FK:** `id_cliente` → clientes · `id_vehiculo` → vehiculos
- **Campos:** numero_cotizacion, fecha, incluye_igv, subtotal, igv, total, observaciones, estado
- **Reglas:** `numero_cotizacion` único · `subtotal` y `total ≥ 0` · `estado` ∈ PENDIENTE, APROBADA, RECHAZADA, SIN RESPUESTA, VENCIDA

### detalle_cotizacion
- **PK:** `id_detalle` · **FK:** `id_cotizacion` → cotizaciones
- **Campos:** tipo_item, descripcion, cantidad, precio_unitario, importe
- **Reglas:** `tipo_item` ∈ SERVICIO, PRODUCTO · `cantidad > 0` · precios e importes `≥ 0`

### ordenes_trabajo
- **PK:** `id_ot_uuid`
- **FK:** `id_recepcion_uuid` → recepciones_vehiculo · `id_cotizacion_uuid` → cotizaciones
- **Campos:** numero_ot, fecha_inicio, fecha_fin, tecnico_asignado, estado, prioridad, observaciones, fecha_entrega, entregado_por
- **Reglas:** `numero_ot` único · `estado` ∈ PENDIENTE, EN PROCESO, EN PAUSA, FINALIZADO, ENTREGADO, ANULADO · `prioridad` ∈ NORMAL, URGENTE

### hallazgos_ot
- **PK:** `id_hallazgo_uuid` · **FK:** `id_ot_uuid` → ordenes_trabajo
- **Campos:** descripcion, fecha_hallazgo, detectado_por, observacion, requiere_trabajo, requiere_repuesto, estado
- **Reglas:** `estado` ∈ DETECTADO, ADICIONAL_PROPUESTO, DESCARTADO · descripción no vacía

### trabajos_adicionales_ot
- **PK:** `id_adicional_uuid`
- **FK:** `id_ot_uuid` → ordenes_trabajo · `id_hallazgo_uuid` → hallazgos_ot
- **Campos:** descripcion, justificacion, cantidad, precio_unitario, importe (calculado), estado, propuesto_por, decidido_por, fecha_decision, motivo_decision
- **Reglas:** `estado` ∈ PROPUESTO, PENDIENTE_APROBACION, APROBADO, RECHAZADO

### servicios_realizados
- **PK:** `id_servicio_uuid`
- **FK:** `id_ot_uuid` → ordenes_trabajo · `id_detalle` → detalle_cotizacion · `id_adicional_uuid` → trabajos_adicionales_ot
- **Campos:** descripcion, tecnico, horas_trabajo, fecha_servicio, estado, observaciones
- **Reglas:** `estado` ∈ PENDIENTE, REALIZADO, CANCELADO · `horas_trabajo ≥ 0`

### ot_observaciones
- **PK:** `id_observacion_uuid` · **FK:** `id_ot_uuid` → ordenes_trabajo
- **Campos:** tipo, texto, fecha, autor
- **Reglas:** `tipo` ∈ OBSERVACION, AVANCE, PROBLEMA, RECOMENDACION

---

## 3. Inventario

![Inventario](../diagramas/07_bd_inventario.png)

### repuestos (catálogo)
- **PK:** `id_repuesto_uuid`
- **Campos:** codigo, nombre, marca, categoria, unidad_medida, stock_actual, stock_minimo, stock_reservado, stock_disponible (calculado), precio_compra, precio_venta, costo_ultimo, costo_promedio, foto_ruta (foto del producto, opcional)
- **Reglas:** `codigo` único · stocks `≥ 0` · `stock_disponible = stock_actual − stock_reservado`

### movimientos_inventario
- **PK:** `id_movimiento_uuid`
- **FK:** `id_repuesto_uuid` → repuestos · `id_ot_uuid` → ordenes_trabajo · `id_compra` → compras_inventario · `id_reserva` → inventario_reservas
- **Campos:** tipo_movimiento, cantidad, motivo, costo_unitario, fecha_movimiento, usuario
- **Reglas:** `cantidad > 0` · `tipo_movimiento` ∈ STOCK_INICIAL, COMPRA, ENTRADA, SALIDA, RESERVA, LIBERACION, CONSUMO, DEVOLUCION, AJUSTE, AJUSTE_POSITIVO, AJUSTE_NEGATIVO

### inventario_reservas
- **PK:** `id_reserva`
- **FK:** `id_ot_uuid` → ordenes_trabajo · `id_repuesto_uuid` → repuestos · `id_repuesto_utilizado_uuid` → repuestos_utilizados_ot
- **Campos:** cantidad_requerida, cantidad_reservada, cantidad_consumida, estado, costo_unitario_consumo, fechas de creación y cierre
- **Reglas:** `estado` ∈ ACTIVA, CONSUMIDA, LIBERADA · cantidades `≥ 0`

### compras_inventario y compras_inventario_detalle
- **PK:** `id_compra` / `id_detalle_compra`
- **FK:** `id_ot_uuid` → ordenes_trabajo (opcional) · el detalle: `id_compra` → compras_inventario, `id_repuesto_uuid` → repuestos
- **Campos:** numero_compra (automático, formato CI-000001), fecha, proveedor, ruc, tipo_comprobante, serie, numero, estado, total · detalle: cantidad, costo_unitario, costo_total (calculado)
- **Reglas:** RUC de 11 dígitos · `estado` ∈ REGISTRADA, RECIBIDA, ANULADA · `tipo_comprobante` ∈ FACTURA, BOLETA, GUIA, NOTA_VENTA, OTRO

### repuestos_utilizados_ot
- **PK:** `id_repuesto_utilizado_uuid`
- **FK:** `id_ot_uuid` → ordenes_trabajo · `id_repuesto_uuid` → repuestos
- **Campos:** descripcion, cantidad, costo_compra, precio_venta, trabajador, comision_trabajador, ganancia_neta, tipo_uso, placa, fecha
- **Reglas:** `tipo_uso` ∈ STOCK, COMPRA_CLIENTE · `cantidad > 0` · `id_repuesto_sheet` único (sincronización sin duplicados)

---

## 4. CRM

![CRM](../diagramas/08_bd_crm.png)

### seguimientos_cliente
- **PK:** `id_seguimiento_uuid` · **FK:** `id_cliente` → clientes · `id_vehiculo` → vehiculos
- **Campos:** tipo_seguimiento, estado, fecha_programada, responsable, resultado, observaciones, fecha_creacion
- **Reglas:** `tipo_seguimiento` ∈ MANTENIMIENTO, COTIZACION, RECUPERACION_CLIENTE, PROMOCION, GARANTIA · `estado` con 8 etapas, de PENDIENTE a CLIENTE_RECURRENTE o PERDIDO

### actividades_crm
- **PK:** `id_actividad_uuid` · **FK:** `id_seguimiento_uuid` → seguimientos_cliente
- **Campos:** tipo_actividad, canal, titulo, descripcion, fecha_programada, responsable, estado, oferta, codigo_cupon, fecha_envio, resultado
- **Reglas:** `canal` ∈ WHATSAPP, TELEFONO, EMAIL, PRESENCIAL

### campanas_crm
- **PK:** `id_campana_uuid`
- **Campos:** nombre_campana, objetivo, tipo_campana, descuento, codigo_cupon, fecha_inicio, fecha_fin, estado, observaciones
- **Reglas:** `tipo_campana` ∈ MANTENIMIENTO, PROMOCION, RECUPERACION_CLIENTE, FIDELIZACION

### clientes_campana_crm
- **PK:** `id_cliente_campana_uuid`
- **FK:** `id_campana_uuid` → campanas_crm · `id_cliente` → clientes · `id_ot_uuid` → ordenes_trabajo
- **Campos:** estado_contacto, fecha_envio, fecha_respuesta, resultado, observaciones
- **Reglas:** `estado_contacto` ∈ PENDIENTE, ENVIADO, RESPONDIO, NO_INTERESADO, CONVERTIDO
- **Por qué tiene `id_ot_uuid`:** si el cliente responde a la campaña y trae su auto, se registra qué orden de trabajo generó. Así se mide si la campaña funcionó.

### oportunidades_crm
- **PK:** `id_oportunidad_uuid` · **FK:** `id_cliente` → clientes · `id_vehiculo` → vehiculos
- **Campos:** tipo_oportunidad, descripcion, prioridad, estado, fecha_generacion, responsable, observaciones
- **Reglas:** `tipo_oportunidad` ∈ MANTENIMIENTO, CAMBIO_ACEITE, FRENOS, BATERIA, REVISION, PROMOCION, OTRO

---

## 5. Finanzas
Tablas que reciben la información de la hoja de Google de finanzas. Cada fila guarda el ID que tenía en la hoja, en una columna **única**, así que reenviarla no la duplica.

| Tabla | PK | ID de la hoja (único) | Campos principales |
|---|---|---|---|
| ventas_finanzas | `id_venta_uuid` | `id_venta_sheet` | fecha, cliente, ruc_dni, placa, tipo_venta, comprobante (tipo, serie, número), forma_pago, monto_total_cobrado, base_imponible, igv_debito_fiscal, comision_marketing, promotor |
| compras_finanzas | `id_compra_uuid` | `id_compra_sheet` | fecha, tipo_egreso, proveedor, ruc, categoria, detalle_producto, forma_pago, monto_total_pagado, base_imponible, igv_credito_fiscal |
| gastos_finanzas | `id_gasto_uuid` | `id_gasto_sheet` | fecha, categoria, detalle, proveedor, forma_pago, monto |

---

## 6. Usuarios y permisos

![Usuarios y permisos](../diagramas/09_bd_permisos.png)

| Tabla | PK | Para qué sirve |
|---|---|---|
| app_roles | `codigo` | Los roles, por ejemplo ADMINISTRADOR y TRABAJADOR |
| app_modulos | `codigo` | Los módulos del sistema (clientes, inventario, finanzas…) |
| app_permisos | `modulo` + `accion` (compuesta) | Qué se puede hacer en cada módulo: consultar, crear, editar, eliminar |
| app_rol_permisos | `rol` + `modulo` + `accion` (compuesta) | Qué permisos tiene cada rol |
| app_usuario_roles | `user_id` + `rol` (compuesta) | Qué rol tiene cada usuario. FK a los usuarios del sistema de login |
| app_asignaciones_pendientes | `correo` | Roles reservados por correo antes de que exista la cuenta |
| app_tablas_modulo | `tabla` | A qué módulo pertenece cada tabla, para aplicar los permisos por módulo |
| app_auditoria_roles | `id` | Historial de cambios de roles: quién, cuándo y qué |

---

## 7. Decisiones de diseño
- **Migración de IDs numéricos a UUID.** Las primeras tablas (clientes, vehículos, cotizaciones) usan un número automático como PK. Las nuevas usan UUID. Para conectarlas sin romper lo existente, a las tablas antiguas se les agregó una columna UUID única.
- **Sincronización sin duplicados.** Las tablas que reciben datos de hojas de Google guardan el ID de origen en una columna `UNIQUE`: reenviar un registro no crea otro.
- **Validaciones en la base de datos.** Los estados, tipos y cantidades se validan con `CHECK`, por ejemplo `cantidad > 0`, `kilometraje ≥ 0` o un estado que solo puede ser uno de una lista. Así, ningún dato inválido entra al sistema, venga de donde venga.
- **Inventario trazable.** El stock se mueve solo mediante movimientos registrados (compra, reserva, consumo, liberación, ajuste), cada uno con su motivo, usuario y fecha.
- **Permisos por módulo y acción.** Los roles no están escritos en el código: se configuran en tablas (rol → módulo → acción) y quedan auditados.
