import { ref, computed, onMounted, onUnmounted } from 'vue';
import type { User } from '@/types/recette';
import api from '@/services/api';

const user = ref<User | null>(null);
let unsubscribeAuth: (() => void) | null = null;

export function useAuth() {
  const estConnecte = computed(() => user.value !== null);

  async function connexion(email: string, mdp: string): Promise<User> {
    const u = await api.connexion(email, mdp);
    user.value = u;
    return u;
  }

  async function inscription(nom: string, email: string, mdp: string): Promise<User> {
    const u = await api.inscription(nom, email, mdp);
    user.value = u;
    return u;
  }

  async function deconnexion(): Promise<void> {
    await api.deconnexion();
    user.value = null;
  }

  // Utiliser onAuthStateChange si disponible (Firebase), sinon charger depuis localStorage
  onMounted(() => {
    if ('onAuthStateChange' in api) {
      unsubscribeAuth = (api as any).onAuthStateChange((u: User | null) => {
        user.value = u;
      });
    } else {
      // Fallback pour API Express
      const STORAGE_KEY = 'auth_user';
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          user.value = JSON.parse(stored);
          api.setToken(user.value?.token || null);
        } catch {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    }
  });

  onUnmounted(() => {
    if (unsubscribeAuth) {
      unsubscribeAuth();
      unsubscribeAuth = null;
    }
  });

  return {
    user,
    estConnecte,
    connexion,
    inscription,
    deconnexion,
  };
}
