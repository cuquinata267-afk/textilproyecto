# TextilFlow Frontend

Phase 1 of the TextilFlow frontend, built with React, Vite, TypeScript, and Supabase.

## Tech Stack
- React + Vite + TypeScript
- Supabase JS v2
- React Router DOM
- TanStack Query
- React Hook Form + Zod
- Tailwind CSS

## Prerequisites
- Node.js (v18+)
- npm

## Setup & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure Environment Variables:
   Copy `.env.example` to `.env` and fill in your Supabase details:
   ```bash
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

## Detalles de Autenticación y Seguridad (Prototipo Frontend)

Dado que algunas funciones no están disponibles en la versión gratuita de Supabase, en este prototipo inicial se han implementado controles a nivel Frontend:

1. **Límite de Sesión**: Puesto que "Session Timebox" podría no estar disponible, el frontend obliga a caducar la sesión a las 5 horas de haber iniciado, usando `localStorage`.
2. **Bloqueo de Fuerza Bruta**: Tras 3 intentos fallidos de inicio de sesión, el frontend bloqueará temporalmente el correo por 5 minutos mediante `localStorage`. 

> **Aviso de Producción**: Para un entorno de producción real, debes implementar esta seguridad a nivel del backend. Puedes usar "Supabase Auth Hooks", "Edge Functions" de Supabase, o activar las opciones avanzadas si subes de plan (Pro). Nunca confíes solo en validaciones y bloqueos a nivel de frontend porque son fáciles de evadir borrando la memoria caché del navegador.

## Flujo de Usuarios y Roles

1. **Registro Libre (`/register`)**: 
   Cualquier persona puede registrarse en `/register`. Al hacerlo, Supabase y la base de datos se encargarán de crear su perfil público de manera automática.
2. **Rol "client" por Defecto**: 
   A nivel de base de datos se asegura de que cualquier usuario nuevo empiece obligatoriamente con el rol `client`.
5. Escalamiento a Superadmin:
   Para promover el primer superadmin de tu sistema, deberás entrar en el SQL Editor de tu cuenta de Supabase y cambiar el rol manualmente en la tabla `public.profiles`.
   ```sql
   UPDATE public.profiles SET role = 'superadmin' WHERE id = 'el-uuid-del-usuario';
   ```
6. Gestión Administrativa:
   Una vez que hay un `superadmin`, este puede ver todos los registros y asignar los roles adecuados (`admin`, `sales`, `designer`, `production`) y también puede activar o desactivar perfiles. Un perfil desactivado será expulsado del sistema al instante.

## Fase 2: Módulo de Catálogo y Materiales

El módulo de catálogo implementa la gestión de inventario y personalización:

1. **Jerarquía de Entidades:**
   - **Categorías**: Agrupación superior (Ej: Camisetas, Sudaderas).
   - **Materiales**: Materias primas con costo extra opcional, descripción, y cuidados.
   - **Prendas**: Modelos base de productos, vinculados a una categoría.
   - **Garment_Materials**: Una prenda soporta N materiales, donde **solo uno** puede ser asignado como "Principal" (Default).

2. **Control de Acceso (Catálogo):**
   - **`/catalog`**: Solo usuarios autenticados. Todos los roles (incluyendo clientes) pueden explorar el catálogo, ver precios y revisar las descripciones de los materiales. Esta vista es estricta de "Solo Lectura" y filtra de forma segura ocultando cualquier categoría, material o prenda que esté inactiva.
   - **`/admin/categories`, `/admin/materials`, `/admin/garments`**: Rutas protegidas únicamente para `superadmin` y `admin`.

3. **Borrado Lógico:**
   - La plataforma **no elimina** registros físicos en la base de datos para no romper historiales (por ejemplo, futuros pedidos vinculados a una prenda descontinuada). 
   - Se utiliza el estado `is_active` en su lugar. Las entidades inactivas se ocultan instantáneamente de la vista del cliente.

## Pruebas automatizadas

El proyecto incluye una suite exhaustiva de pruebas automáticas para garantizar la estabilidad del software.

### Herramientas Usadas
- **Vitest:** Para pruebas unitarias rápidas. Se prefiere Vitest sobre `jest` o `pytest` debido a su integración nativa y ultrarrápida con el ecosistema de **Vite**.
- **React Testing Library:** Para validar el renderizado y la lógica visual de los componentes en un DOM virtual (`jsdom`).
- **Playwright:** Para pruebas funcionales de extremo a extremo (E2E), interactuando con navegadores reales (Chromium, Firefox, WebKit).
- **Lighthouse CI:** Para medir el rendimiento, mejores prácticas y la accesibilidad.

### Ejecución de las Pruebas

| Tipo de prueba | Herramienta | Comando | Resultado visible |
| :--- | :--- | :--- | :--- |
| Unitarias e Integración | Vitest | `npm run test:unit` | Resultado en terminal |
| Cobertura | Vitest Coverage | `npm run test:coverage` | Reporte visual en `coverage/index.html` |
| E2E / Funcionales | Playwright | `npm run test:e2e` | Reporte visual en `playwright-report/` |
| No funcionales | Lighthouse CI | `npm run test:lhci` | Archivos generados en `.lighthouseci/` |

**Comandos adicionales de E2E:**
- Ejecutar pruebas con interfaz visual: `npm run test:e2e:ui`
- Ver el último reporte de E2E explícitamente: `npm run test:e2e:report`

### Configuración para Pruebas E2E
Las pruebas E2E validan rutas, seguridad y procesos conectándose de manera realista. **Requieren variables de entorno** con usuarios de prueba válidos:
- `E2E_SUPERADMIN_EMAIL` y `E2E_SUPERADMIN_PASSWORD` (Un perfil configurado con rol `superadmin`)
- `E2E_CLIENT_EMAIL` y `E2E_CLIENT_PASSWORD` (Un perfil configurado con rol `client`)

Consulta `tests/e2e/README.md` para detalles específicos sobre cómo provisionar estos usuarios de prueba.
"# textilproyecto" 
