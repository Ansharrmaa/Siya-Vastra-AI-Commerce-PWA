import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicOnlyRoute } from '@/components/layout/ProtectedRoute';
import { LoginPage } from '@/pages/Login/LoginPage';
import { RegisterPage } from '@/pages/Register/RegisterPage';
import { ForgotPasswordPage } from '@/pages/ForgotPassword/ForgotPasswordPage';
import { VerifyOtpPage } from '@/pages/VerifyOtp/VerifyOtpPage';
import { ResetPasswordPage } from '@/pages/ResetPassword/ResetPasswordPage';
import { HomePage } from '@/pages/Home/HomePage';
import { CartPage } from '@/pages/Cart/CartPage';
import { CheckoutPage } from '@/pages/Checkout/CheckoutPage';
import { OrderConfirmationPage } from '@/pages/Orders/OrderConfirmationPage';
import { OrdersPage } from '@/pages/Orders/OrdersPage';

// Placeholder Admin Dashboard (will be expanded later)
const AdminDashboardPage: React.FC = () => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
      <p className="text-slate-500">Management panel for admin users.</p>
    </div>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Home Page — Luxury E-Commerce Storefront */}
      <Route path="/" element={<HomePage />} />
      <Route path="/customerhome" element={<Navigate to="/" replace />} />

      {/* Cart & Checkout Pages */}
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />

      {/* Admin Dashboard */}
      <Route path="/admin" element={<AdminDashboardPage />} />

      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <RegisterPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicOnlyRoute>
            <ForgotPasswordPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/verify-otp"
        element={
          <PublicOnlyRoute>
            <VerifyOtpPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/reset-password"
        element={
          <PublicOnlyRoute>
            <ResetPasswordPage />
          </PublicOnlyRoute>
        }
      />

      {/* Protected routes redirect to Home Page */}
      <Route path="/dashboard" element={<Navigate to="/" replace />} />
      <Route path="/change-password" element={<Navigate to="/" replace />} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
