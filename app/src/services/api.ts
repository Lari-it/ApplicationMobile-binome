/*
- Tous les appels à l'API passent par ce fichier.
- Les pages n'utilisent jamais fetch() directement.
 */
import type { Categorie, Commande, NouvelleCommande, Plat } from '@/types/gargote';
import type { Recette, NouvelleRecette, User, UserProfile, UserRole } from '@/types/recette';
import firebaseService from './firebase';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

let authToken: string | null = null;

// [MODIFIÉ] Classe dédiée remplaçant l'Error générique enrichie dynamiquement
export class ErreurApi extends Error {
  constructor(
    message: string,
    public statut: number,
    public details: Record<string, string> = {},
  ) {
    super(message);
  }
}

/**
- Envoie une requête et renvoie le JSON de la réponse.
- En cas de code HTTP d'erreur (4xx, 5xx), lève une ErreurApi qui contient
- le statut et le corps de la réponse (message, erreurs...).
 */
// [MODIFIÉ] Fonction générique <T>, options typées en RequestInit et retour typé Promise<T>
async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  const headers: HeadersInit = {};
  
  // Ajouter Content-Type sauf pour FormData (le navigateur le fait automatiquement avec boundary)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  
  // Ajouter le token d'authentification si disponible
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const reponse = await fetch(BASE_URL + chemin, {
    headers,
    ...options,
  });

  const donnees = reponse.status === 204 ? null : await reponse.json();

  if (!reponse.ok) {
    // [MODIFIÉ] Levée d'une instance ErreurApi avec statut et détails
    throw new ErreurApi(
      donnees?.message ?? `Erreur HTTP ${reponse.status}`,
      reponse.status,
      donnees?.erreurs ?? {},
    );
  }
  // [MODIFIÉ] Typage explicite du résultat vers le paramètre générique T
  return donnees as T;
}

export default {
  // [MODIFIÉ] Retour typé Promise<Categorie[]>
  getCategories(): Promise<Categorie[]> {
    return requete<Categorie[]>('/categories');
  },

  // [MODIFIÉ] Paramètre categorieId typé et retour typé Promise<Plat[]>
  getPlats(categorieId?: number | string | null): Promise<Plat[]> {
    // Si categorieId est fourni et différent de "toutes", on ajoute le paramètre à l'URL
    const query = (categorieId && categorieId !== 'toutes') ? `?categorie=${categorieId}` : '';
    return requete<Plat[]>(`/plats${query}`);
  },

  // [MODIFIÉ] Paramètre id typé et retour typé Promise<Plat>
  getPlat(id: number | string): Promise<Plat> {
    return requete<Plat>(`/plats/${id}`);
  },

  // --- NOUVEAUTés FICHE 04 ---
  // [MODIFIÉ] Paramètre commande typé NouvelleCommande et retour typé Promise<Commande>
  creerCommande(commande: NouvelleCommande): Promise<Commande> {
    return requete<Commande>('/commandes', {
      method: 'POST',
      body: JSON.stringify(commande),
    });
  },

  // [MODIFIÉ] Retour typé Promise<Commande[]>
  getCommandes(): Promise<Commande[]> {
    return requete<Commande[]>('/commandes');
  },

  // --- Fonctions Authentification ---
  setToken(token: string | null): void {
    authToken = token;
    firebaseService.setToken(token);
  },

  inscription(nom: string, email: string, mdp: string): Promise<User> {
    return firebaseService.inscription(nom, email, mdp);
  },

  connexion(email: string, mdp: string): Promise<User> {
    return firebaseService.connexion(email, mdp);
  },

  deconnexion(): Promise<void> {
    authToken = null;
    return firebaseService.deconnexion();
  },

  onAuthStateChange(callback: (user: User | null) => void): () => void {
    return firebaseService.onAuthStateChange(callback);
  },

  // --- Fonctions Recettes ---
  listeRecettes(region?: string): Promise<Recette[]> {
    return firebaseService.listeRecettes(region);
  },

  recetteParId(id: string): Promise<Recette> {
    return firebaseService.recetteParId(id);
  },

  ajouterRecette(recette: NouvelleRecette, image?: File): Promise<Recette> {
    return firebaseService.ajouterRecette(recette, image);
  },

  mettreAJourRecette(id: string, updates: Partial<Recette>, userUid: string, userRole: string): Promise<Recette> {
    return firebaseService.mettreAJourRecette(id, updates, userUid, userRole as any);
  },

  supprimerRecette(id: string, userUid: string, userRole: string): Promise<void> {
    return requete<void>(`/recettes/${id}`, {
      method: 'DELETE',
    });
  },
};