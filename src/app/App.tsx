import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { MiniBagDrawer } from '@/components/common/MiniBagDrawer';
import { ScrollToTop } from '@/components/common/ScrollToTop';
import { ConciergeChatWidget } from '@/components/common/ConciergeChatWidget';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { PwaInstallBanner } from '@/components/common/PwaInstallBanner';
import { LoginGreetingToast } from '@/components/common/LoginGreetingToast';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <AppRoutes />
            <MiniBagDrawer />
            <ConciergeChatWidget />
            <MobileBottomNav />
            <PwaInstallBanner />
            <LoginGreetingToast />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};
