import { ref, computed } from 'vue';
import type { User } from '@/types/recette';
import api from '@/services/api';

const user = ref<User | null>(null);
let unsubscribeAuth: (() => void) | null = null;

export function useAuth() {
  const estConnecte = computed(() => user.value !== null);

  async function connexion(email: string, mdp: string): Promise<User> {
    const u = await api.connexion(email, mdp);
    user.value = u;
    api.setToken(u.token);
    return u;
  }

  async function inscription(nom: string, email: string, mdp: string): Promise<User> {
    const u = await api.inscription(nom, email, mdp);
    user.value = u;
    api.setToken(u.token);
    return u;
  }

  async function deconnexion(): Promise<void> {
    await api.deconnexion();
    user.value = null;
    api.setToken(null);
  }

  function initAuth() {
    if (unsubscribeAuth) return;
    unsubscribeAuth = api.onAuthStateChange((u: User | null) => {
      user.value = u;
    });
  }

  function cleanupAuth() {
    if (unsubscribeAuth) {
      unsubscribeAuth();
      unsubscribeAuth = null;
    }
  }

  return {
    user,
    estConnecte,
    connexion,
    inscription,
    deconnexion,
    initAuth,
    cleanupAuth,
  };
}
