// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile, type User as FirebaseUser } from "firebase/auth";
import { getFirestore, collection, getDocs, getDoc, addDoc, doc, query, orderBy, where, updateDoc, deleteDoc, setDoc } from "firebase/firestore";
import { getMessaging, getToken, onMessage, type Messaging } from "firebase/messaging";
import type { Recette, NouvelleRecette, User, UserProfile, UserRole } from '@/types/recette';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB1xdyPmLFe-p99rAh9cn3t2nZl9PeaeDo",
  authDomain: "recettes-malagasy-e6a72.firebaseapp.com",
  projectId: "recettes-malagasy-e6a72",
  storageBucket: "recettes-malagasy-e6a72.firebasestorage.app",
  messagingSenderId: "435395046389",
  appId: "1:435395046389:web:9221eedaadfa83192bcebc"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
let messaging: Messaging | null = null;

try {
  messaging = getMessaging(app);
} catch (e) {
  console.warn('Firebase Messaging non disponible (nécessite HTTPS ou localhost)');
}

// Helper: Convertir FirebaseUser en User
function firebaseUserToUser(firebaseUser: FirebaseUser, profile?: UserProfile): User {
  return {
    uid: firebaseUser.uid,
    nom: firebaseUser.displayName || '',
    email: firebaseUser.email || '',
    token: firebaseUser.uid, // Utiliser l'UID comme token pour compatibilité
    role: profile?.role || 'utilisateur',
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

        // Profil basique sans Firestore (évite les permissions)
        const profile: UserProfile = {
            uid: userCredential.user.uid,
            nom,
            email,
            role: 'utilisateur',
            createdAt: Date.now(),
            updatedAt: Date.now(),
        };

        return firebaseUserToUser(userCredential.user, profile);
    },

    async connexion(email: string, mdp: string): Promise<User> {
        const userCredential = await signInWithEmailAndPassword(auth, email, mdp);

        // Profil basique depuis Firebase Auth (évite Firestore)
        const profile: UserProfile = {
            uid: userCredential.user.uid,
            nom: userCredential.user.displayName || '',
            email: userCredential.user.email || '',
            role: 'utilisateur',
            createdAt: Date.now(),
            updatedAt: Date.now(),
        };

        return firebaseUserToUser(userCredential.user, profile);
    },

    async deconnexion(): Promise<void> {
        await signOut(auth);
    },

    onAuthStateChange(callback: (user: User | null) => void): () => void {
        return onAuthStateChanged(auth, (firebaseUser) => {
            if (firebaseUser) {
                // Profil basique depuis Firebase Auth (évite Firestore)
                const profile: UserProfile = {
                    uid: firebaseUser.uid,
                    nom: firebaseUser.displayName || '',
                    email: firebaseUser.email || '',
                    role: 'utilisateur',
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                };
                callback(firebaseUserToUser(firebaseUser, profile));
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
        let photoUrl = updates.photoUrl;

        // Convertir la photo en base64 si fournie
        if (photo) {
            photoUrl = await fileToBase64(photo);
        }

        const profileData = {
            ...updates,
            photoUrl,
            updatedAt: Date.now(),
        };

        const docRef = doc(db, 'utilisateurs', uid);
        await updateDoc(docRef, profileData);

        const updated = await getDoc(docRef);
        return updated.data() as UserProfile;
    },

    async supprimerProfil(uid: string): Promise<void> {
        await deleteDoc(doc(db, 'utilisateurs', uid));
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
        let imageUrl = '';

        // Convertir l'image en base64 si fournie (évite Firebase Storage payant)
        if (image) {
            imageUrl = await fileToBase64(image);
        }

        const recetteData = {
            ...recette,
            imageUrl,
            createdAt: Date.now(),
            auteurId: auth.currentUser?.uid || '',
        };

        const docRef = await addDoc(collection(db, 'recettes'), recetteData);
        return { id: docRef.id, ...recetteData } as Recette;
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
                    vapidKey: 'YOUR_VAPID_KEY' // À remplacer par votre clé VAPID depuis Firebase Console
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
