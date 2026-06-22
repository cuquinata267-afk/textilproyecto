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

## Fase 2.5: Landing Page y Catálogo Visual (Cliente)

Para mejorar la experiencia pública y de clientes, se ha renovado la sección orientada al consumidor:

1. **Rutas Clave:**
   - **`/` (Landing Page)**: Una página 100% pública y rápida. Muestra la propuesta de valor, cómo funciona TextilFlow y ofrece accesos directos ("Ver catálogo", "Iniciar sesión", "Crear cuenta"). Incluye una previsualización de catálogo con fines de demostración que no requiere consultas al servidor.
   - **`/catalog` (Catálogo de Clientes)**: Requiere autenticación. Rediseñada como una galería de e-commerce limpia. Permite buscar por nombre y filtrar por categoría activa. Solo se muestran prendas activas.
   - **`/catalog/:id` (Detalle de Prenda)**: Requiere autenticación. Vista detallada de la prenda. Muestra tallas, paleta de colores base, y las descripciones largas e información de cuidado de cada material disponible.

2. **Borrado Lógico y Seguridad:**
   - La plataforma **no elimina** registros físicos en la base de datos para no romper historiales (por ejemplo, futuros pedidos vinculados a una prenda descontinuada). 
   - Se utiliza el estado `is_active` en su lugar. Las entidades inactivas se ocultan instantáneamente de la vista del cliente.
   - `/admin/categories`, `/admin/materials`, `/admin/garments`: Rutas protegidas únicamente para roles administrativos.

3. **Botón "Hacer pedido":**
   - Visible en `/catalog/:id`. Actualmente se encuentra *preparado visualmente*, mostrando una modal informativa. La lógica completa de órdenes de producción será implementada en la próxima fase.

4. **Cómo Probar el Catálogo:**
   - Navega a `/` sin iniciar sesión.
   - Inicia sesión y ve a `/catalog`.
   - Verifica que las prendas desactivadas en el panel de administrador desaparezcan en tiempo real de la vista del cliente.
   - Ejecuta `npm run test:unit` para validar la lógica del Catálogo y colores.

## Pruebas automatizadas sin E2E

El proyecto incluye una suite exhaustiva de pruebas automáticas para garantizar la estabilidad del software utilizando Vitest y React Testing Library.

* **Se usan Vitest, React Testing Library, jest-axe y coverage.**
* **No se implementan pruebas E2E en esta fase.** (Playwright queda reservado para futuras fases).
* **Unitarias:** validan funciones, schemas y lógica aislada sin dependencias externas.
* **Integración:** valida formularios y componentes usando mocks (como `supabaseMock`).
* **No funcionales:** validan accesibilidad (axe), UI y estabilidad básica.
* **No se usa Supabase real.** Todas las llamadas a base de datos están simuladas localmente.

### Comandos de Pruebas

| Tipo | Herramienta | Comando | Resultado |
| :--- | :--- | :--- | :--- |
| Unitarias | Vitest | `npm run test:unit` | Terminal |
| Integración | Vitest + RTL | `npm run test:integration` | Terminal |
| No funcionales | Vitest + jest-axe | `npm run test:nonfunctional` | Terminal |
| Cobertura | Vitest Coverage | `npm run test:coverage` | `coverage/index.html` |
| Todas | Scripts npm | `npm run test:all` | Terminal |

Para ejecutar todas las pruebas a la vez y asegurar el funcionamiento sin E2E, simplemente ejecuta:
```bash
npm run test:all
```

## Fase 3: Pricing, Facturación y Reportes

Esta fase añade lógica robusta de cálculo de precios, descuentos por volumen, generación de recibos/proformas, configuración de la empresa y reportes gerenciales.

### Actualización de la Base de Datos (Importante)
Las nuevas tablas y columnas requeridas para esta fase **no se crean automáticamente**. Debes aplicar manualmente el archivo de migración en la base de datos:

1. Ve a la consola de Supabase > SQL Editor.
2. Abre o copia el contenido del archivo `phase_pricing_migration.sql` ubicado en la raíz del proyecto.
3. Haz clic en "Run" para aplicar los cambios a las tablas `orders`, `order_items`, y crear las tablas `discount_tiers`, `billing_settings` y `order_documents` con sus respectivas políticas de seguridad (RLS).

### Características Principales:
- **Lógica de Precios Avanzada**: El precio base se toma de la prenda, sumando el costo extra del material.
- **Descuentos por Volumen**: La cantidad de prendas aplica automáticamente a escalas de descuentos preconfiguradas.
- **Configuración de Facturación**: Permite configurar el nombre, NIT, dirección, etc. para la empresa.
- **Recibos y Proformas**: Genera documentos imprimibles de los pedidos. **Importante:** Estos documentos llevan la advertencia *"Documento no válido como factura fiscal. Prototipo académico."* ya que el sistema no está integrado actualmente con el SIAT.
- **Reportes Administrativos**: Incluye dashboards sobre ventas, descuentos e impuestos generados.

### Rutas Añadidas:
- `/admin/discounts`: Gestión de escalas de descuento por volumen.
- `/admin/billing-settings`: Configuración de datos de la empresa.
- `/admin/reports`: Reportes de ventas y desempeño.
- `/orders/:id/receipt`: Vista imprimible del recibo para un pedido específico.

"# textilproyecto"
