# Mejora continua: el proyecto con DMAIC

Este proyecto se trabajó como una **mejora de procesos** en una microempresa, siguiendo las cinco etapas de DMAIC: Definir, Medir, Analizar, Mejorar y Controlar.

---

## 1. Definir

**Problema:** en UCI Automotriz, el ingreso de vehículos, las cotizaciones y el control del día se hacían en papel y por WhatsApp. Esto tomaba mucho tiempo, los registros se perdían y no había pruebas del estado del vehículo al llegar.

**Voz del cliente** (resumen de lo que pidió el dueño en la entrevista):
- Poder demostrar los daños que el vehículo ya tenía al llegar, para evitar reclamos.
- Saber qué vehículos entran, cuáles están en proceso y cuáles salen.
- Cuadrar los ingresos y el seguimiento del día sin perder una hora o más.

**Alcance:** recepción del vehículo, cotización, seguimiento de órdenes de trabajo y cierre del día.

**SIPOC del proceso**

![SIPOC del proceso del taller](../tableros/mejora_1_sipoc.png)

| Proveedores | Entradas | Proceso | Salidas | Clientes |
|---|---|---|---|---|
| Cliente | Vehículo y datos del cliente | 1. Recepción del vehículo | Informe de ingreso con fotos (PDF) | Cliente |
| Trabajador | Fotos del estado del vehículo | 2. Revisión y diagnóstico | Cotización (PDF) | Dueño |
| Dueño | Servicios y repuestos | 3. Cotización | Vehículo reparado | |
| Proveedor de repuestos | Precios | 4. Orden de trabajo | Resumen del día | |
| | | 5. Entrega | | |

---

## 2. Medir: cómo estaba antes

Tiempos estimados por el dueño y los trabajadores antes del sistema:

| Actividad | Antes | Cómo se hacía |
|---|---|---|
| Hacer y enviar una cotización | **20 min por vehículo** | Llenar la hoja y escribir al dueño y al cliente |
| Registrar el ingreso de un vehículo | **12 a 15 min** | Tomar fotos, escribir a mano y enviar las fotos al dueño y al cliente |
| Ubicar las fotos de cada cliente | **aprox. 25 min** | Las fotos llegaban por WhatsApp y había que averiguar a qué cliente pertenecía cada una; algunas se perdían |
| Cierre del día del dueño | **1 hora o más** | Calcular los ingresos del día y cuadrar el seguimiento y las finanzas |
| Reclamos por daños | **aprox. 10 al mes** (entre 7 y 13) | Sin fotos del ingreso, el taller no podía demostrar que el daño ya existía |

---

## 3. Analizar: causas

**Diagrama de causa y efecto (Ishikawa)**
Efecto: *registros lentos, perdidos y sin pruebas del estado del vehículo.*

![Ishikawa: causa y efecto](../tableros/mejora_2_ishikawa.png)

| Categoría | Causas |
|---|---|
| **Método** | Ingreso y cotización en papel · fotos enviadas por WhatsApp sin vínculo con el cliente · cierre del día manual |
| **Mano de obra** | Los trabajadores dedican mucho tiempo a escribir y enviar · el dueño no está acostumbrado a herramientas digitales |
| **Herramientas** | No hay un sistema central · las hojas se pierden o se malogran |
| **Medición** | No hay indicadores · no se sabe en qué estado está cada vehículo |
| **Información** | Inventario disperso · sin seguimiento de clientes para ofertas |

**5 porqués: reclamos por daños**

1. ¿Por qué hay reclamos que el taller no puede rechazar? → No hay prueba de que el daño ya existía.
2. ¿Por qué no hay prueba? → No se encuentra la foto del ingreso.
3. ¿Por qué no se encuentra? → Las fotos se enviaban por WhatsApp y se mezclaban o se perdían.
4. ¿Por qué se mezclaban? → La foto no quedaba unida al cliente ni al vehículo.
5. ¿Por qué no quedaba unida? → **No había un proceso estándar de ingreso con registro fotográfico.** ← causa raíz

---

## 4. Mejorar

La mejora se planteó como una **etapa piloto**, adaptada a los recursos del taller y para que el dueño y los trabajadores se acostumbraran al cambio poco a poco.

| Causa | Mejora implementada |
|---|---|
| Ingreso sin proceso estándar ni fotos | Formulario de ingreso en AppSheet con checklist y fotos unidas al cliente y al vehículo |
| Cotización a mano | Formulario de cotización con PDF y número correlativo (COT-000001) |
| Envío manual al dueño y al cliente | Envío automático del PDF por correo |
| Hojas que se pierden | Todos los registros quedan en una base de datos central |
| Sin seguimiento de vehículos | Aplicación web con el estado de cada vehículo, cotización y orden de trabajo |
| Cierre del día manual | Dashboard con ventas, gastos, flujo neto y trabajos del período |
| Inventario y clientes sin control | Módulos de inventario y CRM |

---

## 5. Controlar

**Resultados: antes y después**

| Actividad | Antes | Después |
|---|---|---|
| Cotización enviada al cliente | 20 min | **Menos de 3 min**, automático |
| Informe de ingreso enviado al cliente | 12 a 15 min | **Menos de 3 min**, automático, con fotos |
| Ubicar las fotos de un cliente | aprox. 25 min, con fotos perdidas | Las fotos quedan en la ficha del cliente |
| Cierre del día del dueño | 1 hora o más | **10 a 15 min** revisando el Dashboard |
| Reclamos por daños | aprox. 10 al mes | **aprox. 3 al mes** |

**Plan de control**

| Qué se controla | Dónde se ve | Frecuencia | Responsable |
|---|---|---|---|
| Ingresos registrados con foto | Recepción de vehículos | Diaria | Trabajador |
| Vehículos en proceso y entregados | Órdenes de trabajo | Diaria | Dueño |
| Cotizaciones pendientes de respuesta | Cotizaciones | Semanal | Administrador |
| Ventas, gastos y flujo neto | Dashboard | Diaria | Dueño |
| Repuestos bajo el mínimo | Inventario | Semanal | Administrador |
| Reclamos por daños al mes | Registro del dueño | Mensual | Dueño |
| Respaldo de la información | Respaldo automático nocturno | Revisión mensual | Administrador |

**Reglas que sostienen la mejora:**
- No se puede entregar un vehículo con repuestos sin confirmar.
- Cada cotización e ingreso tiene un número único y no se duplica.
- Cada rol ve solo lo que le corresponde.

**Mejora continua en marcha: inventario (diciembre 2026)**
Con el sistema ya en uso, se sumaron dos mejoras pedidas en el día a día:
- **Foto de cada producto:** el trabajador reconoce el repuesto a simple vista y evita confundir productos parecidos.
- **Buscador al registrar una compra:** se encuentra el producto escribiendo su código, nombre, marca o categoría, sin recorrer toda la lista.

Cada mejora se probó primero en desarrollo y se publicó solo con la autorización del taller.

![Detalle de un producto con foto](../capturas/11_inventario_foto_producto.png)

**Siguiente ciclo de mejora:** analizar los 3 reclamos aproximados que aún llegan cada mes para encontrar su causa, y sumar indicadores como el tiempo promedio por orden de trabajo.
