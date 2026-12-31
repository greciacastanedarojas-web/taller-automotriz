# UCI Automotriz · SaaS de gestión para un taller automotriz

**Mejora continua (DMAIC) · Digitalización de procesos · Automatización · Gestión de datos**

[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white)](https://supabase.com/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)](https://vercel.com/)
[![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?style=flat&logo=googleappsscript&logoColor=white)](https://developers.google.com/apps-script)
[![AppSheet](https://img.shields.io/badge/AppSheet-1A73E8?style=flat&logo=google&logoColor=white)](https://about.appsheet.com/)

## 1. INFORMACIÓN GENERAL

**Nombre del proyecto:** UCI Automotriz: SaaS de gestión operativa, inventario, CRM y finanzas

**Enfoque:** Mejora continua, diseño, optimización y automatización de procesos mediante aplicaciones web, AppSheet, Google Apps Script y Supabase, con desarrollo asistido por inteligencia artificial.

**Tecnologías utilizadas:**
- AppSheet y Google Sheets (captura de datos en el taller)
- Google Apps Script (sincronización)
- Supabase: PostgreSQL, autenticación y seguridad por fila (RLS)
- Vite + React + TypeScript (aplicación web)
- Vercel (publicación)
- Vitest y Testing Library (pruebas automáticas)
- Claude (IA de Anthropic) como apoyo para escribir el código y los scripts de sincronización

**Fuente del proyecto:** problema operativo real de **UCI Automotriz**, microempresa de servicio automotriz en Perú. Se publica con autorización del dueño.

**Datos:** no se publica ningún dato real. Los archivos de ejemplo son **ficticios** y, en las capturas, los clientes se reemplazaron por "Cliente demo".

---

## Navegación del proyecto

| Recurso | Descripción |
|---|---|
| [Mejora continua (DMAIC)](docs/mejora_continua_dmaic.md) | Definir, medir, analizar, mejorar y controlar: SIPOC, Ishikawa, 5 porqués y plan de control |
| [Proceso de trabajo](docs/proceso.md) | De la entrevista con el dueño a los bocetos y al sistema final |
| [Arquitectura de la solución](docs/arquitectura.md) | Componentes, flujo de datos y dónde va cada cosa |
| [Reglas de negocio](docs/reglas_de_negocio.md) | Flujo del taller, inventario, finanzas, CRM y roles |
| [Modelo de datos](docs/modelo_de_datos.md) | Tablas, columnas y relaciones |
| [Seguridad](docs/seguridad.md) | Roles, permisos, claves y respaldos |
| [Datos ficticios](ejemplos/) | Ejemplos de la estructura con información sintética |
| [Código fuente](src/) | Fragmentos representativos, sin claves ni datos reales |
| [Capturas](capturas/) | Pantallas de la web y de AppSheet, y correos con el PDF |

---

## 2. PROBLEMA

UCI Automotriz es una **microempresa**: pocos trabajadores y todo el control en papel y en hojas sueltas. En la entrevista con el dueño se detectaron cinco problemas:

| Problema | Consecuencia |
|---|---|
| Cotizaciones hechas a mano | Tomaban tiempo y no llegaban al cliente en un formato formal |
| Ingreso de vehículos sin registro formal ni fotos | Reclamos de clientes por daños que ya existían al llegar (por ejemplo, un daño en el parabrisas) y el taller no podía demostrarlo |
| Registros manuales en hojas de papel | Se perdían o se malograban, y a los trabajadores les tomaba tiempo llenarlos |
| Sin seguimiento de los vehículos | El dueño no sabía qué autos entraban, cuáles estaban en proceso y cuáles salían |
| Inventario disperso y clientes sin seguimiento | No se sabía qué repuestos había y no se aprovechaban ofertas ni oportunidades con clientes que ya venían |

**Causas principales** (análisis completo en [mejora continua (DMAIC)](docs/mejora_continua_dmaic.md)):

![Ishikawa: causa y efecto](tableros/mejora_2_ishikawa.png)

## 3. OBJETIVO

**Automatizar y agilizar** el ingreso de vehículos, **con registro fotográfico como respaldo ante reclamos**, y las cotizaciones, para que el cliente reciba su informe y su cotización de forma **rápida y formal**.

Además, darle al dueño una vista en un solo lugar del estado de los trabajos, el inventario, los clientes y el resultado del mes.

## 4. SOLUCIÓN

**Enfoque:** la solución se adaptó a los recursos del taller y se planteó como **una primera etapa piloto**: primero comprobar en el día a día que la mejora funciona (menos tiempo en cotizar, ingresos con fotos, vehículos con seguimiento) y, con esos resultados, decidir cómo seguir creciendo. También buscaba que **el dueño y los trabajadores se adaptaran al cambio poco a poco**: pasar del papel a registros digitales no es fácil para quien no está acostumbrado a la tecnología. Por eso se partió de lo que el taller ya usaba, **las hojas de cálculo de Google**, y se sumó **AppSheet**, una herramienta nueva para ellos pero sencilla: crea formularios para el celular a partir de esas mismas hojas. Así la captura se hizo con herramientas accesibles, y todo se guarda en una base de datos profesional. La base de datos ya tiene las tablas y los datos para **escalar** después sin empezar de cero.

**Cómo se trabajó:** primero se definió el diseño completo a partir de la entrevista y los bocetos: el flujo del taller, los módulos, las tablas con sus atributos y relaciones, las reglas de negocio, los estados de cada proceso (por ejemplo, PENDIENTE, EN PROCESO, FINALIZADO o ENTREGADO), la seguridad por rol y **los indicadores que debía mostrar cada widget del dashboard**. Con ese diseño ya planteado, el código de la aplicación y los scripts de sincronización se desarrollaron **con apoyo de Claude**, la inteligencia artificial de Anthropic, que también ayudó a **mejorar las relaciones entre las tablas**. Yo guiaba cada paso, revisaba el resultado y lo probaba antes de darlo por terminado.

| Problema | Qué se implementó |
|---|---|
| Cotizaciones lentas | Formulario en AppSheet → PDF con número correlativo (COT-000001) enviado automáticamente al correo del taller, listo para reenviar al cliente |
| Reclamos por daños | **Registro fotográfico del ingreso** por formulario: tablero, testigos, parabrisas, carrocería, lunas y espejos, con informe PDF |
| Hojas y fotos que se perdían | Todo queda en una base de datos central, con las fotos unidas a cada cliente y vehículo |
| Sin seguimiento de vehículos | Aplicación web con el estado de cada ingreso, cotización y orden de trabajo |
| Inventario y clientes | Módulo de inventario con reservas por orden de trabajo, **foto de cada producto** y buscador al registrar compras; módulo CRM con seguimientos, campañas y oportunidades |

**Cómo funciona** ([ver arquitectura](docs/arquitectura.md)):

1. **Captura:** los trabajadores registran desde el celular en AppSheet.
2. **Sincronización:** Google Apps Script pasa cada registro a la base de datos, genera el PDF y lo envía automáticamente al **correo del taller**; los trabajadores lo reenvían al cliente por correo o WhatsApp.
3. **Base de datos:** Supabase (PostgreSQL) con 35 tablas y permisos por rol.
4. **Aplicación web:** React + TypeScript, publicada en Vercel, con inicio de sesión.

**Finanzas, a pedido del dueño:** las ventas, compras y gastos los registran **solo el dueño y el administrador**, directamente en Google Sheets, porque el dueño prefirió seguir trabajando de esa forma. Lo que le faltaba era una **visión general** de sus números. Por eso la aplicación toma los datos de esa hoja y los muestra ordenados en el **Dashboard** y en el módulo de Finanzas, sin cambiar su forma de registrar.

**Decisiones clave:**
- **Sin duplicados:** cada registro viaja con su ID; si se reenvía, no se repite.
- **El stock se calcula** a partir de los movimientos (compras, consumos, reservas), no se escribe a mano.
- **La seguridad está en la base de datos:** el trabajador no ve Finanzas ni Usuarios aunque intente entrar por otro camino.

---

## 5. RESULTADOS

| Actividad | Antes | Después |
|---|---|---|
| Cotización lista para el cliente | 20 min por vehículo | **Menos de 3 min**: el PDF llega solo al correo del taller |
| Informe de ingreso listo para el cliente | 12 a 15 min | **Menos de 3 min**, con fotos |
| Ubicar las fotos de un cliente | aprox. 25 min, con fotos perdidas | En la ficha del cliente |
| Cierre del día del dueño | 1 hora o más | **10 a 15 min** con el Dashboard |
| Reclamos por daños | aprox. 10 al mes | **aprox. 3 al mes** |

*Valores aproximados, estimados por el dueño y los trabajadores. Análisis completo en [mejora continua (DMAIC)](docs/mejora_continua_dmaic.md).*

- Cada ingreso queda con **fotos y PDF** como respaldo ante reclamos.
- Sistema en uso con **10 módulos**: inicio, clientes, vehículos, recepciones, cotizaciones, órdenes de trabajo, inventario, CRM, finanzas, y usuarios y roles.
- **130 de 130 pruebas automáticas** en verde, más la revisión de tipos sin errores; totales de Finanzas conciliados con la hoja de origen.
- Respaldo nocturno automático con una restauración probada y auditoría semanal del administrador.

## Capturas de la aplicación

| Dashboard | Recepción de vehículos |
|---|---|
| ![Dashboard](capturas/01_dashboard.png) | ![Recepción de vehículos](capturas/14_registro_ingresos.png) |
| **Cotizaciones** | **Inventario** |
| ![Cotizaciones](capturas/04_cotizaciones.png) | ![Inventario](capturas/06_inventario.png) |
| **CRM** | |
| ![CRM](capturas/12_crm.png) | |

### Registro en el celular (AppSheet)
Los trabajadores usan dos aplicaciones hechas en AppSheet: **Cotización** e **Ingreso de vehículos**. En la ficha de cada cliente se ven sus vehículos y sus ingresos, con la foto y la descripción del daño.

| Aplicaciones | Ficha del cliente |
|---|---|
| ![Aplicaciones de AppSheet](capturas/09_appsheet_aplicaciones.png) | ![Ficha del cliente en AppSheet](capturas/10_appsheet_ficha_cliente.png) |

### El PDF que llega al correo del taller
Al guardar el formulario en AppSheet, el sistema genera el PDF y lo envía **automáticamente al correo del taller en menos de 3 minutos**. Desde ahí, los trabajadores lo reenvían al cliente por correo o por WhatsApp.

| Cotización | Informe de ingreso |
|---|---|
| ![Correo con la cotización](capturas/07_correo_cotizacion.png) | ![Correo con el informe de ingreso](capturas/08_correo_informe_ingreso.png) |

### Ejemplo de una recepción de vehículo

> **Modelo de ejemplo con datos ficticios.** Así se ve una recepción en el sistema, pero el cliente, el vehículo y las fotos no son reales: las fotos son ilustraciones que reemplazan a las tomadas en el taller.

**1. La recepción en la aplicación web:** la foto tomada en AppSheet llega sincronizada y el informe PDF queda listo para ver o descargar (ver la captura de *Recepción de vehículos* en la galería de arriba).

**2. La inspección visual del informe:** el estado de cada parte del vehículo al llegar. En este ejemplo, el parabrisas ya tenía una rajadura.

![Inspección visual](capturas/15_recepcion_ejemplo_inspeccion.png)

**3. El registro fotográfico del informe:** foto frontal, posterior, del tablero con el kilometraje y de los daños visibles. Es el respaldo del taller ante un reclamo.

![Registro fotográfico](capturas/16_recepcion_ejemplo_fotos.png)

[Ver el informe de ingreso completo en PDF](ejemplos/informe_ingreso_demo.pdf)

Más pantallas (vehículos, órdenes de trabajo y detalle de un producto con foto) en la carpeta [capturas](capturas/). Los nombres de clientes se reemplazaron por "Cliente demo".

## 6. CONCLUSIONES

Un negocio pequeño puede tener un sistema a su medida partiendo de lo que ya usa (hojas de cálculo de Google), sumando herramientas sencillas como AppSheet y conectándolas con una base de datos y una aplicación web.

**Aprendizajes:**
- Entender el problema con el dueño antes de programar ahorra rehacer trabajo.
- La seguridad va en la base de datos: esconder un botón no protege nada.
- Sincronizar por ID evita registros duplicados y perdidos.

**Cómo puede escalar:** la base de datos ya está preparada con 35 tablas, relaciones y permisos por rol. Cuando el taller crezca o abra más sedes, se puede pasar el registro de AppSheet a una **aplicación móvil propia**, con todo en un solo sistema. También se puede **enviar el PDF directamente al cliente por WhatsApp**, sumar más usuarios y conectar herramientas de análisis, sin rehacer el sistema.

**Próximos pasos:**
1. **Comprobantes electrónicos (SUNAT):** emitir boletas y facturas desde el sistema. Hoy se hacen aparte, son obligatorios y llevan tiempo. Se conectaría con un proveedor autorizado, sin construirlo desde cero.
2. **Aprobación de la cotización por el cliente:** el cliente recibe un enlace y toca "Aceptar" o "Rechazar". El estado de la cotización se actualiza solo y ya no hay que llamar ni escribir para saber si aprobó.
3. **Aplicación móvil propia, cuando sea necesario:** AppSheet se mantiene mientras siga funcionando bien. Se reemplazaría por una aplicación propia conectada directo a la base de datos solo si el costo por usuario sube con más trabajadores o sedes, o si la sincronización empieza a fallar. Así se elimina el paso intermedio por la hoja de Google y todo queda en un solo sistema.
4. **Base de datos lista para más demanda:** cuando el taller crezca, pasar a un plan profesional con soporte, recuperación de datos a un momento exacto y monitoreo. Como la base de datos es PostgreSQL estándar, también se puede mudar a otro proveedor de nube sin rehacer las tablas.

---

## Estructura del repositorio

```text
taller-automotriz/
├── README.md
├── docs/
│   ├── mejora_continua_dmaic.md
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
│   ├── movimientos_inventario.csv
│   └── informe_ingreso_demo.pdf
├── src/
│   ├── README.md        (fragmentos de código sin claves ni datos reales)
│   ├── 01_sincronizacion_cotizaciones.gs  (AppSheet → base de datos + PDF + correo del taller)
│   ├── 02_ingreso_vehiculos.gs            (informe de ingreso: PDF, base de datos y correo)
│   └── 03_inventario_reservas.sql         (stock, reservas por OT, compras y consumo)
├── bocetos/          (apuntes a mano del diseño inicial)
├── tableros/         (análisis ordenado: módulos, flujo, datos, SIPOC e Ishikawa)
├── diagramas/        (diagramas en imagen + su fuente .mmd)
├── capturas/         (pantallas de la web y de AppSheet, correos de ejemplo y galería)
└── .gitignore
```

## Seguridad y privacidad
- No se publican datos de clientes, trabajadores ni montos reales del negocio.
- No se publican credenciales de acceso ni referencias a recursos internos (base de datos y archivos en la nube).
- En las capturas, los datos de clientes se reemplazaron por datos de prueba.
- Control de cambios: revisión de modificaciones antes de desplegar nuevas versiones.
- La aplicación real no se enlaza: tiene datos reales protegidos por inicio de sesión.
- El proyecto se publica con autorización del dueño del taller.

## Autora
**Grecia Castañeda** · Proyecto de portafolio sobre mejora continua, digitalización y automatización de tareas diarias en una microempresa.

---
*Proyecto real publicado con autorización del dueño. Los datos de ejemplo son ficticios.*
