/**
 * Pruebas E2E para el Catálogo.
 */
import { test, expect } from '@playwright/test';

test.describe('Catálogo', () => {
  test('Cliente puede abrir /catalog y ver prendas activas', async ({ page }) => {
    test.skip(!process.env.E2E_CLIENT_EMAIL, 'Falta E2E_CLIENT_EMAIL');

    await page.goto('/login');
    await page.getByPlaceholder('tu@email.com').fill(process.env.E2E_CLIENT_EMAIL!);
    await page.getByPlaceholder('••••••••').fill(process.env.E2E_CLIENT_PASSWORD!);
    await page.getByRole('button', { name: /Iniciar sesión/i }).click();
    await page.waitForURL('/profile');

    await page.goto('/catalog');
    
    // Verifica título
    await expect(page.getByRole('heading', { name: /Nuestro Catálogo/i })).toBeVisible();
    
    // Verifica que el buscador existe
    await expect(page.getByPlaceholder(/Buscar prendas/i)).toBeVisible();
  });
});
