import { create } from 'zustand';
import { Transaction, Goal, ChatMessage } from '@/types';
import { db } from '@/lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc,
  orderBy 
} from 'firebase/firestore';

interface FinanceState {
  transactions: Transaction[];
  goals: Goal[];
  chatHistory: ChatMessage[];
  loading: boolean;
  subscribeToTransactions: (userId: string) => () => void;
  subscribeToGoals: (userId: string) => () => void;
  addTransaction: (userId: string, transaction: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  deleteTransaction: (userId: string, transactionId: string) => Promise<void>;
  addGoal: (userId: string, goal: Omit<Goal, 'id' | 'currentAmount' | 'createdAt'>) => Promise<void>;
  updateGoalProgress: (userId: string, goalId: string, amount: number) => Promise<void>;
  deleteGoal: (userId: string, goalId: string) => Promise<void>;
  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChat: () => void;
}

export const useFinanceStore = create<FinanceState>((set, get) => ({
  transactions: [],
  goals: [],
  chatHistory: [],
  loading: false,

  subscribeToTransactions: (userId: string) => {
    set({ loading: true });
    const q = query(
      collection(db, `users/${userId}/transactions`),
      orderBy('date', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const transactions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date?.toDate() || new Date(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      })) as Transaction[];
      set({ transactions, loading: false });
    });
    return unsubscribe;
  },

  subscribeToGoals: (userId: string) => {
    set({ loading: true });
    const q = query(collection(db, `users/${userId}/goals`), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const goals = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        deadline: doc.data().deadline?.toDate() || new Date(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      })) as Goal[];
      set({ goals, loading: false });
    });
    return unsubscribe;
  },

  addTransaction: async (userId: string, transaction) => {
    await addDoc(collection(db, `users/${userId}/transactions`), {
      ...transaction,
      createdAt: new Date()
    });
  },

  deleteTransaction: async (userId: string, transactionId: string) => {
    await deleteDoc(doc(db, `users/${userId}/transactions`, transactionId));
  },

  addGoal: async (userId: string, goal) => {
    console.log('=== DEBUG addGoal in store ===');
    console.log('userId:', userId);
    console.log('goal:', goal);
    console.log('db:', db);
    console.log('collection path:', `users/${userId}/goals`);
    try {
      const docRef = await addDoc(collection(db, `users/${userId}/goals`), {
        ...goal,
        currentAmount: 0,
        createdAt: new Date()
      });
      console.log('Goal created with ID:', docRef.id);
    } catch (error) {
      console.error('Firestore error creating goal:', error);
      throw error;
    }
  },

  updateGoalProgress: async (userId: string, goalId: string, amount: number) => {
    const goal = get().goals.find(g => g.id === goalId);
    if (goal) {
      await updateDoc(doc(db, `users/${userId}/goals`, goalId), {
        currentAmount: goal.currentAmount + amount
      });
    }
  },

  deleteGoal: async (userId: string, goalId: string) => {
    await deleteDoc(doc(db, `users/${userId}/goals`, goalId));
  },

  addChatMessage: (message) => {
    set(state => ({
      chatHistory: [...state.chatHistory, {
        ...message,
        id: Date.now().toString(),
        timestamp: new Date()
      }]
    }));
  },

  clearChat: () => set({ chatHistory: [] })
}));