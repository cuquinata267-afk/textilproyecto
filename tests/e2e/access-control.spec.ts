/**
 * Pruebas E2E para el Control de Acceso basado en Roles (RBAC).
 */
import { test, expect } from '@playwright/test';

test.describe('Control de Acceso y Roles', () => {
  test('Superadmin ve menú Usuarios y admin', async ({ page }) => {
    test.skip(!process.env.E2E_SUPERADMIN_EMAIL, 'Credenciales admin no definidas');

    await page.goto('/login');
    await page.getByPlaceholder('tu@email.com').fill(process.env.E2E_SUPERADMIN_EMAIL!);
    await page.getByPlaceholder('••••••••').fill(process.env.E2E_SUPERADMIN_PASSWORD!);
    await page.getByRole('button', { name: /Iniciar sesión/i }).click();

    await page.waitForURL('/profile');
    
    // Sidebar debe mostrar opciones de admin
    await expect(page.getByRole('link', { name: /Usuarios/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Categorías/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /Materiales/i })).toBeVisible();
  });

  test('Cliente no ve menú Usuarios y es rebotado', async ({ page }) => {
    test.skip(!process.env.E2E_CLIENT_EMAIL, 'Credenciales cliente no definidas');

    await page.goto('/login');
    await page.getByPlaceholder('tu@email.com').fill(process.env.E2E_CLIENT_EMAIL!);
    await page.getByPlaceholder('••••••••').fill(process.env.E2E_CLIENT_PASSWORD!);
    await page.getByRole('button', { name: /Iniciar sesión/i }).click();

    await page.waitForURL('/profile');
    
    // Sidebar NO debe mostrar opciones de admin
    await expect(page.getByRole('link', { name: /Usuarios/i })).not.toBeVisible();

    // Si fuerza la URL
    await page.goto('/admin/users');
    await page.waitForURL('**/unauthorized');
    await expect(page.getByText('No Tienes Acceso')).toBeVisible();
  });
});
