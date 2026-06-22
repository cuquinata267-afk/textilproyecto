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

import { supabase } from '@/shared/lib/supabase';

// Hacemos mock de react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ search: '' }),
  };
});

// Mock de useAuth
vi.mock('@/features/auth/useAuth', () => ({
  useAuth: () => ({ session: null, isLoading: false })
}));

// Mock de supabase
vi.mock('@/shared/lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn().mockResolvedValue({ error: null })
    }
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
    renderComponent();
    expect(screen.getByPlaceholderText(/tu@correo.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/••••••••/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ingresar/i })).toBeInTheDocument();
  });

  it('llama al servicio de login con datos válidos', async () => {
    const user = userEvent.setup();
    renderComponent();

    const emailInput = screen.getByPlaceholderText(/tu@correo.com/i);
    const passwordInput = screen.getByPlaceholderText(/••••••••/i);
    const submitBtn = screen.getByRole('button', { name: /ingresar/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitBtn);

    await waitFor(() => {
      expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      });
    });
  });

  it('muestra error con credenciales inválidas', async () => {
    vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({ 
      error: new Error('Credenciales inválidas') as any,
      data: { user: null, session: null }
    });
    
    const user = userEvent.setup();
    renderComponent();

    await user.type(screen.getByPlaceholderText(/tu@correo.com/i), 'wrong@example.com');
    await user.type(screen.getByPlaceholderText(/••••••••/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /ingresar/i }));

    await waitFor(() => {
      expect(screen.getByText('Credenciales inválidas')).toBeInTheDocument();
    });
  });
});
