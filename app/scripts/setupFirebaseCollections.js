// Script pour créer les collections Firebase manquantes
// Exécuter avec: node scripts/setupFirebaseCollections.js
// IMPORTANT: Mettre temporairement les règles Firestore en mode test avant d'exécuter

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB1xdyPmLFe-p99rAh9cn3t2nZl9PeaeDo",
  authDomain: "recettes-malagasy-e6a72.firebaseapp.com",
  projectId: "recettes-malagasy-e6a72",
  storageBucket: "recettes-malagasy-e6a72.firebasestorage.app",
  messagingSenderId: "435395046389",
  appId: "1:435395046389:web:9221eedaadfa83192bcebc"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log('⚠️  IMPORTANT: Assurez-vous que les règles Firestore sont en mode test');
console.log('   Règles temporaires: allow read, write: if true;');
console.log('');

async function setupCollections() {
  console.log('🔧 Création des collections Firebase...');

  // Collection users - structure de base
  console.log('➕ Collection: users');
  await setDoc(doc(db, 'users', 'template'), {
    uid: 'template',
    nom: 'Template User',
    email: 'template@example.com',
    createdAt: Date.now(),
    preferences: {
      langue: 'fr',
      notifications: true
    }
  });

  // Collection favoris - structure de base
  console.log('➕ Collection: favoris');
  await setDoc(doc(db, 'favoris', 'template'), {
    uid: 'template',
    recetteIds: ['recette1', 'recette2'],
    updatedAt: Date.now()
  });

  // Collection courses - structure de base
  console.log('➕ Collection: courses');
  await setDoc(doc(db, 'courses', 'template'), {
    uid: 'template',
    ingredients: [
      { nom: 'Brèdes', quantite: '500 g', coche: false },
      { nom: 'Riz', quantite: '1 kg', coche: true }
    ],
    updatedAt: Date.now()
  });

  // Collection regions - informations sur les régions culinaires
  console.log('➕ Collection: regions');
  const regions = [
    {
      id: 'merina',
      nom: 'Merina',
      nomMg: 'Merina',
      description: 'Région des hauts plateaux, cuisine à base de riz et brèdes',
      capitale: 'Antananarivo',
      specialites: ['Romazava', 'Mofo gasy', 'Vary amin\'ny vony'],
      couleurs: ['#FFD700', '#FF6B6B'],
      image: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800'
    },
    {
      id: 'betsileo',
      nom: 'Betsileo',
      nomMg: 'Betsileo',
      description: 'Région du sud des hauts plateaux, cuisine riche en saveurs',
      capitale: 'Fianarantsoa',
      specialites: ['Ravitoto', 'Sakafo betsileo'],
      couleurs: ['#4ECDC4', '#44A08D'],
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'
    },
    {
      id: 'sakalava',
      nom: 'Sakalava',
      nomMg: 'Sakalava',
      description: 'Région côtière ouest, cuisine au coco et fruits de mer',
      capitale: 'Mahajanga',
      specialites: ['Akoho sy voanio', 'Poisson coco'],
      couleurs: ['#FF9F43', '#EE5A24'],
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'
    },
    {
      id: 'antandroy',
      nom: 'Antandroy',
      nomMg: 'Antandroy',
      description: 'Région du sud extrême, cuisine de survie et viande séchée',
      capitale: 'Toliara',
      specialites: ['Kitoza', 'Sakay'],
      couleurs: ['#E17055', '#D63031'],
      image: 'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800'
    },
    {
      id: 'betsimisaraka',
      nom: 'Betsimisaraka',
      nomMg: 'Betsimisaraka',
      description: 'Région côtière est, cuisine aux fruits exotiques et vanille',
      capitale: 'Toamasina',
      specialites: ['Lasary', 'Ravitoto lasary'],
      couleurs: ['#00B894', '#00CEC9'],
      image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'
    }
  ];

  for (const region of regions) {
    await setDoc(doc(db, 'regions', region.id), region);
    console.log(`   ✅ ${region.nom}`);
  }

  console.log('🎉 Collections créées avec succès!');
  console.log('⚠️  N\'oubliez pas de remettre les règles sécurisées après le setup');
}

setupCollections().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('❌ Erreur:', error);
  process.exit(1);
});
