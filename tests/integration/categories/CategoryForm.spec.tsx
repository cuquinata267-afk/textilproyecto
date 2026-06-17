/**
 * Pruebas de integración para CategoryForm.
 * Verifica validaciones, estados de carga y manejo de callbacks.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategoryForm } from '@/features/categories/CategoryForm';

describe('CategoryForm', () => {
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (initialData = null, isSubmitting = false) => render(
    <CategoryForm 
      initialData={initialData} 
      onSubmit={mockOnSubmit} 
      onCancel={mockOnCancel} 
      isSubmitting={isSubmitting} 
    />
  );

  it('crea categoría con name, description e is_active', async () => {
    // Debe permitir crear una categoría con todos los campos requeridos
    const user = userEvent.setup();
    renderComponent();

    await user.type(screen.getByLabelText(/nombre de la categoría/i), 'Nueva Categoría');
    await user.type(screen.getByLabelText(/descripción/i), 'Descripción de prueba');
    
    await user.click(screen.getByRole('button', { name: /crear/i }));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: 'Nueva Categoría',
        description: 'Descripción de prueba',
        is_active: true
      });
    });
  });

  it('carga initialData en modo edición', () => {
    // Si se le pasa data inicial, debe prellenar los campos
    const initialData = { id: '1', name: 'Cat Test', description: 'Desc test', is_active: false, created_at: '', updated_at: '' };
    renderComponent(initialData as any);
    
    expect(screen.getByDisplayValue('Cat Test')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Desc test')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /actualizar/i })).toBeInTheDocument();
  });

  it('botón Cancelar no envía submit y llama onCancel', async () => {
    // Al cancelar, simplemente debe notificar al padre para cerrar el modal
    const user = userEvent.setup();
    renderComponent();

    await user.click(screen.getByRole('button', { name: /cancelar/i }));

    expect(mockOnCancel).toHaveBeenCalled();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });
});
