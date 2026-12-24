# Reglas de negocio

## 1. Propósito
Resume las reglas que aplica el sistema, definidas con el dueño del taller.

## 2. Recorrido de un vehículo
| Etapa | Qué se registra |
|---|---|
| Ingreso | Cliente, vehículo, kilometraje, motivo y **fotos del estado del vehículo**; se genera un PDF que llega al correo del taller y se reenvía al cliente |
| Diagnóstico | Hallazgos del técnico |
| Cotización | Servicios y repuestos, con o sin IGV; se envía en PDF |
| Orden de trabajo | Técnico, estado, prioridad y repuestos reservados |
| Entrega | Fecha y responsable; no se puede entregar con repuestos sin confirmar |

## 3. Clientes y vehículos
- Un cliente puede tener varios vehículos; el vehículo se identifica por su **placa**.
- Si el cliente o el vehículo ya existen, se reutilizan: no se duplican.

## 4. Inventario
- El stock **no se escribe a mano**: es la suma de los movimientos.
- Stock disponible = stock físico − reservado para órdenes de trabajo.
- Si una orden se anula, sus repuestos vuelven a estar disponibles.
- El costo se lleva como **costo promedio** de las compras.

## 5. Finanzas
- Las finanzas las registran **solo el dueño y el administrador**, en Google Sheets, por decisión del dueño. La aplicación solo toma esos datos para mostrar el resumen; no los modifica.
- Ventas, compras y gastos se registran con su comprobante, separando base imponible e IGV.
- La comisión de repuestos se reparte entre el trabajador y el taller con un porcentaje configurable.

## 6. CRM
- **Seguimiento:** contacto programado con el cliente después del servicio.
- **Campaña:** oferta con descuento y cupón, enviada a un grupo de clientes.
- **Oportunidad:** un trabajo probable detectado en un vehículo, como un mantenimiento próximo.

## 7. Roles
| Acción | Administrador | Trabajador |
|---|---|---|
| Operación, inventario y CRM | ✅ | ✅ |
| Finanzas | ✅ | ❌ |
| Usuarios y configuración | ✅ | ❌ |
| Borrar registros | ✅ | ❌ |

## 8. Límites conocidos
- Los comprobantes electrónicos todavía no se emiten desde el sistema.
- Las reglas de comisión y estados están en la base de datos; cambiarlas requiere probarlas antes.
