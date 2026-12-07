import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, PublicOnlyRoute } from '@/components/layout/ProtectedRoute';
import { HomePage } from '@/pages/Home/HomePage';

const CollectionsPage = lazy(() =>
  import('@/pages/Collections/CollectionsPage').then((m) => ({ default: m.CollectionsPage }))
);
const ProductDetailPage = lazy(() =>
  import('@/pages/Products/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const HeritageAtlasPage = lazy(() =>
  import('@/pages/Heritage/HeritageAtlasPage').then((m) => ({ default: m.HeritageAtlasPage }))
);
const WishlistPage = lazy(() =>
  import('@/pages/Wishlist/WishlistPage').then((m) => ({ default: m.WishlistPage }))
);
const CartPage = lazy(() =>
  import('@/pages/Cart/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('@/pages/Checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrdersPage = lazy(() =>
  import('@/pages/Orders/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const OrderConfirmationPage = lazy(() =>
  import('@/pages/Orders/OrderConfirmationPage').then((m) => ({
    default: m.OrderConfirmationPage,
  }))
);
const SupportPage = lazy(() =>
  import('@/pages/Support/SupportPage').then((m) => ({ default: m.SupportPage }))
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/Admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const LoginPage = lazy(() =>
  import('@/pages/Login/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/pages/Register/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('@/pages/ForgotPassword/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const VerifyOtpPage = lazy(() =>
  import('@/pages/VerifyOtp/VerifyOtpPage').then((m) => ({ default: m.VerifyOtpPage }))
);
const ResetPasswordPage = lazy(() =>
  import('@/pages/ResetPassword/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const DashboardPage = lazy(() =>
  import('@/pages/Dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ChangePasswordPage = lazy(() =>
  import('@/pages/ChangePassword/ChangePasswordPage').then((m) => ({
    default: m.ChangePasswordPage,
  }))
);

const RouteFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#faf8f6]">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-[#881337] border-t-transparent animate-spin" />
      <span className="text-xs font-semibold tracking-widest uppercase text-[#881337]">
        Loading Siya Vastra Atelier…
      </span>
    </div>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Home Page & Collections — Luxury E-Commerce Storefront */}
        <Route path="/" element={<HomePage />} />
        <Route path="/customerhome" element={<HomePage />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/heritage" element={<HeritageAtlasPage />} />

        {/* Protected Wishlist */}
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <WishlistPage />
            </ProtectedRoute>
          }
        />

        {/* Cart & Checkout Pages */}
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
        <Route
          path="/support"
          element={
            <ProtectedRoute>
              <SupportPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes (Unified login via /login) */}
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />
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

        {/* Protected Member Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <ChangePasswordPage />
            </ProtectedRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};
