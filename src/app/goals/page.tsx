'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { useFinanceStore } from '@/store/useFinanceStore';
import { Target, Plus, Trash2, PiggyBank, Loader2 } from 'lucide-react';

export default function GoalsPage() {
  const { user } = useAuthStore();
  const { goals, loading, subscribeToGoals, addGoal, updateGoalProgress, deleteGoal } = useFinanceStore();
  
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [addAmount, setAddAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.uid) {
      const unsub = subscribeToGoals(user.uid);
      return () => unsub();
    }
  }, [user?.uid, subscribeToGoals]);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('=== DEBUG handleCreateGoal ===');
    console.log('user?.uid:', user?.uid);
    console.log('name:', name);
    console.log('targetAmount:', targetAmount);
    console.log('deadline:', deadline);
    
    const amountNum = parseFloat(targetAmount);
    console.log('amountNum:', amountNum);
    
    if (!user?.uid) {
      console.log('ERROR: No user.uid');
      alert('Error: No hay sesión activa');
      return;
    }
    if (!name) {
      console.log('ERROR: No name');
      alert('Error: El nombre es requerido');
      return;
    }
    if (!targetAmount) {
      console.log('ERROR: No targetAmount');
      alert('Error: El monto es requerido');
      return;
    }
    if (!deadline) {
      console.log('ERROR: No deadline');
      alert('Error: La fecha límite es requerida');
      return;
    }
    if (isNaN(amountNum) || amountNum <= 0) {
      console.log('ERROR: Invalid amount');
      alert('El monto debe ser mayor a 0');
      return;
    }
    if (amountNum > 999999999) {
      alert('El monto máximo es 999,999,999');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadlineDate = new Date(deadline + 'T00:00:00');
    console.log('today:', today);
    console.log('deadlineDate:', deadlineDate);
    
    if (deadlineDate < today) {
      alert('La fecha límite debe ser futura');
      return;
    }

    setSubmitting(true);
    try {
      console.log('Calling addGoal...');
      await addGoal(user.uid, {
        name,
        targetAmount: amountNum,
        deadline: deadlineDate
      });
      console.log('addGoal completed');
      setName('');
      setTargetAmount('');
      setDeadline('');
      setShowForm(false);
    } catch (error) {
      console.error('Error creating goal:', error);
      alert('Error al crear la meta: ' + (error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSavings = async (goalId: string) => {
    if (!user?.uid || !addAmount) return;
    await updateGoalProgress(user.uid, goalId, parseFloat(addAmount));
    setAddAmount('');
  };

  const handleDelete = async (goalId: string) => {
    if (!user?.uid) return;
    await deleteGoal(user.uid, goalId);
  };

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-50">Metas de Ahorro</h1>
            <p className="text-slate-400 mt-1">Alcanza tus objetivos financieros</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg flex items-center gap-2 transition-all"
          >
            <Plus className="w-5 h-5" />
            Nueva Meta
          </button>
        </div>

        {showForm && (
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-slate-50 mb-4">Crear Nueva Meta</h2>
            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Nombre de la Meta</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Ej: Vacaciones, Coche nuevo..."
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Monto Objetivo ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="999999999"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Fecha Límite</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  min={(() => {
                    const d = new Date();
                    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                  })()}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <PiggyBank className="w-5 h-5" />}
                  Crear Meta
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : goals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.map((goal) => {
              const progress = (goal.currentAmount / goal.targetAmount) * 100;
              const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              
              return (
                <div key={goal.id} className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                      <Target className="w-6 h-6 text-emerald-400" />
                    </div>
                    <button
                      onClick={() => handleDelete(goal.id)}
                      className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <h3 className="text-lg font-semibold text-slate-50 mb-2">{goal.name}</h3>
                  <p className="text-slate-400 text-sm mb-4">
                    {daysLeft > 0 ? `${daysLeft} días restantes` : 'Meta vencida'}
                  </p>

                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-400">Progreso</span>
                      <span className="text-emerald-400 font-medium">{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-3">
                      <div 
                        className="bg-emerald-500 h-3 rounded-full transition-all duration-500" 
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-slate-400">
                      ${goal.currentAmount.toLocaleString('es-MX')}
                    </span>
                    <span className="text-slate-400">
                      ${goal.targetAmount.toLocaleString('es-MX')}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.01"
                      value={addAmount}
                      onChange={(e) => setAddAmount(e.target.value)}
                      placeholder="Monto"
                      className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-50 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      onClick={() => handleAddSavings(goal.id)}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-all"
                    >
                      Añadir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Target className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-50 mb-2">Sin metas de ahorro</h3>
            <p className="text-slate-400">Crea tu primera meta para comenzar a ahorrar</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}