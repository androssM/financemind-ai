'use client';

import { ReactNode, useEffect } from 'react';
import { Inter } from 'next/font/google';
import { useAuthStore } from '@/store/useAuthStore';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);
  
  return (
    <html lang="es">
      <body className={inter.className}>
        <div className="min-h-screen bg-slate-900 text-slate-50">
          {children}
        </div>
      </body>
    </html>
  );
}