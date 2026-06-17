/**
 * Pruebas de integración para MaterialForm.
 * Verifica validaciones de precio y descripciones requeridas.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MaterialForm } from '@/features/materials/MaterialForm';

describe('MaterialForm', () => {
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (initialData = null) => render(
    <MaterialForm 
      initialData={initialData} 
      onSubmit={mockOnSubmit} 
      onCancel={mockOnCancel} 
      isSubmitting={false} 
    />
  );

  it('rechaza descripción corta vacía', async () => {
    // La descripción no puede estar completamente vacía si es requerida por schema
    const user = userEvent.setup();
    renderComponent();

    await user.type(screen.getByLabelText(/nombre de material/i), 'Tela prueba');
    await user.clear(screen.getByLabelText(/precio extra/i));
    await user.type(screen.getByLabelText(/precio extra/i), '0');
    // Dejamos descripcion vacia
    await user.click(screen.getByRole('button', { name: /crear/i }));

    await waitFor(() => {
      // Debe haber algún error reportado en pantalla
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  it('actualiza material con datos válidos', async () => {
    // En modo edición debe permitir mandar datos modificados
    const initialData = { id: 'm1', name: 'Tela A', short_description: 'Old', extra_price: 5, is_active: true, created_at: '', updated_at: '' };
    const user = userEvent.setup();
    renderComponent(initialData as any);

    const nameInput = screen.getByLabelText(/nombre de material/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Tela B');

    await user.click(screen.getByRole('button', { name: /actualizar/i }));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(expect.objectContaining({
        name: 'Tela B',
        short_description: 'Old',
        extra_price: 5,
        is_active: true
      }));
    });
  });
});
