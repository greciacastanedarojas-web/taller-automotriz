# Arquitectura de la solución

## 1. Propósito
Este documento describe cómo está construido el sistema de gestión del taller: qué piezas lo forman, cómo viajan los datos y qué hace cada función principal.

La versión publicada usa solo datos ficticios.

## 2. Componentes

**AppSheet + Google Sheets**
Formularios que los trabajadores usan desde el celular para registrar el **ingreso de vehículos** (con fotos de tablero, parabrisas, carrocería, lunas y espejos) y las **cotizaciones**.

**Google Apps Script**
Lee cada registro nuevo, lo envía a la base de datos y genera el PDF. El PDF y los datos se envían **automáticamente al correo del taller**, que manejan los trabajadores; ellos lo reenvían al cliente por correo o por WhatsApp.

**Supabase**
Base de datos PostgreSQL con 35 tablas, inicio de sesión y permisos por rol (RLS).

**Hoja de Finanzas (Google Sheets)**
Donde el dueño y el administrador registran ventas, compras y gastos, como prefería el dueño. La aplicación toma esos datos para mostrar el resumen en el Dashboard y en Finanzas.

**Aplicación web (React + TypeScript, en Vercel)**
Interfaz de gestión para el dueño y los trabajadores: estado de los vehículos, cotizaciones, órdenes de trabajo, inventario, CRM y finanzas.

## 3. Flujo de datos

![Flujo de datos](../diagramas/02_flujo_de_datos.png)

## 4. Flujo del taller

![Flujo del taller](../diagramas/03_flujo_del_taller.png)

## 5. Funciones principales

| Función | Responsabilidad |
|---|---|
| `procesarInformesDeIngreso()` | Toma el siguiente ingreso, genera su PDF, lo sincroniza y lo envía al correo del taller (una sola vez cada paso) |
| `procesarCotizacionesPendientes()` | Registra la cotización y su detalle, genera el PDF y lo envía al correo del taller |
| `obtenerOCrearCliente()` / `obtenerOCrearVehiculo()` | Busca el cliente por documento y el vehículo por placa; si no existen, los crea |
| `inv_preparar_ot()` | Reserva los repuestos que necesita una orden de trabajo |
| `inv_recibir_compra()` | Ingresa una compra al stock y recalcula el costo promedio |
| `inv_consumir_reserva()` | Registra lo que se usó en la orden y libera lo que sobró |

El código está en la carpeta [src](../src/).

## 6. Configuración esperada
- **Propiedades del script:** `SUPABASE_URL` y `SUPABASE_KEY`. No se escriben en el código.
- **Hojas de AppSheet:** `cotizacion`, `detalle`, `CLIENTES`, `VEHICULOS` e `INGRESOS`, con los encabezados que espera el código (por ejemplo, `NUMERO_COTIZACION`, `ENVIAR`, `NUMERO_INGRESO`, `URL_PDF`).
- **Plantillas y archivos:** las referencias a la plantilla del PDF, a las carpetas de almacenamiento y al correo del taller se reemplazan por marcadores (`REEMPLAZAR_CON_...`).
- **Zona horaria:** America/Lima.

## 7. Seguridad y privacidad
- No se publican datos reales del negocio: clientes, vehículos, fotos ni montos.
- Las credenciales de acceso y las referencias a recursos internos (base de datos y archivos en la nube) se mantienen fuera del código y del repositorio.
- La aplicación web usa solo la clave pública; los permisos se aplican en la base de datos.

Más detalle en [seguridad](seguridad.md).

## 8. Límites conocidos
- La captura depende de AppSheet: si falla la sincronización, el registro espera en la hoja hasta el siguiente intento.
- Finanzas depende de que la hoja de origen mantenga sus columnas.
- Las cuentas de usuario las crea el administrador.
- Los trabajadores aprueban las cotizaciones del día a día; si un trabajo es grande o sale de sus límites, el dueño da el visto bueno, igual que con las órdenes de trabajo.
