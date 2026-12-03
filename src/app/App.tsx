import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { MiniBagDrawer } from '@/components/common/MiniBagDrawer';
import { ScrollToTop } from '@/components/common/ScrollToTop';
import { ConciergeChatWidget } from '@/components/common/ConciergeChatWidget';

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
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};
