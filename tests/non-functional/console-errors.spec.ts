/**
 * Pruebas no funcionales: Detección de errores de consola.
 * Garantizan que las páginas principales no contengan excepciones JS en carga.
 */
import { test, expect } from '@playwright/test';

test.describe('Console Errors', () => {
  const checkNoErrors = async (page) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        // Ignoramos errores de red 400 esperados de supabase para el propósito de UI tests
        if (!msg.text().includes('400')) {
          errors.push(msg.text());
        }
      }
    });
    return errors;
  };

  test('/login no debe mostrar errores críticos', async ({ page }) => {
    const errors = await checkNoErrors(page);
    await page.goto('/login');
    // Esperamos a que la red se estabilice
    await page.waitForLoadState('networkidle');
    expect(errors.length).toBe(0);
  });

  test('/catalog no debe mostrar errores críticos', async ({ page }) => {
    test.skip(!process.env.E2E_CLIENT_EMAIL, 'Falta credencial de cliente');
    await page.goto('/login');
    await page.getByPlaceholder('tu@email.com').fill(process.env.E2E_CLIENT_EMAIL!);
    await page.getByPlaceholder('••••••••').fill(process.env.E2E_CLIENT_PASSWORD!);
    await page.getByRole('button', { name: /Iniciar sesión/i }).click();
    await page.waitForURL('/profile');

    const errors = await checkNoErrors(page);
    await page.goto('/catalog');
    await page.waitForLoadState('networkidle');
    expect(errors.length).toBe(0);
  });
});
