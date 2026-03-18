'use client';

import { useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { useFinanceStore } from '@/store/useFinanceStore';
import { TrendingUp, TrendingDown, Wallet, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';

const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#3B82F6'];

const categoryLabels: Record<string, string> = {
  salary: 'Salario',
  bonus: 'Bonificación',
  investment: 'Inversión',
  food: 'Alimentación',
  transport: 'Transporte',
  entertainment: 'Entretenimiento',
  utilities: 'Servicios',
  shopping: 'Compras',
  health: 'Salud',
  other: 'Otros'
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { transactions, goals, subscribeToTransactions, subscribeToGoals, loading } = useFinanceStore();

  useEffect(() => {
    if (user?.uid) {
      const unsubTransactions = subscribeToTransactions(user.uid);
      const unsubGoals = subscribeToGoals(user.uid);
      return () => {
        unsubTransactions();
        unsubGoals();
      };
    }
  }, [user?.uid, subscribeToTransactions, subscribeToGoals]);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  const expensesByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const pieData = Object.entries(expensesByCategory).map(([category, amount]) => ({
    name: categoryLabels[category] || category,
    value: amount
  }));

  const recentTransactions = transactions.slice(0, 5);

  const unusualTransactions = transactions.filter(t => {
    if (t.type !== 'expense') return false;
    const categoryTotal = transactions
      .filter(x => x.type === 'expense' && x.category === t.category)
      .reduce((sum, x) => sum + x.amount, 0);
    const categoryCount = transactions.filter(x => x.type === 'expense' && x.category === t.category).length;
    const avg = categoryTotal / categoryCount;
    return t.amount > avg * 2;
  });

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-50">Dashboard</h1>
          <p className="text-slate-400 mt-1">Bienvenido de nuevo, {user.displayName || 'Usuario'}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-sm">Balance Total</span>
              <Wallet className="w-5 h-5 text-emerald-400" />
            </div>
            <p className={`text-2xl font-bold font-mono ${balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              ${balance.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-sm">Ingresos</span>
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-2xl font-bold font-mono text-emerald-400">
              ${totalIncome.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-sm">Gastos</span>
              <TrendingDown className="w-5 h-5 text-red-400" />
            </div>
            <p className="text-2xl font-bold font-mono text-red-400">
              ${totalExpenses.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {unusualTransactions.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <span className="text-amber-400 font-semibold">Alertas de Gastos Inusuales</span>
            </div>
            <p className="text-slate-300 text-sm">
              Se han detectado {unusualTransactions.length} gastos superiores al promedio de su categoría.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-slate-50 mb-4">Gastos por Categoría</h2>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #475569', borderRadius: '8px' }}
                    labelStyle={{ color: '#F8FAFC' }}
                    formatter={(value) => [`$${Number(value).toLocaleString('es-MX')}`, 'Monto']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500">
                No hay gastos registrados
              </div>
            )}
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-slate-50 mb-4">Transacciones Recientes</h2>
            {recentTransactions.length > 0 ? (
              <div className="space-y-3">
                {recentTransactions.map((t) => (
                  <div key={t.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${t.type === 'income' ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
                        {t.type === 'income' ? (
                          <TrendingUp className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-red-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-slate-50 font-medium">{t.description}</p>
                        <p className="text-slate-400 text-sm">{categoryLabels[t.category] || t.category}</p>
                      </div>
                    </div>
                    <span className={`font-mono font-semibold ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString('es-MX')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-500">
                No hay transacciones
              </div>
            )}
          </div>
        </div>

        {goals.length > 0 && (
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-slate-50 mb-4">Progreso de Metas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {goals.map((goal) => {
                const progress = (goal.currentAmount / goal.targetAmount) * 100;
                return (
                  <div key={goal.id} className="p-4 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-50 font-medium">{goal.name}</span>
                      <span className="text-emerald-400 font-mono text-sm">{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-600 rounded-full h-2 mb-2">
                      <div 
                        className="bg-emerald-500 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">${goal.currentAmount.toLocaleString('es-MX')}</span>
                      <span className="text-slate-400">${goal.targetAmount.toLocaleString('es-MX')}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}