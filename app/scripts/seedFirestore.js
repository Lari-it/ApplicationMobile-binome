// Script pour ajouter des recettes de départ dans Firestore
// Exécuter avec: node scripts/seedFirestore.js
// IMPORTANT: Mettre temporairement les règles Firestore en mode test avant d'exécuter ce script

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';

// Configuration Firebase (même que firebase.ts)
const firebaseConfig = {
  apiKey: "AIzaSyB1xdyPmLFe-p99rAh9cn3t2nZl9PeaeDo",
  authDomain: "recettes-malagasy-e6a72.firebaseapp.com",
  projectId: "recettes-malagasy-e6a72",
  storageBucket: "recettes-malagasy-e6a72.firebasestorage.app",
  messagingSenderId: "435395046389",
  appId: "1:435395046389:web:9221eedaadfa83192bcebc"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

console.log('⚠️  IMPORTANT: Assurez-vous que les règles Firestore sont en mode test avant d\'exécuter ce script');
console.log('   Règles temporaires: allow read, write: if true;');
console.log('   Après le seed, remettez les règles sécurisées');
console.log('');

// Recettes de départ
const recettes = [
  {
    nom: "Romazava",
    nomMg: "Romazava",
    region: "Merina",
    description: "Plat traditionnel malgache à base de brèdes, souvent accompagné de riz et de viande de porc ou de zébu.",
    tempsMin: 45,
    coutAr: 5000,
    portions: 4,
    imageUrl: "",
    createdAt: Date.now(),
    auteurId: "",
    fetes: ["Nouvel An", "Famadihana"],
    ingredients: [
      { nom: "Brèdes", quantite: "500 g", quantiteNum: 500, unite: "g" },
      { nom: "Viande de porc", quantite: "300 g", quantiteNum: 300, unite: "g" },
      { nom: "Oignon", quantite: "2", quantiteNum: 2, unite: "pièce(s)" },
      { nom: "Ail", quantite: "3 gousses", quantiteNum: 3, unite: "gousse(s)" },
      { nom: "Huile", quantite: "3 c.à.s", quantiteNum: 45, unite: "ml" }
    ],
    etapes: [
      { description: "Laver et couper les brèdes", dureeMin: 5 },
      { description: "Couper la viande en morceaux", dureeMin: 3 },
      { description: "Faire revenir l'oignon et l'ail dans l'huile", dureeMin: 3 },
      { description: "Ajouter la viande et faire dorer", dureeMin: 10 },
      { description: "Ajouter les brèdes et un peu d'eau", dureeMin: 20 },
      { description: "Laisser mijoter jusqu'à cuisson complète", dureeMin: 4 }
    ]
  },
  {
    nom: "Ravitoto",
    nomMg: "Ravitoto",
    region: "Betsileo",
    description: "Plat à base de feuilles de manioc pilées, mélangées avec de la viande de porc.",
    tempsMin: 60,
    coutAr: 6000,
    portions: 4,
    imageUrl: "",
    createdAt: Date.now(),
    auteurId: "",
    fetes: ["Fête de l'Indépendance"],
    ingredients: [
      { nom: "Feuilles de manioc", quantite: "500 g", quantiteNum: 500, unite: "g" },
      { nom: "Viande de porc", quantite: "400 g", quantiteNum: 400, unite: "g" },
      { nom: "Oignon", quantite: "2", quantiteNum: 2, unite: "pièce(s)" },
      { nom: "Ail", quantite: "4 gousses", quantiteNum: 4, unite: "gousse(s)" },
      { nom: "Huile", quantite: "4 c.à.s", quantiteNum: 60, unite: "ml" }
    ],
    etapes: [
      { description: "Piler les feuilles de manioc", dureeMin: 15 },
      { description: "Couper la viande en morceaux", dureeMin: 5 },
      { description: "Faire revenir l'oignon et l'ail", dureeMin: 3 },
      { description: "Ajouter la viande et faire cuire", dureeMin: 20 },
      { description: "Ajouter les feuilles de manioc pilées", dureeMin: 15 },
      { description: "Mélanger et laisser mijoter", dureeMin: 2 }
    ]
  },
  {
    nom: "Akoho sy voanio",
    nomMg: "Akoho sy voanio",
    region: "Sakalava",
    description: "Poulet au coco, plat emblématique de la région sakalava, riche et parfumé.",
    tempsMin: 50,
    coutAr: 8000,
    portions: 4,
    imageUrl: "",
    createdAt: Date.now(),
    auteurId: "",
    fetes: ["Mariage", "Fêtes religieuses"],
    ingredients: [
      { nom: "Poulet", quantite: "1 entier", quantiteNum: 1200, unite: "g" },
      { nom: "Lait de coco", quantite: "400 ml", quantiteNum: 400, unite: "ml" },
      { nom: "Oignon", quantite: "3", quantiteNum: 3, unite: "pièce(s)" },
      { nom: "Ail", quantite: "5 gousses", quantiteNum: 5, unite: "gousse(s)" },
      { nom: "Gingembre", quantite: "2 cm", quantiteNum: 20, unite: "g" },
      { nom: "Curry", quantite: "1 c.à.c", quantiteNum: 5, unite: "g" }
    ],
    etapes: [
      { description: "Découper le poulet en morceaux", dureeMin: 5 },
      { description: "Préparer le mélange d'épices (oignon, ail, gingembre)", dureeMin: 5 },
      { description: "Faire revenir les épices dans l'huile", dureeMin: 3 },
      { description: "Ajouter le poulet et faire dorer", dureeMin: 15 },
      { description: "Ajouter le lait de coco", dureeMin: 2 },
      { description: "Laisser mijoter 20 minutes à feu doux", dureeMin: 20 }
    ]
  },
  {
    nom: "Kitoza",
    nomMg: "Kitoza",
    region: "Antandroy",
    description: "Viande de porc séchée et grillée, spécialité du sud de Madagascar.",
    tempsMin: 30,
    coutAr: 7000,
    portions: 4,
    imageUrl: "",
    createdAt: Date.now(),
    auteurId: "",
    fetes: ["Réunions familiales"],
    ingredients: [
      { nom: "Viande de porc séchée", quantite: "500 g", quantiteNum: 500, unite: "g" },
      { nom: "Oignon", quantite: "2", quantiteNum: 2, unite: "pièce(s)" },
      { nom: "Ail", quantite: "3 gousses", quantiteNum: 3, unite: "gousse(s)" },
      { nom: "Huile", quantite: "3 c.à.s", quantiteNum: 45, unite: "ml" },
      { nom: "Citron", quantite: "1", quantiteNum: 1, unite: "pièce(s)" }
    ],
    etapes: [
      { description: "Couper la viande de porc en lamelles", dureeMin: 5 },
      { description: "Faire chauffer l'huile dans une poêle", dureeMin: 2 },
      { description: "Faire revenir l'oignon et l'ail", dureeMin: 3 },
      { description: "Ajouter la viande et faire griller", dureeMin: 15 },
      { description: "Arroser de jus de citron avant de servir", dureeMin: 1 }
    ]
  },
  {
    nom: "Lasary",
    nomMg: "Lasary",
    region: "Betsimisaraka",
    description: "Salade de légumes marinés au vinaigre, accompagnement frais et acidulé.",
    tempsMin: 20,
    coutAr: 3000,
    portions: 4,
    imageUrl: "",
    createdAt: Date.now(),
    auteurId: "",
    fetes: ["Fêtes", "Pique-niques"],
    ingredients: [
      { nom: "Chou", quantite: "300 g", quantiteNum: 300, unite: "g" },
      { nom: "Carottes", quantite: "200 g", quantiteNum: 200, unite: "g" },
      { nom: "Oignon", quantite: "2", quantiteNum: 2, unite: "pièce(s)" },
      { nom: "Vinaigre", quantite: "100 ml", quantiteNum: 100, unite: "ml" },
      { nom: "Huile", quantite: "3 c.à.s", quantiteNum: 45, unite: "ml" },
      { nom: "Sel", quantite: "1 pincée", quantiteNum: 2, unite: "g" }
    ],
    etapes: [
      { description: "Émincer le chou et les carottes", dureeMin: 8 },
      { description: "Couper l'oignon en fines lamelles", dureeMin: 3 },
      { description: "Mélanger les légumes dans un saladier", dureeMin: 2 },
      { description: "Préparer la vinaigrette (vinaigre, huile, sel)", dureeMin: 2 },
      { description: "Verser la vinaigrette sur les légumes", dureeMin: 1 },
      { description: "Laisser mariner 10 minutes avant de servir", dureeMin: 4 }
    ]
  },
  {
    nom: "Mofo gasy",
    nomMg: "Mofo gasy",
    region: "Merina",
    description: "Petits pains malgaches sucrés, souvent consommés au petit-déjeuner.",
    tempsMin: 40,
    coutAr: 2000,
    portions: 12,
    imageUrl: "",
    createdAt: Date.now(),
    auteurId: "",
    fetes: ["Petit-déjeuner", "Goûter"],
    ingredients: [
      { nom: "Farine de riz", quantite: "300 g", quantiteNum: 300, unite: "g" },
      { nom: "Sucre", quantite: "100 g", quantiteNum: 100, unite: "g" },
      { nom: "Levure", quantite: "10 g", quantiteNum: 10, unite: "g" },
      { nom: "Lait", quantite: "200 ml", quantiteNum: 200, unite: "ml" },
      { nom: "Oeufs", quantite: "2", quantiteNum: 2, unite: "pièce(s)" },
      { nom: "Beurre", quantite: "50 g", quantiteNum: 50, unite: "g" }
    ],
    etapes: [
      { description: "Mélanger la farine, le sucre et la levure", dureeMin: 3 },
      { description: "Ajouter les oeufs et le lait", dureeMin: 2 },
      { description: "Incorporer le beurre fondu", dureeMin: 2 },
      { description: "Laisser reposer la pâte 30 minutes", dureeMin: 30 },
      { description: "Verser dans des moules", dureeMin: 2 },
      { description: "Cuire au four à 180°C pendant 15 minutes", dureeMin: 1 }
    ]
  }
];

// Fonction pour ajouter les recettes
async function seedRecettes() {
  console.log('🌱 Début de l\'ajout des recettes dans Firestore...');
  
  try {
    for (const recette of recettes) {
      console.log(`➕ Ajout de: ${recette.nom}`);
      await addDoc(collection(db, 'recettes'), recette);
      console.log(`✅ ${recette.nom} ajouté avec succès`);
    }
    
    console.log('🎉 Toutes les recettes ont été ajoutées avec succès!');
  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout des recettes:', error);
    process.exit(1);
  }
}

// Exécuter le script
seedRecettes().then(() => {
  process.exit(0);
});
