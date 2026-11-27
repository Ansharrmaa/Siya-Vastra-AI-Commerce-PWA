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
import { AdminLoginPage } from '@/pages/Admin/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/Admin/AdminDashboardPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Home Page — Luxury E-Commerce Storefront */}
      <Route path="/" element={<HomePage />} />
      <Route path="/customerhome" element={<HomePage />} />

      {/* Cart & Checkout Pages */}
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />

      {/* Admin Routes */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminDashboardPage />} />
      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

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
