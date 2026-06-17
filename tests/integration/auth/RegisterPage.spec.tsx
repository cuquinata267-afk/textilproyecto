/**
 * Pruebas de integración para RegisterPage.
 * Verifica la validación de contraseñas y el envío de metadatos de usuario.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { authService } from '@/features/auth/authService';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

vi.mock('@/features/auth/authService', () => ({
  authService: {
    register: vi.fn(),
  }
}));

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () => render(
    <BrowserRouter>
      <RegisterPage />
    </BrowserRouter>
  );

  it('renderiza campos requeridos', () => {
    // Confirma la visibilidad de todos los inputs necesarios
    renderComponent();
    expect(screen.getByLabelText(/nombre completo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^contraseña$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirmar contraseña/i)).toBeInTheDocument();
  });

  it('rechaza confirm_password distinto', async () => {
    // Si las contraseñas no coinciden, no debe llamar a submit
    const user = userEvent.setup();
    renderComponent();

    await user.type(screen.getByLabelText(/nombre completo/i), 'Juan Perez');
    await user.type(screen.getByLabelText(/correo electrónico/i), 'juan@example.com');
    await user.type(screen.getByLabelText(/^contraseña$/i), 'password123');
    await user.type(screen.getByLabelText(/confirmar contraseña/i), 'password999');
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }));

    await waitFor(() => {
      expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument();
    });
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('envía full_name y phone como metadata', async () => {
    // La metadata de Supabase (raw_user_meta_data) debe estar presente en el payload final
    const user = userEvent.setup();
    renderComponent();

    await user.type(screen.getByLabelText(/nombre completo/i), 'Juan Perez');
    await user.type(screen.getByLabelText(/correo electrónico/i), 'juan@example.com');
    await user.type(screen.getByLabelText(/teléfono/i), '123456789');
    await user.type(screen.getByLabelText(/^contraseña$/i), 'password123');
    await user.type(screen.getByLabelText(/confirmar contraseña/i), 'password123');
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }));

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith(
        'juan@example.com',
        'password123',
        { full_name: 'Juan Perez', phone: '123456789' }
      );
    });
  });
});
