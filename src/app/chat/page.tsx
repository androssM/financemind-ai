'use client';

import { useState, useRef, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuthStore } from '@/store/useAuthStore';
import { useFinanceStore } from '@/store/useFinanceStore';
import { MessageCircle, Send, Sparkles, Loader2, Trash2 } from 'lucide-react';

const financialAdvice = [
  {
    keywords: ['ahorrar', 'ahorro', 'ahorra'],
    response: "Para maximizar tus ahorros, te recomiendo: 1) Establece un presupuesto mensual y guarda al menos el 20% de tus ingresos. 2) Usa la regla 50/30/20: 50% necesidades, 30% deseos, 20% ahorros. 3) Considera automatizar tus transferencias a una cuenta de ahorro."
  },
  {
    keywords: ['gasto', 'gastos', 'gastando'],
    response: "Para控制 mejor tus gastos, te sugiero: 1) Categoriza tus gastos y identifica dónde puedes reducir. 2) Evita compras impulsivas usando la regla de espera 24h. 3) Revisa tus suscripciones mensuales y cancela las que no uses."
  },
  {
    keywords: ['inversión', 'invertir', 'inversion'],
    response: "Antes de invertir, considera: 1) Establece un fondo de emergencia de 3-6 meses de gastos. 2) Conoce tu tolerancia al riesgo. 3) Diversifica tu portafolio. 4) Para principiantes, los fondos indexados son una buena opción de bajo costo."
  },
  {
    keywords: ['presupuesto', 'presupuestar'],
    response: "Para crear un presupuesto efectivo: 1) Calcula tus ingresos mensuales netos. 2) Lista todos tus gastos fijos y variables. 3) Asigna categorías con montos específicos. 4) Usa la aplicación para hacer seguimiento y ajustar según sea necesario."
  },
  {
    keywords: ['deuda', 'deudas', 'préstamo'],
    response: "Para manejar deudas: 1) Prioriza pagar deudas con intereses altos primero (método bola de nieve o avalancha). 2) Evita acumular más deuda. 3) Considera consolidar deudas si tienes múltiples con intereses altos. 4) Negocia mejores condiciones con tus acreedores."
  },
  {
    keywords: ['meta', 'objetivo', 'meta financiera'],
    response: "Para alcanzar tus metas financieras: 1) Define metas específicas y medibles. 2) Calcula cuánto necesitas y en qué tiempo. 3) Divide la meta en partes más pequeñas. 4) Haz seguimiento regular y celebra los avances."
  }
];

const defaultResponses = [
  "Entiendo. Para darte mejores consejos, ¿podrías darme más detalles sobre tu situación financiera actual?",
  "Interesante pregunta. Necesito saber más sobre tus ingresos y gastos para poder ayudarte mejor.",
  "¡Buena pregunta! Te recomiendo revisar tu dashboard para ver tu estado financiero actual y así darte advice más personalizado.",
  "Para darte el mejor consejo, necesito entender mejor tu situación. ¿Cuánto gastas mensualmente en tus principales categorías?"
];

function getAIResponse(userMessage: string): string {
  const lowerMessage = userMessage.toLowerCase();
  
  for (const advice of financialAdvice) {
    if (advice.keywords.some(keyword => lowerMessage.includes(keyword))) {
      return advice.response;
    }
  }
  
  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

export default function ChatPage() {
  const { user } = useAuthStore();
  const { transactions, chatHistory, subscribeToTransactions, addChatMessage, clearChat } = useFinanceStore();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user?.uid) {
      const unsub = subscribeToTransactions(user.uid);
      return () => unsub();
    }
  }, [user?.uid, subscribeToTransactions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!input.trim() || sending) return;

    const userMessage = input.trim();
    
    addChatMessage({ role: 'user', content: userMessage });
    
    setInput('');
    setSending(true);

    setTimeout(() => {
      const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      let response = getAIResponse(userMessage);
      
      if (totalIncome > 0 || totalExpenses > 0) {
        const balance = totalIncome - totalExpenses;
        response += `\n\n📊 Según tus datos actuales: Ingresos: $${totalIncome.toLocaleString('es-MX')} | Gastos: $${totalExpenses.toLocaleString('es-MX')} | Balance: $${balance.toLocaleString('es-MX')}`;
      }

      addChatMessage({ role: 'assistant', content: response });
      setSending(false);
    }, 1000);
  };

  const handleClearChat = () => {
    clearChat();
  };

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-50">Chat IA</h1>
            <p className="text-slate-400 mt-1">Tu asesor financiero inteligente</p>
          </div>
          {chatHistory.length > 0 && (
            <button
              onClick={handleClearChat}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-all"
            >
              <Trash2 className="w-4 h-4" />
              Limpiar Chat
            </button>
          )}
        </div>

        <div className="flex-1 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-50 mb-2">¡Hola! Soy tu asesor financiero IA</h3>
                <p className="text-slate-400 max-w-md">
                  Puedo ayudarte con consejos sobre ahorro, inversión, presupuesto y más. 
                  ¡Escríbeme tu pregunta!
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {['¿Cómo puedo ahorrar más?', 'Dime sobre inversiones', 'Ayúdame con mi presupuesto'].map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => { setInput(prompt); }}
                      className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm rounded-full transition-all"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] p-4 rounded-xl ${
                      msg.role === 'user'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-700 text-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {msg.role === 'assistant' && (
                        <Sparkles className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                      )}
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-slate-700 p-4 rounded-xl">
                  <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-slate-700">
            <form
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex gap-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Escribe tu pregunta..."
                className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                disabled={sending}
              />
              <button
                type="submit"
                disabled={!input.trim() || sending}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {sending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}