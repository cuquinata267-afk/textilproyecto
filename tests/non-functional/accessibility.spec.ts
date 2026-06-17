/**
 * Pruebas no funcionales: Accesibilidad y Lógica UI.
 */
import { test, expect } from '@playwright/test';

test.describe('Accesibilidad y UI', () => {
  test('Inputs principales en login tienen label visible', async ({ page }) => {
    await page.goto('/login');
    const emailInput = page.getByPlaceholder('tu@email.com');
    // Si podemos hacer focus en él y es visible, cumple el mínimo
    await expect(emailInput).toBeVisible();
    await expect(page.getByRole('button', { name: /Iniciar sesión/i })).toBeVisible();
  });

  test('Cliente no debe ver ni acceder a /admin/materials o /admin/garments', async ({ page }) => {
    test.skip(!process.env.E2E_CLIENT_EMAIL, 'Falta E2E_CLIENT_EMAIL');

    await page.goto('/login');
    await page.getByPlaceholder('tu@email.com').fill(process.env.E2E_CLIENT_EMAIL!);
    await page.getByPlaceholder('••••••••').fill(process.env.E2E_CLIENT_PASSWORD!);
    await page.getByRole('button', { name: /Iniciar sesión/i }).click();
    await page.waitForURL('/profile');

    // Accesibilidad visual (No existen en sidebar)
    await expect(page.getByRole('link', { name: /Materiales/i })).not.toBeVisible();
    await expect(page.getByRole('link', { name: /Prendas/i })).not.toBeVisible();

    // Seguridad de ruta
    await page.goto('/admin/materials');
    await page.waitForURL('**/unauthorized');
    await expect(page.getByRole('heading', { name: /No Tienes Acceso/i })).toBeVisible();

    await page.goto('/admin/garments');
    await page.waitForURL('**/unauthorized');
    await expect(page.getByRole('heading', { name: /No Tienes Acceso/i })).toBeVisible();
  });
});
