import { create } from 'zustand';
import { User } from '@/types';
import { auth, db } from '@/lib/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  User as FirebaseUser 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  initializeAuth: () => void;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  error: null,

  initializeAuth: () => {
    onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            set({ 
              user: {
                uid: firebaseUser.uid,
                email: userData.email,
                displayName: userData.displayName,
                createdAt: userData.createdAt?.toDate() || new Date()
              }, 
              loading: false 
            });
          } else {
            set({ user: null, loading: false });
          }
        } catch (e) {
          console.log('Error fetching user doc:', e);
          set({ user: null, loading: false });
        }
      } else {
        set({ user: null, loading: false });
      }
    });
  },

  register: async (email: string, password: string, displayName: string) => {
    set({ loading: true, error: null });
    try {
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        email,
        displayName,
        createdAt: new Date()
      });
      set({ 
        user: { 
          uid: firebaseUser.uid, 
          email, 
          displayName, 
          createdAt: new Date() 
        }, 
        loading: false 
      });
    } catch (error: unknown) {
      const err = error as Error;
      set({ error: err.message, loading: false });
      throw error;
    }
  },

  login: async (email: string, password: string) => {
    set({ loading: true, error: null });
    try {
      await signInWithEmailAndPassword(auth, email, password);
      set({ loading: false });
    } catch (error: unknown) {
      console.log('Login error:', error);
      const err = error as Error;
      set({ error: err.message, loading: false });
      throw error;
    }
  },

  loginWithGoogle: async () => {
    set({ loading: true, error: null });
    try {
      const provider = new GoogleAuthProvider();
      const { user: firebaseUser } = await signInWithPopup(auth, provider);
      
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', firebaseUser.uid), {
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          createdAt: new Date()
        });
      }
      
      set({ loading: false });
    } catch (error: unknown) {
      const err = error as Error;
      set({ error: err.message, loading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ loading: true });
    await signOut(auth);
    set({ user: null, loading: false });
  }
}));