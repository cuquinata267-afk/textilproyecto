# Pruebas End-to-End (E2E) con Playwright

Las pruebas E2E validan que la interfaz se comunica correctamente con el entorno de Supabase real, verificando flujos enteros de usuario.

## Requisitos Previos

Para ejecutar estas pruebas necesitas suministrar credenciales válidas a través de variables de entorno, y el backend (Supabase) debe estar corriendo y tener los siguientes usuarios registrados y configurados:

### Usuarios Requeridos

1. **Superadmin**
   - Correo: Provisto por `E2E_SUPERADMIN_EMAIL`
   - Contraseña: Provista por `E2E_SUPERADMIN_PASSWORD`
   - Rol (`public.profiles.role`): `superadmin`

2. **Client**
   - Correo: Provisto por `E2E_CLIENT_EMAIL`
   - Contraseña: Provista por `E2E_CLIENT_PASSWORD`
   - Rol (`public.profiles.role`): `client`

### Datos Mínimos (Opcional pero Recomendado)
Las pruebas crearán datos con timestamp para no colisionar, por ejemplo: `Categoría E2E 1234567`.
No eliminarán los datos automáticamente (soft delete se usará donde aplique).

## Cómo Ejecutar

Asegúrate de que Vite esté en ejecución o permite que Playwright lo inicie por ti (`npm run test:e2e`).

```bash
# Variables de ejemplo (Windows PowerShell)
$env:E2E_SUPERADMIN_EMAIL="admin@textilflow.com"
$env:E2E_SUPERADMIN_PASSWORD="superpassword"
$env:E2E_CLIENT_EMAIL="client@textilflow.com"
$env:E2E_CLIENT_PASSWORD="clientpassword"

# Ejecutar las pruebas
npm run test:e2e

# Ejecutar con interfaz gráfica (recomendado para debug)
npm run test:e2e:ui

# Ver reporte de la última ejecución
npm run test:e2e:report
```
