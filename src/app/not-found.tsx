'use client';

import Link from 'next/link';
import { Wallet, Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Wallet className="w-10 h-10 text-emerald-500" />
        </div>
        <h1 className="text-6xl font-bold text-slate-50 mb-4">404</h1>
        <p className="text-xl text-slate-400 mb-8">Página no encontrada</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            href="/dashboard" 
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-lg transition-all inline-flex items-center gap-2 justify-center"
          >
            <Home className="w-5 h-5" />
            Ir al Dashboard
          </Link>
          <button 
            onClick={() => window.history.back()}
            className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium rounded-lg transition-all inline-flex items-center gap-2 justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
            Volver atrás
          </button>
        </div>
      </div>
    </div>
  );
}