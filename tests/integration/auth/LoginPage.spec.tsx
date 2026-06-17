/**
 * Pruebas de integración para LoginPage.
 * Verifica que el formulario de login funciona correctamente y gestiona estados de error.
 */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { LoginPage } from '@/features/auth/LoginPage';
import { authService } from '@/features/auth/authService';

// Hacemos mock de react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ search: '' }),
  };
});

// Hacemos mock del authService
vi.mock('@/features/auth/authService', () => ({
  authService: {
    login: vi.fn(),
  }
}));

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () => render(
    <BrowserRouter>
      <LoginPage />
    </BrowserRouter>
  );

  it('renderiza correo, contraseña y botón', () => {
    // Verifica que los elementos esenciales del DOM estén presentes
    renderComponent();
    expect(screen.getByPlaceholderText(/tu@email.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/••••••••/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeInTheDocument();
  });

  it('llama al servicio de login con datos válidos', async () => {
    // Verifica que el flujo de éxito se ejecute hasta llamar a Supabase
    const user = userEvent.setup();
    renderComponent();

    const emailInput = screen.getByPlaceholderText(/tu@email.com/i);
    const passwordInput = screen.getByPlaceholderText(/••••••••/i);
    const submitBtn = screen.getByRole('button', { name: /iniciar sesión/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitBtn);

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('muestra error con credenciales inválidas', async () => {
    // Simula una falla de red o credencial errónea
    vi.mocked(authService.login).mockRejectedValueOnce(new Error('Credenciales inválidas'));
    
    const user = userEvent.setup();
    renderComponent();

    await user.type(screen.getByPlaceholderText(/tu@email.com/i), 'wrong@example.com');
    await user.type(screen.getByPlaceholderText(/••••••••/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(screen.getByText('Credenciales inválidas')).toBeInTheDocument();
    });
  });
});
