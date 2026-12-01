// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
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
const analytics = getAnalytics(app);

import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile, type User as FirebaseUser } from "firebase/auth";
import { getFirestore, collection, getDocs, getDoc, addDoc, doc, query, orderBy, where } from "firebase/firestore";
import type { Recette, NouvelleRecette, User } from '@/types/recette';

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Helper: Convertir FirebaseUser en User
function firebaseUserToUser(firebaseUser: FirebaseUser): User {
  return {
    uid: firebaseUser.uid,
    nom: firebaseUser.displayName || '',
    email: firebaseUser.email || '',
    token: '', // Firebase gère le token automatiquement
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
    return firebaseUserToUser(userCredential.user);
  },

  async connexion(email: string, mdp: string): Promise<User> {
    const userCredential = await signInWithEmailAndPassword(auth, email, mdp);
    return firebaseUserToUser(userCredential.user);
  },

  async deconnexion(): Promise<void> {
    await signOut(auth);
  },

  onAuthStateChange(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, (firebaseUser) => {
      callback(firebaseUser ? firebaseUserToUser(firebaseUser) : null);
    });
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
    };

    const docRef = await addDoc(collection(db, 'recettes'), recetteData);
    return { id: docRef.id, ...recetteData } as Recette;
  },
};
