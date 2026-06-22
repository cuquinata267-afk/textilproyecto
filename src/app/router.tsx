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
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { OrdersPage } from '@/features/orders/OrdersPage'
import { OrderFormPage } from '@/features/orders/OrderFormPage'
import { OrderDetailPage } from '@/features/orders/OrderDetailPage'
import { ReceiptPage } from '@/features/billing/ReceiptPage'
import { BillingSettingsPage } from '@/features/admin/BillingSettingsPage'
import { DiscountSettingsPage } from '@/features/admin/DiscountSettingsPage'
import { ReportsPage } from '@/features/admin/ReportsPage'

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
            path: 'dashboard',
            element: <DashboardPage />,
          },
          {
            path: 'orders',
            element: <OrdersPage />,
          },
          {
            path: 'orders/new',
            element: <OrderFormPage />,
          },
          {
            path: 'orders/:id',
            element: <OrderDetailPage />,
          },
          {
            path: 'orders/:id/receipt',
            element: <ReceiptPage />,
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
              },
              {
                path: 'billing-settings',
                element: <BillingSettingsPage />,
              },
              {
                path: 'discounts',
                element: <DiscountSettingsPage />,
              },
              {
                path: 'reports',
                element: <ReportsPage />,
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
