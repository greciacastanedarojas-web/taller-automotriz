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
- Las hojas de Google dejaron de compartirse con "cualquiera con el enlace".
- Cabeceras de seguridad en el hosting.
- Respaldo automático todas las noches, guardado 30 días, con una restauración probada.
- Verificación en dos pasos en las cuentas principales.
- Revisión mensual: respaldo, usuarios activos, permisos para compartir, alertas de la base de datos y sincronización.

## 5. Fotos de productos
- Se guardan en un almacenamiento **privado**: no tienen una dirección pública.
- Solo las ve quien tiene permiso para consultar el inventario, mediante un enlace temporal que vence en 1 hora.
- Solo puede subirlas quien tiene permiso para crear o editar productos.
- Las fotos no se sobrescriben ni se borran desde la aplicación, y se reducen de tamaño antes de subirlas.

## 6. Privacidad en este repositorio
- Todos los datos de ejemplo son ficticios.
- No se publican claves, direcciones de la base de datos ni IDs de archivos.
- En las capturas, los datos de clientes se reemplazaron por datos de prueba y el correo del taller por "Administrador".
