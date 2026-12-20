# Arquitectura de la solución

## 1. Propósito
Este documento describe cómo está construido el sistema: sus piezas, cómo viajan los datos y dónde va cada cosa.

## 2. Componentes

### AppSheet + Google Sheets
Son la herramienta de captura en el taller. Los trabajadores registran desde el celular:
- **Ingresos de vehículos:** kilometraje, motivo, estado del tablero, testigos, parabrisas, carrocería, lunas y espejos, observaciones y foto.
- **Cotizaciones:** servicios y repuestos, con o sin IGV.

### Google Apps Script
Son los scripts que leen cada registro nuevo o modificado y lo envían a Supabase **según su ID**. Así, si se reenvía un registro, se actualiza en lugar de duplicarse. Cada script tiene su propia clave, guardada en sus propiedades y no en el código.

### Supabase
- **PostgreSQL:** las tablas del negocio.
- **Auth:** el inicio de sesión con correo y contraseña.
- **RLS:** reglas que deciden qué filas puede leer o modificar cada rol.

### Aplicación web (Vite + React + TypeScript)
Es la interfaz de gestión. Usa `react-router-dom` para moverse entre los módulos y **solo la clave pública** de Supabase.

### Vercel
Publica la aplicación ya compilada. Tiene cabeceras de seguridad configuradas.

### Hoja de Finanzas
Es la hoja de Google que el negocio ya usaba para ventas, compras y gastos. El módulo Finanzas la **lee en vivo** y arma el resumen mensual.

## 3. Flujo de datos

![Flujo de datos](../diagramas/02_flujo_de_datos.png)

## 4. Flujo del taller

![Flujo del taller](../diagramas/03_flujo_del_taller.png)

## 5. Organización del código

```text
src/
├── pages/    → una pantalla por archivo (por ejemplo, LoginPage.tsx o UsuariosPage.tsx)
├── lib/      → lógica de cada módulo (finanzas.ts, crm.ts…), separada para poder probarla
├── hooks/    → lógica compartida, como la sesión del usuario (useAuth.tsx)
└── utils/    → funciones pequeñas reutilizables
tests/        → pruebas automáticas con Vitest
```

## 6. Límites conocidos
- La captura depende de AppSheet: si falla la sincronización, el registro queda en la hoja hasta el siguiente envío.
- Finanzas depende de que la hoja de origen mantenga sus columnas.
- Las cuentas de usuario las crea el administrador. Todavía no hay pantallas para cambiar ni recuperar la contraseña.
