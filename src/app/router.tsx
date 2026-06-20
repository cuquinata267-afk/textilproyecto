import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Layout } from '@/shared/components/Layout'
import { PublicLayout } from '@/shared/components/PublicLayout'
import { ProtectedRoute } from '@/shared/components/ProtectedRoute'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { UnauthorizedPage } from '@/features/auth/UnauthorizedPage'
import { UsersPage } from '@/features/users/UsersPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { ErrorPage } from '@/shared/components/ErrorPage'
import { LandingPage } from '@/features/landing/LandingPage'
import { CatalogPage } from '@/features/catalog/CatalogPage'
import { CatalogDetailPage } from '@/features/catalog/CatalogDetailPage'
import { CategoriesPage } from '@/features/categories/CategoriesPage'
import { MaterialsPage } from '@/features/materials/MaterialsPage'
import { GarmentsPage } from '@/features/garments/GarmentsPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
    errorElement: <ErrorPage />,
  },
  {
    element: <PublicLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/catalog',
        element: <CatalogPage />,
      },
      {
        path: '/catalog/:id',
        element: <CatalogDetailPage />,
      }
    ]
  },
  {
    path: '/login',
    element: <LoginPage />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/unauthorized',
    element: <UnauthorizedPage />,
    errorElement: <ErrorPage />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: <Layout />,
        errorElement: <ErrorPage />,
        children: [
          {
            path: 'profile',
            element: <ProfilePage />,
          },
          {
            path: 'settings',
            element: <SettingsPage />,
          },
          {
            path: 'admin',
            element: <ProtectedRoute allowedRoles={['superadmin', 'admin']} />,
            children: [
              {
                path: 'categories',
                element: <CategoriesPage />,
              },
              {
                path: 'materials',
                element: <MaterialsPage />,
              },
              {
                path: 'garments',
                element: <GarmentsPage />,
              }
            ]
          },
          {
            path: 'admin/users',
            element: <ProtectedRoute allowedRoles={['superadmin']} />,
            children: [
              {
                index: true,
                element: <UsersPage />,
              }
            ]
          }
        ]
      }
    ]
  }
])
