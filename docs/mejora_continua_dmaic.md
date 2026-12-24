# Mejora continua: el proyecto con DMAIC

Este proyecto se trabajó como una **mejora de procesos** en una microempresa, siguiendo las cinco etapas de DMAIC: Definir, Medir, Analizar, Mejorar y Controlar.

---

## 1. Definir

**Problema:** en UCI Automotriz, el ingreso de vehículos, las cotizaciones y el control del día se hacían en papel y por WhatsApp. Esto tomaba mucho tiempo, los registros se perdían y no había pruebas del estado del vehículo al llegar.

**Voz del cliente** (resumen de lo que pidió el dueño en la entrevista):
- Poder demostrar los daños que el vehículo ya tenía al llegar, para evitar reclamos.
- Saber qué vehículos entran, cuáles están en proceso y cuáles salen.
- Cuadrar los ingresos y el seguimiento del día sin perder una hora o más.

**Objetivo:**
- **Automatizar y agilizar** el ingreso de vehículos, **con registro fotográfico como respaldo ante reclamos**, y las cotizaciones, para que el cliente reciba su informe y su cotización de forma **rápida y formal**.
- Darle al dueño una vista en un solo lugar del estado de los trabajos, el inventario, los clientes y el resultado del mes.

**Alcance:** recepción del vehículo, cotización, seguimiento de órdenes de trabajo y cierre del día.

**SIPOC del proceso**

![SIPOC del proceso del taller](../tableros/mejora_1_sipoc.png)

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

**5 porqués: una causa raíz por cada problema principal**

**A. Cotizaciones e ingresos lentos**
1. ¿Por qué el cliente tardaba en recibir su cotización o su informe de ingreso? → Al trabajador le tomaba de 12 a 20 minutos prepararlos y enviarlos.
2. ¿Por qué tomaba tanto tiempo? → Los datos se escribían a mano y luego se enviaban por WhatsApp al dueño y al cliente.
3. ¿Por qué a mano y por WhatsApp? → No había un formulario ni un formato digital para registrar.
4. ¿Por qué no lo había? → El registro dependía de hojas de papel y del trabajo manual de cada persona.
5. ¿Por qué dependía de eso? → **No existía un proceso estándar y automatizado de registro y envío.** ← causa raíz

**B. Reclamos por daños**
1. ¿Por qué hay reclamos que el taller no puede rechazar? → No hay prueba de que el daño ya existía.
2. ¿Por qué no hay prueba? → No se encuentra la foto del ingreso.
3. ¿Por qué no se encuentra? → Las fotos se enviaban por WhatsApp y se mezclaban o se perdían.
4. ¿Por qué se mezclaban? → La foto no quedaba unida al cliente ni al vehículo.
5. ¿Por qué no quedaba unida? → **No había un proceso estándar de ingreso con registro fotográfico.** ← causa raíz

**C. El dueño sin una vista general del taller**
1. ¿Por qué el cierre del día tomaba 1 hora o más? → El dueño calculaba los ingresos y revisaba el seguimiento a mano.
2. ¿Por qué a mano? → La información estaba repartida en papeles, hojas sueltas y mensajes.
3. ¿Por qué estaba repartida? → Ingresos, cotizaciones, trabajos, inventario y finanzas se registraban cada uno por su lado.
4. ¿Por qué no se unían? → No había un lugar donde se juntaran los datos.
5. ¿Por qué no lo había? → **No existía un sistema central con indicadores.** ← causa raíz

**De la causa raíz al objetivo**

| Causa raíz | Objetivo del proyecto | Situación inicial (medida en el paso 2) |
|---|---|---|
| A. Sin proceso estándar y automatizado de registro y envío | Automatizar y agilizar el ingreso y las cotizaciones | 12 a 20 min por registro |
| B. Sin proceso de ingreso con registro fotográfico | Registro fotográfico como respaldo ante reclamos | aprox. 10 reclamos al mes |
| C. Sin sistema central con indicadores | Vista del dueño en un solo lugar | Cierre del día de 1 hora o más |

*Los resultados después de la mejora se miden en el paso 5 (Controlar).*

---

## 4. Mejorar

La mejora se planteó como una **etapa piloto**, adaptada a los recursos del taller y para que el dueño y los trabajadores se acostumbraran al cambio poco a poco.

| Causa | Mejora implementada |
|---|---|
| Ingreso sin proceso estándar ni fotos | Formulario de ingreso en AppSheet con checklist y fotos unidas al cliente y al vehículo |
| Cotización a mano | Formulario de cotización con PDF y número correlativo (COT-000001) |
| Envío manual al dueño y al cliente | El PDF llega solo al correo del taller y los trabajadores lo reenvían al cliente por correo o WhatsApp |
| Hojas que se pierden | Todos los registros quedan en una base de datos central |
| Sin seguimiento de vehículos | Aplicación web con el estado de cada vehículo, cotización y orden de trabajo |
| Cierre del día manual | Dashboard con ventas, gastos, flujo neto y trabajos del período |
| Inventario y clientes sin control | Módulos de inventario y CRM |

---

## 5. Controlar

**Resultados: antes y después**

| Actividad | Antes | Después |
|---|---|---|
| Cotización lista para el cliente | 20 min | **Menos de 3 min**: el PDF llega solo al correo del taller |
| Informe de ingreso listo para el cliente | 12 a 15 min | **Menos de 3 min**, automático, con fotos |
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
