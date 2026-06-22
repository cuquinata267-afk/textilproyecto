import React from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '@/features/auth/useAuth'

interface CustomRenderOptions extends RenderOptions {
  initialRoute?: string
  queryClient?: QueryClient
  withAuth?: boolean
}

const defaultQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false, // Don't retry during tests
      staleTime: 0,
    },
  },
})

export const renderWithProviders = (
  ui: React.ReactElement,
  { 
    initialRoute = '/', 
    queryClient = defaultQueryClient,
    withAuth = true,
    ...renderOptions 
  }: CustomRenderOptions = {}
) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => {
    let content = children
    
    // Si la vista necesita contexto de Auth, lo envolvemos
    // (A menudo con mocks de supabase es suficiente, pero AuthProvider inicializa sesión)
    if (withAuth) {
      content = <AuthProvider>{content}</AuthProvider>
    }

    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[initialRoute]}>
          {content}
        </MemoryRouter>
      </QueryClientProvider>
    )
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    queryClient
  }
}
