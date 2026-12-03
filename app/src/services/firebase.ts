// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile, type User as FirebaseUser } from "firebase/auth";
import { getFirestore, collection, getDocs, getDoc, addDoc, doc, query, orderBy, where, updateDoc, deleteDoc, setDoc, runTransaction } from "firebase/firestore";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import type { Recette, NouvelleRecette, User, UserProfile, UserRole } from '@/types/recette';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBi4WetYAaoIIL80Y03JD5xSqtAVFDaza0",
  authDomain: "applicationderecette-bcaa6.firebaseapp.com",
  projectId: "applicationderecette-bcaa6",
  storageBucket: "applicationderecette-bcaa6.firebasestorage.app",
  messagingSenderId: "456704346769",
  appId: "1:456704346769:web:2146245fb51231f4cccd30",
  measurementId: "G-PGZTZTEDVF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
const messaging = typeof window !== 'undefined' ? getMessaging(app) : null;

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Helper: Convertir FirebaseUser en User
function firebaseUserToUser(firebaseUser: FirebaseUser, profile?: UserProfile): User {
  return {
    uid: firebaseUser.uid,
    nom: firebaseUser.displayName || profile?.nom || '',
    email: firebaseUser.email || profile?.email || '',
    token: '', // Firebase gère le token automatiquement
    role: profile?.role || 'utilisateur',
    profile: profile
  };
}

// Helper: Convertir un File en base64
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}

// Fonctions API compatibles avec api.ts
export default {
    // --- Fonctions Authentification ---
    setToken(token: string | null): void {
        // Firebase gère le token automatiquement, cette fonction ne fait rien
        // Gardée pour compatibilité avec api.ts
    },

    async inscription(nom: string, email: string, mdp: string): Promise<User> {
        const userCredential = await createUserWithEmailAndPassword(auth, email, mdp);
        await updateProfile(userCredential.user, { displayName: nom });

        // Créer le profil Firestore (fallback si Cloud Function n'est pas déployée)
        const profile: UserProfile = {
            uid: userCredential.user.uid,
            nom,
            email,
            role: 'utilisateur',
            nombreRecettes: 0,
            createdAt: Date.now(),
            updatedAt: Date.now(),
        };
        await setDoc(doc(db, 'utilisateurs', userCredential.user.uid), profile).catch(() => {
            // Ignorer l'erreur si Cloud Function a déjà créé le profil
        });

        // Charger le profil utilisateur
        const profileDoc = await getDoc(doc(db, 'utilisateurs', userCredential.user.uid));
        const finalProfile = profileDoc.exists() ? profileDoc.data() as UserProfile : undefined;

        return firebaseUserToUser(userCredential.user, finalProfile);
    },

    async connexion(email: string, mdp: string): Promise<User> {
        const userCredential = await signInWithEmailAndPassword(auth, email, mdp);

        // Charger le profil utilisateur depuis Firestore
        const profileDoc = await getDoc(doc(db, 'utilisateurs', userCredential.user.uid));
        const profile = profileDoc.exists() ? profileDoc.data() as UserProfile : undefined;

        return firebaseUserToUser(userCredential.user, profile);
    },

    async deconnexion(): Promise<void> {
        await signOut(auth);
    },

    onAuthStateChange(callback: (user: User | null) => void): () => void {
        return onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Charger le profil utilisateur depuis Firestore
                try {
                    const profileDoc = await getDoc(doc(db, 'utilisateurs', firebaseUser.uid));
                    const profile = profileDoc.exists() ? profileDoc.data() as UserProfile : undefined;
                    callback(firebaseUserToUser(firebaseUser, profile));
                } catch (e) {
                    console.error('Erreur chargement profil:', e);
                    callback(firebaseUserToUser(firebaseUser, undefined));
                }
            } else {
                callback(null);
            }
        });
    },

    // --- Fonctions Profil Utilisateur ---
    async obtenirProfil(uid: string): Promise<UserProfile> {
        const docRef = doc(db, 'utilisateurs', uid);
        const snapshot = await getDoc(docRef);
        if (!snapshot.exists()) {
            throw new Error('Profil introuvable');
        }
        return snapshot.data() as UserProfile;
    },

    async mettreAJourProfil(uid: string, updates: Partial<UserProfile>, photo?: File): Promise<UserProfile> {
        // Convertir la photo en base64 AVANT la transaction (lecture avant écriture)
        let photoUrl = updates.photoUrl;
        if (photo) {
            photoUrl = await fileToBase64(photo);
        }

        // Transaction: mettre à jour le profil avec vérification d'existence
        const result = await runTransaction(db, async (transaction) => {
            const userRef = doc(db, 'utilisateurs', uid);
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists()) {
                throw new Error('Profil introuvable');
            }

            const profileData = {
                ...updates,
                photoUrl,
                updatedAt: Date.now(),
            };

            transaction.update(userRef, profileData);

            return { ...userDoc.data() as UserProfile, ...profileData };
        });

        return result;
    },

    async supprimerProfil(uid: string): Promise<void> {
        // Transaction: supprimer le profil avec vérification d'existence
        await runTransaction(db, async (transaction) => {
            const userRef = doc(db, 'utilisateurs', uid);
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists()) {
                throw new Error('Profil introuvable');
            }

            transaction.delete(userRef);
        });
    },

    async definirAdmin(uid: string): Promise<void> {
        // Définir un utilisateur comme admin
        await updateDoc(doc(db, 'utilisateurs', uid), {
            role: 'admin',
            updatedAt: Date.now(),
        });
    },

    async retirerAdmin(uid: string): Promise<void> {
        // Retirer le rôle admin
        await updateDoc(doc(db, 'utilisateurs', uid), {
            role: 'utilisateur',
            updatedAt: Date.now(),
        });
    },

    async listerUtilisateurs(role?: UserRole): Promise<UserProfile[]> {
        let q;
        if (role) {
            q = query(
                collection(db, 'utilisateurs'),
                where('role', '==', role),
                orderBy('createdAt', 'desc')
            );
        } else {
            q = query(
                collection(db, 'utilisateurs'),
                orderBy('createdAt', 'desc')
            );
        }
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => doc.data() as UserProfile);
    },

    // --- Fonctions Permissions ---
    peutModifierRecette(recette: Recette, userUid: string, userRole: UserRole): boolean {
        // Admin peut tout modifier
        if (userRole === 'admin') return true;
        // L'auteur peut modifier sa recette
        if (recette.auteurId === userUid) return true;
        // Modérateur peut modifier (optionnel: selon vos règles)
        if (userRole === 'moderateur') return true;
        return false;
    },

    peutSupprimerRecette(recette: Recette, userUid: string, userRole: UserRole): boolean {
        // Admin peut tout supprimer
        if (userRole === 'admin') return true;
        // L'auteur peut supprimer sa recette
        if (recette.auteurId === userUid) return true;
        // Modérateur peut supprimer (optionnel: selon vos règles)
        if (userRole === 'moderateur') return true;
        return false;
    },

    // --- Fonctions Recettes ---
    async listeRecettes(region?: string): Promise<Recette[]> {
        let q;
        if (region) {
            q = query(
                collection(db, 'recettes'),
                where('region', '==', region),
                orderBy('createdAt', 'desc')
            );
        } else {
            q = query(
                collection(db, 'recettes'),
                orderBy('createdAt', 'desc')
            );
        }
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Recette));
    },

    async recetteParId(id: string): Promise<Recette> {
        const docRef = doc(db, 'recettes', id);
        const snapshot = await getDoc(docRef);
        if (!snapshot.exists()) {
            throw new Error('Recette introuvable');
        }
        return { id: snapshot.id, ...snapshot.data() } as Recette;
    },

    async ajouterRecette(recette: NouvelleRecette, image?: File): Promise<Recette> {
        // Convertir l'image en base64 AVANT la transaction (lecture avant écriture)
        let imageUrl = '';
        if (image) {
            imageUrl = await fileToBase64(image);
        }

        const auteurId = auth.currentUser?.uid || '';

        // Transaction: ajouter la recette ET mettre à jour le compteur de recettes de l'utilisateur
        const result = await runTransaction(db, async (transaction) => {
            // LIRE d'abord: obtenir le compteur actuel de l'utilisateur
            const userRef = doc(db, 'utilisateurs', auteurId);
            const userDoc = await transaction.get(userRef);

            let nombreRecettes = 0;
            if (userDoc.exists()) {
                const userData = userDoc.data() as UserProfile;
                nombreRecettes = userData.nombreRecettes || 0;
            }

            // ÉCRIRE ensuite: créer la recette
            const recetteRef = doc(collection(db, 'recettes'));
            const recetteData = {
                ...recette,
                imageUrl,
                createdAt: Date.now(),
                auteurId,
            };
            transaction.set(recetteRef, recetteData);

            // ÉCRIRE: mettre à jour le compteur de recettes de l'utilisateur
            if (userDoc.exists()) {
                transaction.update(userRef, {
                    nombreRecettes: nombreRecettes + 1,
                    updatedAt: Date.now(),
                });
            }

            return { id: recetteRef.id, ...recetteData };
        });

        return result as Recette;
    },

    async mettreAJourRecette(id: string, updates: Partial<Recette>, userUid: string, userRole: UserRole): Promise<Recette> {
        // Transaction: mettre à jour la recette avec vérification d'auteur
        const result = await runTransaction(db, async (transaction) => {
            const recetteRef = doc(db, 'recettes', id);
            const recetteDoc = await transaction.get(recetteRef);

            if (!recetteDoc.exists()) {
                throw new Error('Recette introuvable');
            }

            const recette = recetteDoc.data() as Recette;

            // Vérifier les permissions
            if (recette.auteurId !== userUid && userRole !== 'admin') {
                throw new Error('Permission refusée');
            }

            transaction.update(recetteRef, updates);

            return { ...recette, ...updates };
        });

        return result as Recette;
    },

    async supprimerRecette(id: string, userUid: string, userRole: UserRole): Promise<void> {
        // Transaction: supprimer la recette ET décrémenter le compteur de l'utilisateur
        await runTransaction(db, async (transaction) => {
            // LIRE d'abord: obtenir la recette et le compteur utilisateur
            const recetteRef = doc(db, 'recettes', id);
            const recetteDoc = await transaction.get(recetteRef);

            if (!recetteDoc.exists()) {
                throw new Error('Recette introuvable');
            }

            const recette = recetteDoc.data() as Recette;

            // Vérifier les permissions
            if (recette.auteurId !== userUid && userRole !== 'admin') {
                throw new Error('Permission refusée');
            }

            // LIRE: obtenir le compteur actuel de l'utilisateur
            if (!recette.auteurId) {
                throw new Error('Auteur ID manquant');
            }

            const userRef = doc(db, 'utilisateurs', recette.auteurId);
            const userDoc = await transaction.get(userRef);

            let nombreRecettes = 0;
            if (userDoc.exists()) {
                const userData = userDoc.data() as UserProfile;
                nombreRecettes = userData.nombreRecettes || 0;
            }

            // ÉCRIRE ensuite: supprimer la recette
            transaction.delete(recetteRef);

            // ÉCRIRE: décrémenter le compteur de recettes de l'utilisateur
            if (userDoc.exists()) {
                transaction.update(userRef, {
                    nombreRecettes: Math.max(0, nombreRecettes - 1),
                    updatedAt: Date.now(),
                });
            }
        });
    },

    // --- Fonctions Favoris ---
    async ajouterFavori(userId: string, recetteId: string): Promise<void> {
        // Transaction: ajouter le favori ET incrémenter le compteur de favoris de la recette
        await runTransaction(db, async (transaction) => {
            // LIRE: vérifier si le favori existe déjà
            const favoriRef = doc(db, 'favoris', `${userId}_${recetteId}`);
            const favoriDoc = await transaction.get(favoriRef);

            if (favoriDoc.exists()) {
                throw new Error('Déjà en favori');
            }

            // LIRE: obtenir le compteur de favoris de la recette
            const recetteRef = doc(db, 'recettes', recetteId);
            const recetteDoc = await transaction.get(recetteRef);

            if (!recetteDoc.exists()) {
                throw new Error('Recette introuvable');
            }

            const recette = recetteDoc.data() as Recette;
            const nombreFavoris = recette.nombreFavoris || 0;

            // ÉCRIRE: créer le favori
            transaction.set(favoriRef, {
                userId,
                recetteId,
                createdAt: Date.now(),
            });

            // ÉCRIRE: incrémenter le compteur de favoris de la recette
            transaction.update(recetteRef, {
                nombreFavoris: nombreFavoris + 1,
            });
        });
    },

    async supprimerFavori(userId: string, recetteId: string): Promise<void> {
        // Transaction: supprimer le favori ET décrémenter le compteur de favoris de la recette
        await runTransaction(db, async (transaction) => {
            // LIRE: vérifier si le favori existe
            const favoriRef = doc(db, 'favoris', `${userId}_${recetteId}`);
            const favoriDoc = await transaction.get(favoriRef);

            if (!favoriDoc.exists()) {
                throw new Error('Pas en favori');
            }

            // LIRE: obtenir le compteur de favoris de la recette
            const recetteRef = doc(db, 'recettes', recetteId);
            const recetteDoc = await transaction.get(recetteRef);

            let nombreFavoris = 0;
            if (recetteDoc.exists()) {
                const recette = recetteDoc.data() as Recette;
                nombreFavoris = recette.nombreFavoris || 0;
            }

            // ÉCRIRE: supprimer le favori
            transaction.delete(favoriRef);

            // ÉCRIRE: décrémenter le compteur de favoris de la recette
            if (recetteDoc.exists()) {
                transaction.update(recetteRef, {
                    nombreFavoris: Math.max(0, nombreFavoris - 1),
                });
            }
        });
    },

    async listeFavoris(userId: string): Promise<string[]> {
        const q = query(
            collection(db, 'favoris'),
            where('userId', '==', userId)
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => doc.data().recetteId as string);
    },

    async estFavori(userId: string, recetteId: string): Promise<boolean> {
        const favoriRef = doc(db, 'favoris', `${userId}_${recetteId}`);
        const snapshot = await getDoc(favoriRef);
        return snapshot.exists();
    },

    // --- Fonctions Notifications ---
    async requestNotificationPermission(): Promise<string | null> {
        if (!messaging) {
            console.warn('Firebase Messaging non disponible');
            return null;
        }

        try {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                const token = await getToken(messaging, {
                    vapidKey: 'BEL_3odLrL16iANdotkTxisdjR2Ixb4ZDuIVZkubQj0MY7WKLMwnApjzNZR0PCZlxLeTP7VCNHL2omuoXGAVifo' // À remplacer par votre clé VAPID depuis Firebase Console
                });
                return token;
            }
            return null;
        } catch (e) {
            console.error('Erreur demande permission notification:', e);
            return null;
        }
    },

    onNotificationMessage(callback: (payload: any) => void): () => void {
        if (!messaging) {
            console.warn('Firebase Messaging non disponible');
            return () => {};
        }

        return onMessage(messaging, callback);
    },
};
