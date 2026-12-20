# Reglas de negocio

## 1. Propósito
Este documento resume las reglas que aplica el sistema. Son reglas del negocio, definidas con el dueño del taller.

## 2. Flujo de un vehículo
| Etapa | Qué se registra | Quién |
|---|---|---|
| Recepción | Cliente, vehículo, kilometraje, motivo, revisión visual y foto; genera un PDF | Trabajador |
| Revisión y diagnóstico | Hallazgos | Técnico |
| Cotización | Servicios y repuestos, cantidad, precio unitario, con o sin IGV | Trabajador |
| Orden de trabajo | Técnico asignado, estado, prioridad, fechas | Trabajador / Administrador |
| Servicio o venta realizada | Servicios ejecutados y trabajos adicionales | Técnico |
| Repuestos utilizados | Repuesto y cantidad; **descuenta el inventario** | Técnico |
| Entrega | Fecha de entrega y quién entregó | Trabajador |

## 3. Clientes y vehículos
- Un cliente puede tener varios vehículos. Un vehículo pertenece a un cliente.
- El vehículo se identifica por su **placa**.
- Cada ingreso queda ligado al cliente y al vehículo, con su número de ingreso.

## 4. Inventario
- **El stock no se escribe a mano**: es la suma de los movimientos (compras, consumos, reservas, devoluciones y ajustes).
- Un repuesto usado en una orden de trabajo **se descuenta una sola vez**.
- Si una orden se anula, sus repuestos **vuelven al stock**.
- El costo de cada repuesto se lleva como **costo promedio** de las compras.
- Los ajustes de stock quedan registrados con su motivo.

## 5. Finanzas
- Ventas, compras y gastos se registran con su comprobante: tipo, serie, número y foto.
- Se separan la base imponible y el IGV.
- **Comisión de repuestos:** un porcentaje para el trabajador y otro para el taller, que se pueden configurar.
- El resumen mensual solo considera los meses con movimientos reales: las filas de prueba en S/ 0 no crean un mes.

## 6. CRM
- **Seguimiento:** se programa por cliente y vehículo, con un responsable, un estado y un resultado.
- **Actividad:** cada contacto concreto (llamada, mensaje, oferta), con su canal y, si aplica, un cupón.
- **Campaña:** objetivo, descuento, cupón y vigencia. Se registra a qué clientes se envió y qué respondieron.
- **Oportunidad:** un trabajo probable detectado en un vehículo (por ejemplo, un mantenimiento próximo), con prioridad.

## 7. Roles
| Acción | Administrador | Trabajador |
|---|---|---|
| Operación, inventario y CRM | ✅ | ✅ |
| Finanzas y dashboard de utilidades | ✅ | ❌ |
| Usuarios, roles y configuración | ✅ | ❌ |
| Borrar registros | ✅ | ❌ |

## 8. Reglas de integridad
- Los registros contables no se borran: se anulan con un motivo.
- Los datos de prueba solo se borran con la autorización del dueño.
- Cada registro sincronizado conserva su ID de origen.

## 9. Reglas por validar en una siguiente versión
- Emisión de comprobantes electrónicos desde el sistema.
- Indicadores del taller: tiempo por orden, ticket promedio y clientes que vuelven.
