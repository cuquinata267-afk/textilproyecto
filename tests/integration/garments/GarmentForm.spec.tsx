/**
 * Pruebas de integración para GarmentForm.
 * Validaciones complejas: requerir materiales y default materials.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GarmentForm } from '@/features/garments/GarmentForm';

const categories = [{ id: 'c1', name: 'Cat A', description: null, is_active: true, created_at: '', updated_at: '' }];
const materials = [{ id: 'm1', name: 'Mat A', description: '', base_price_extra: 0, is_active: true, created_at: '', updated_at: '' }];

describe('GarmentForm', () => {
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () => render(
    <GarmentForm 
      initialData={null}
      initialMaterials={[]}
      categories={categories}
      materials={materials}
      onSubmit={mockOnSubmit} 
      onCancel={mockOnCancel} 
      isSubmitting={false} 
    />
  );

  it('exige al menos un material seleccionado', async () => {
    // Si no se marca ningún material, zod debe bloquear el submit
    const user = userEvent.setup();
    renderComponent();

    await user.type(screen.getByLabelText(/nombre/i), 'Camisa Test');
    await user.type(screen.getByLabelText(/precio base/i), '100');
    // Tallas y colores ya tienen default arrays
    
    await user.click(screen.getByRole('button', { name: /crear/i }));

    await waitFor(() => {
      expect(mockOnSubmit).not.toHaveBeenCalled();
      expect(screen.getByText(/debe seleccionar al menos un material/i)).toBeInTheDocument();
    });
  });

  it('rechaza colores no hexadecimales', async () => {
    // Validamos el input de colores
    const user = userEvent.setup();
    renderComponent();

    const colorInput = screen.getByPlaceholderText(/#000000/i);
    await user.type(colorInput, 'red');
    await user.keyboard('{Enter}'); // trigger add color

    await user.type(screen.getByLabelText(/nombre/i), 'Camisa Test');
    
    await user.click(screen.getByRole('button', { name: /crear/i }));

    await waitFor(() => {
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });
});
