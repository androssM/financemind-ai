'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import ConfirmDialog from '@/components/ConfirmDialog';
import { useAuthStore } from '@/store/useAuthStore';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Plus, Trash2, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';

const categories = {
  income: [
    { value: 'salary', label: 'Salario' },
    { value: 'bonus', label: 'Bonificación' },
    { value: 'investment', label: 'Inversión' },
    { value: 'other_income', label: 'Otros' }
  ],
  expense: [
    { value: 'food', label: 'Alimentación' },
    { value: 'transport', label: 'Transporte' },
    { value: 'entertainment', label: 'Entretenimiento' },
    { value: 'utilities', label: 'Servicios' },
    { value: 'shopping', label: 'Compras' },
    { value: 'health', label: 'Salud' },
    { value: 'other', label: 'Otros' }
  ]
};

export default function TransactionsPage() {
  const { user } = useAuthStore();
  const { transactions, loading, subscribeToTransactions, addTransaction, deleteTransaction } = useFinanceStore();
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; transactionId: string | null }>({ open: false, transactionId: null });

  useEffect(() => {
    if (user?.uid) {
      const unsub = subscribeToTransactions(user.uid);
      return () => unsub();
    }
  }, [user?.uid, subscribeToTransactions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(amount);
    if (!user?.uid || !amount || !description || amountNum <= 0) return;
    if (amountNum > 999999999) {
      alert('El monto máximo es 999,999,999');
      return;
    }

    setSubmitting(true);
    try {
      await addTransaction(user.uid, {
        type,
        amount: amountNum,
        category,
        description,
        date: new Date()
      });
      setAmount('');
      setDescription('');
      setCategory(type === 'expense' ? 'food' : 'salary');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (transactionId: string) => {
    if (!user?.uid) return;
    setDeleteConfirm({ open: true, transactionId });
  };

  const confirmDelete = async () => {
    if (!user?.uid || !deleteConfirm.transactionId) return;
    await deleteTransaction(user.uid, deleteConfirm.transactionId);
    setDeleteConfirm({ open: false, transactionId: null });
  };

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-50">Transacciones</h1>
          <p className="text-slate-400 mt-1">Gestiona tus ingresos y gastos</p>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-50 mb-4">Agregar Transacción</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => { setType('income'); setCategory('salary'); }}
                className={`flex-1 py-3 rounded-lg font-medium transition-all ${
                  type === 'income' 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                }`}
              >
                <TrendingUp className="w-5 h-5 inline-block mr-2" />
                Ingreso
              </button>
              <button
                type="button"
                onClick={() => { setType('expense'); setCategory('food'); }}
                className={`flex-1 py-3 rounded-lg font-medium transition-all ${
                  type === 'expense' 
                    ? 'bg-red-500 text-white' 
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                }`}
              >
                <TrendingDown className="w-5 h-5 inline-block mr-2" />
                Gasto
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Monto</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="999999999"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="0.00"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Categoría</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {categories[type].map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Descripción</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Ej: Supermercado, Nómina..."
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
              Agregar Transacción
            </button>
          </form>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-50 mb-4">Historial de Transacciones</h2>
          
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
            </div>
          ) : transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.map((t) => (
                <div key={t.id} className="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${t.type === 'income' ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
                      {t.type === 'income' ? (
                        <TrendingUp className="w-6 h-6 text-emerald-400" />
                      ) : (
                        <TrendingDown className="w-6 h-6 text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-slate-50 font-medium">{t.description}</p>
                      <p className="text-slate-400 text-sm">
                        {categories[t.type].find(c => c.value === t.category)?.label || t.category}
                        {' • '}
                        {t.date.toLocaleDateString('es-MX')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-lg font-mono font-semibold ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </span>
                    <button
                      onClick={() => handleDelete(t.id)}
                      className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              No hay transacciones registradas
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteConfirm.open}
        title="Eliminar transacción"
        message="¿Estás seguro de que deseas eliminar esta transacción? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteConfirm({ open: false, transactionId: null })}
      />
    </DashboardLayout>
  );
}