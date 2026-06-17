import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Layout } from '@/shared/components/Layout'
import { ProtectedRoute } from '@/shared/components/ProtectedRoute'
import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { UnauthorizedPage } from '@/features/auth/UnauthorizedPage'
import { UsersPage } from '@/features/users/UsersPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { ErrorPage } from '@/shared/components/ErrorPage'
import { CatalogPage } from '@/features/catalog/CatalogPage'
import { CategoriesPage } from '@/features/categories/CategoriesPage'
import { MaterialsPage } from '@/features/materials/MaterialsPage'
import { GarmentsPage } from '@/features/garments/GarmentsPage'

export const router = createBrowserRouter([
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
            index: true,
            element: <Navigate to="/catalog" replace />, // Default redirect to catalog now
          },
          {
            path: 'catalog',
            element: <CatalogPage />,
          },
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
