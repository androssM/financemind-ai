'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { Wallet, TrendingUp, Target, MessageSquare, ArrowRight, Loader2 } from 'lucide-react';

export default function HomePage() {
  const { user, loading, initializeAuth } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push('/dashboard');
      }
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  const features = [
    {
      icon: TrendingUp,
      title: 'Análisis Inteligente',
      description: 'Visualiza tus finanzas con gráficos inteligentes y recomendaciones personalizadas'
    },
    {
      icon: Target,
      title: 'Metas de Ahorro',
      description: 'Define objetivos financieros y haz seguimiento de tu progreso'
    },
    {
      icon: MessageSquare,
      title: 'Chat IA',
      description: 'Consulta a tu asesor financiero virtual en cualquier momento'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-50">FinanceMind AI</span>
          </div>
          <div className="flex gap-4">
            <a href="/login" className="px-4 py-2 text-slate-300 hover:text-slate-50 transition-colors">
              Iniciar Sesión
            </a>
            <a href="/register" className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors">
              Regístrate Gratis
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl font-bold text-slate-50 mb-6">
              Tu Asesor Financiero
              <span className="text-emerald-400"> Inteligente</span>
            </h1>
            <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
              Controla tus finanzas, alcanza tus metas de ahorro y recibe recomendaciones personalizadas de nuestra IA.
            </p>
            <div className="flex gap-4 justify-center">
              <a href="/register" className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-lg transition-all flex items-center gap-2">
                Comenzar Ahora
                <ArrowRight className="w-5 h-5" />
              </a>
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-slate-800/50">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div key={index} className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-emerald-500/50 transition-colors">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-emerald-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-50 mb-2">{feature.title}</h3>
                    <p className="text-slate-400">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 py-8 px-4">
        <div className="max-w-7xl mx-auto text-center text-slate-500">
          <p>© 2026 FinanceMind AI. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}