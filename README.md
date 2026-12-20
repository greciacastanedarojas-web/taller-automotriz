# SaaS de gestión para un taller automotriz

**Automatización de procesos · Base de datos · Seguridad · Desarrollo web**

[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white)](https://supabase.com/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)](https://vercel.com/)
[![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?style=flat&logo=googleappsscript&logoColor=white)](https://developers.google.com/apps-script)
[![AppSheet](https://img.shields.io/badge/AppSheet-1A73E8?style=flat&logo=google&logoColor=white)](https://about.appsheet.com/)

## 1. INFORMACIÓN GENERAL

**Nombre del proyecto:** SaaS de gestión operativa, inventario, CRM y finanzas para un taller automotriz

**Especialidad:** Automatización de procesos · Desarrollo de software · Análisis de datos

**Tecnologías utilizadas:**
- AppSheet y Google Sheets (captura de datos en el taller)
- Google Apps Script (sincronización)
- Supabase: PostgreSQL, autenticación y seguridad por fila (RLS)
- Vite + React + TypeScript (aplicación web)
- Vercel (publicación)
- Vitest y Testing Library (pruebas automáticas)

**Fuente del proyecto:** problema operativo real de un taller automotriz en Perú. El nombre del negocio se reserva por confidencialidad.

**Datos:** no se publica ningún dato real. Los clientes, vehículos, trabajadores, montos y capturas de este repositorio son **ficticios**.

---

## Navegación del proyecto

| Recurso | Descripción |
|---|---|
| [Proceso de trabajo](docs/proceso.md) | De la entrevista con el dueño a los bocetos y al sistema final |
| [Arquitectura de la solución](docs/arquitectura.md) | Componentes, flujo de datos y dónde va cada cosa |
| [Reglas de negocio](docs/reglas_de_negocio.md) | Flujo del taller, inventario, comisiones, validaciones y límites |
| [Modelo de datos](docs/modelo_de_datos.md) | Tablas, columnas y relaciones |
| [Seguridad](docs/seguridad.md) | Roles, permisos, claves y respaldos |
| [Datos ficticios](ejemplos/) | Ejemplos de la estructura con información sintética |
| [Código fuente](src/) | Fragmentos representativos, sin claves ni datos reales |
| [Capturas](capturas/) | Pantallas del sistema con datos ficticios |

---

## 2. OBJETIVO

Construir un sistema que ordene todo el recorrido de un vehículo en el taller, **de la recepción a la entrega**, y que le muestre al dueño en un solo lugar:
- el estado de cada trabajo;
- el inventario de repuestos;
- el seguimiento de los clientes;
- el resultado financiero del mes.

---

## 3. PLAN DE TRABAJO

### Paso 1. Entrevista y levantamiento del proceso
- Entrevistar al dueño del taller para entender su forma de trabajo y sus problemas.
- Dibujar a mano los módulos, el flujo y las tablas de datos ([ver bocetos](docs/proceso.md)).
- Mapear el flujo real del taller: recepción, revisión y diagnóstico, cotización, orden de trabajo, servicio realizado y entrega.
- Identificar los problemas: registros dispersos, stock de repuestos que no cuadraba y ningún seguimiento de clientes después del servicio.
- Definir los módulos: Clientes y vehículos, Operación, Inventario, CRM y Finanzas.

### Paso 2. Diseño de datos
- Diseñar las tablas y sus relaciones (cliente → vehículo → ingreso → cotización → orden de trabajo).
- Definir los identificadores únicos para sincronizar sin duplicar.
- Separar las tablas de detalle de cada orden de trabajo: hallazgos, trabajos adicionales, servicios, repuestos y observaciones.

### Paso 3. Captura y sincronización
- Formularios en AppSheet para que los trabajadores registren desde el celular.
- Scripts de Apps Script que pasan cada registro a Supabase **según su ID**.

### Paso 4. Aplicación web
- SaaS con módulos de Inicio, Clientes, Vehículos, Recepciones, Cotizaciones, Órdenes de trabajo, Inventario, CRM, Finanzas, y Usuarios y roles.
- Informe de recepción en PDF con foto del vehículo.
- Rediseño visual de todos los módulos.

### Paso 5. Seguridad y operación
- Inicio de sesión obligatorio y roles de Administrador y Trabajador, aplicados en la base de datos con RLS.
- Rotación de claves, respaldo nocturno y verificación de que no se publiquen secretos.

### Paso 6. Pruebas y validación
- Pruebas automáticas de la lógica crítica.
- Conciliación de los totales de Finanzas con la hoja de origen.
- Prueba de permisos con un usuario de rol Trabajador.

---

## 4. PREGUNTAS CLAVE

1. ¿Cómo llevar los datos que se registran en el celular a una base de datos central **sin perder ni duplicar** registros?
2. ¿Cómo garantizar que el stock de repuestos cuadre cuando se usan, se reservan o se devuelven en una orden de trabajo?
3. ¿Cómo lograr que un trabajador vea solo lo que necesita, aunque intente entrar por otro camino?
4. ¿Cómo darle al dueño una vista financiera confiable sin cambiar la hoja que ya usaba?

---

## 5. QUÉ SE HIZO Y CÓMO

La solución se organizó en cuatro capas:

**1. Captura (AppSheet + Google Sheets)**
Los trabajadores registran los ingresos de vehículos, con su revisión de tablero, testigos, parabrisas, carrocería y lunas, y también las cotizaciones.

**2. Sincronización (Google Apps Script)**
Cada registro se envía a Supabase usando su ID como llave, así que reenviarlo actualiza el registro en lugar de duplicarlo. Cada script usa su propia clave secreta, guardada fuera del código.

**3. Base de datos (Supabase / PostgreSQL)**
Guarda los clientes, vehículos, ingresos, cotizaciones, órdenes de trabajo, inventario, CRM y roles. Los permisos se aplican con **RLS** (seguridad por fila).

**4. Aplicación web (Vite + React + TypeScript, en Vercel)**
Es la interfaz de gestión. La lógica de cada módulo está separada de las pantallas para poder probarla.

### Decisiones técnicas relevantes
- **Sincronización por ID:** se pueden repetir los envíos sin crear duplicados.
- **Stock calculado a partir de movimientos** (compras, consumos, reservas y ajustes), en lugar de un número que se edita a mano.
- **Reservas de repuestos por orden de trabajo:** si la orden se anula, el stock vuelve.
- **Permisos en la base de datos, no solo en la pantalla:** un trabajador no ve Finanzas ni Usuarios, ni puede borrar registros.
- **Roles reservados por correo:** el rol se asigna solo cuando se crea la cuenta.
- **Finanzas lee la hoja existente en vivo:** el dueño sigue trabajando como antes y gana una vista ordenada por mes.
- **Script de publicación que se detiene** si detecta una clave secreta en el paquete.
- **Respaldo nocturno automático, con una restauración probada.**

### Decisiones de base de datos
La base tiene **35 tablas** organizadas en 6 módulos ([ver modelo de datos](docs/modelo_de_datos.md)). Las decisiones principales:
- **Migración de IDs numéricos a UUID** sin romper lo existente: las tablas antiguas conservan su número y ganan una columna UUID única.
- **Llaves foráneas en todas las relaciones**, para que no exista, por ejemplo, una orden de trabajo de un vehículo inexistente.
- **Validaciones con `CHECK`**: cantidades mayores a cero, kilometraje no negativo y estados que solo aceptan valores de una lista.
- **Sincronización idempotente**: el ID de la hoja de origen se guarda como valor `UNIQUE`, así que reenviar un registro no lo duplica.
- **Columnas calculadas**, como `stock_disponible = stock_actual − stock_reservado`.
- **Permisos configurables**: rol → módulo → acción, guardados en tablas y auditados.

---

## 6. RESULTADOS

### Resultados funcionales comprobados
- Sistema en producción con **10 módulos** de gestión.
- Flujo completo del taller: recepción → diagnóstico → cotización → orden de trabajo → entrega.
- Informe de recepción en PDF con foto del vehículo.
- Inventario con costo promedio, reservas por orden y consumo de repuestos.
- CRM con seguimientos, actividades, campañas con cupón y oportunidades.
- Módulo de Finanzas con resumen mensual de ventas, compras y gastos.
- Roles probados: el usuario Trabajador no accede a Finanzas, Usuarios ni Configuración.
- Corrección de dos fallas de origen: ingresos que no llegaban a la base de datos y cotizaciones que se trababan.

### Resultados de validación
- **113 de 113 pruebas automáticas en verde**, más la comprobación de tipos y la compilación.
- Totales de Finanzas **conciliados** con la hoja de origen, con la diferencia explicada por impuestos.
- Restauración del respaldo **probada**.

---

## Capturas de la aplicación

| Dashboard | Recepción de vehículos |
|---|---|
| ![Dashboard](capturas/01_dashboard.png) | ![Recepción de vehículos](capturas/02_recepcion_vehiculos.png) |
| **Cotizaciones** | **Inventario** |
| ![Cotizaciones](capturas/04_cotizaciones.png) | ![Inventario](capturas/06_inventario.png) |

Más pantallas (vehículos y órdenes de trabajo) en la carpeta [capturas](capturas/). Los nombres de clientes se reemplazaron por "Cliente demo".

## 7. CONCLUSIONES

El proyecto demostró que un negocio pequeño puede tener un sistema de gestión a su medida combinando herramientas que ya conoce (hojas de Google, AppSheet) con una base de datos y una aplicación web.

**Aprendizajes principales:**
- **La seguridad va en la base de datos:** esconder un botón no protege nada.
- **Sincronizar por ID evita los problemas más comunes:** registros duplicados y registros perdidos.
- **El inventario se calcula, no se escribe:** así cualquier diferencia se puede rastrear hasta su origen.
- **Documentar las reglas de negocio antes de programar** ahorra rehacer trabajo.

### ¿Qué mejoraría con más tiempo o recursos?
- Pruebas punta a punta del flujo completo, con Playwright.
- Pantallas para que cada usuario cambie y recupere su contraseña.
- Emisión de comprobantes electrónicos integrada.
- Tablero de indicadores del taller, como tiempo promedio por orden, ticket promedio y clientes que vuelven.

### ¿Qué destacaría en una entrevista?
- Llevé un proceso real del papel a un sistema completo: datos, sincronización, aplicación, seguridad y pruebas.
- Tomé decisiones de diseño pensando en la integridad de los datos.
- Validé cada parte antes de darla por terminada.

---

## Estructura del repositorio

```text
taller-automotriz-saas/
├── README.md
├── docs/
│   ├── proceso.md
│   ├── arquitectura.md
│   ├── reglas_de_negocio.md
│   ├── modelo_de_datos.md
│   └── seguridad.md
├── ejemplos/
│   ├── clientes.csv
│   ├── vehiculos.csv
│   ├── ordenes_trabajo.csv
│   ├── repuestos_utilizados_ot.csv
│   └── movimientos_inventario.csv
├── src/
│   ├── README.md        (fragmentos de código sin claves ni datos reales)
│   ├── 01_sincronizacion_cotizaciones.gs  (AppSheet → base de datos + PDF + correo)
│   ├── 02_ingreso_vehiculos.gs            (informe de ingreso: PDF, base de datos y correo)
│   └── 03_inventario_reservas.sql         (stock, reservas por OT, compras y consumo)
├── bocetos/          (apuntes a mano del diseño inicial)
├── tableros/         (análisis ordenado: módulos, flujo y estructura de datos)
├── diagramas/        (diagramas en imagen + su fuente .mmd)
├── capturas/         (6 pantallas de la aplicación + README con la galería)
└── .gitignore
```

## Seguridad y privacidad
- No se publican datos de clientes, trabajadores ni montos reales del negocio.
- No se publican claves, direcciones de la base de datos ni IDs de Google Drive o Sheets.
- Las capturas se toman con datos ficticios.
- La aplicación real no se enlaza: tiene datos reales protegidos por inicio de sesión.
- El proyecto se publica con autorización del dueño del taller.

## Autora
**Grecia Castañeda**. Proyecto de portafolio sobre automatización de procesos, desarrollo de software y gestión de datos para negocios reales.

---
*Proyecto de demostración. Todos los datos de ejemplo son ficticios.*
