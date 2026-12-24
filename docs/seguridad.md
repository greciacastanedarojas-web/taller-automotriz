# Seguridad

## 1. Acceso
- Solo se entra con correo y contraseña. Sin sesión no se muestra ningún dato.
- Las cuentas las crea el administrador. El rol se asigna solo, a partir de una reserva por correo.

## 2. Permisos con RLS
Los permisos se definen **en la base de datos**, con seguridad por fila (RLS):
- El **Administrador** ve y modifica todo.
- El **Trabajador** no ve Finanzas, Usuarios ni Configuración, y no puede borrar registros.

Se comprobó entrando como Trabajador e intentando leer las tablas restringidas directamente.

## 3. Claves
- La aplicación web usa solo la clave **pública** de la base de datos.
- Cada script de sincronización tiene su propia clave **secreta**, guardada fuera del código.
- Las claves antiguas se revocaron.
- El script de publicación revisa el paquete y **cancela la publicación** si encuentra una clave secreta.

## 4. Otras medidas
- Los archivos en la nube (hojas, fotos y PDF) no se comparten con enlaces públicos: solo acceden las cuentas autorizadas.
- La página web tiene configuradas protecciones de seguridad en el servidor donde está publicada.
- Respaldo automático todas las noches, guardado 30 días, con una restauración probada.
- Verificación en dos pasos en las cuentas principales.
- **Auditoría semanal del administrador:** revisa que el respaldo se haya hecho bien, los usuarios activos, los permisos para compartir, las alertas de la base de datos y la sincronización.

## 5. Fotos de productos
- Se guardan en un almacenamiento **privado**: no tienen una dirección pública.
- Solo las ve quien tiene permiso para consultar el inventario, mediante un enlace temporal que vence en 1 hora.
- Solo puede subirlas quien tiene permiso para crear o editar productos.
- Las fotos no se sobrescriben ni se borran desde la aplicación, y se reducen de tamaño antes de subirlas.

## 6. Privacidad en este repositorio
- Todos los datos de ejemplo son ficticios.
- No se publican credenciales de acceso ni referencias a recursos internos (base de datos y archivos en la nube).
- En las capturas, los datos de clientes se reemplazaron por datos de prueba y el correo del taller por "Administrador".
