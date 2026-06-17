/**
 * Pruebas E2E para gestión de Categorías.
 */
import { test, expect } from '@playwright/test';

test.describe('Categorías CRUD', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!process.env.E2E_SUPERADMIN_EMAIL, 'Falta E2E_SUPERADMIN_EMAIL');
    await page.goto('/login');
    await page.getByPlaceholder('tu@email.com').fill(process.env.E2E_SUPERADMIN_EMAIL!);
    await page.getByPlaceholder('••••••••').fill(process.env.E2E_SUPERADMIN_PASSWORD!);
    await page.getByRole('button', { name: /Iniciar sesión/i }).click();
    await page.waitForURL('/profile');
  });

  test('Superadmin puede crear, editar e inactivar categoría', async ({ page }) => {
    const timestamp = Date.now();
    const catName = `Cat E2E ${timestamp}`;
    
    // Crear
    await page.goto('/admin/categories');
    await page.getByRole('button', { name: /Nueva Categoría/i }).click();
    await page.getByLabel('Nombre de la categoría').fill(catName);
    await page.getByLabel('Descripción').fill('Test E2E desc');
    await page.getByRole('button', { name: /Crear Categoría/i }).click();

    // Validar que se creó (la tabla debe contener el texto)
    await expect(page.getByText(catName)).toBeVisible();

    // Editar
    // Usamos el texto de la categoría para buscar su fila y hacer clic en el botón de editar
    const row = page.getByRole('row', { name: new RegExp(catName) }).first();
    await row.getByRole('button', { name: /Editar/i, exact: false }).click();
    
    await page.getByLabel('Nombre de la categoría').fill(`${catName} Modificada`);
    // Inactivar (toggle o select dependiendo de la implementación UI)
    await page.getByLabel('Activo').click(); // asumiendo que es un select/checkbox
    
    await page.getByRole('button', { name: /Actualizar Categoría/i }).click();

    // Validar actualización
    await expect(page.getByText(`${catName} Modificada`)).toBeVisible();
    await expect(row.getByText(/Inactivo/i)).toBeVisible();
  });
});
