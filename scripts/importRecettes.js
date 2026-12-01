// Script Node.js pour importer les recettes dans Firestore
// Exécutez: node scripts/importRecettes.js

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyBi4WetYAaoIIL80Y03JD5xSqtAVFDaza0",
  authDomain: "applicationderecette-bcaa6.firebaseapp.com",
  projectId: "applicationderecette-bcaa6",
  storageBucket: "applicationderecette-bcaa6.firebasestorage.app",
  messagingSenderId: "456704346769",
  appId: "1:456704346769:web:2146245fb51231f4cccd30",
  measurementId: "G-PGZTZTEDVF"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const recettesInitiales = [
  {
    nom: 'Romazava',
    nomMg: 'Romazava',
    region: 'Merina',
    description: 'Le plat national malgache, un ragoût de brèdes avec viande de bœuf ou porc.',
    ingredients: [
      { nom: 'Brèdes mafana', quantite: '500 g' },
      { nom: 'Viande de bœuf', quantite: '300 g' },
      { nom: 'Oignon', quantite: '2' },
      { nom: 'Ail', quantite: '3 gousses' },
      { nom: 'Gingembre', quantite: '1 morceau' },
      { nom: 'Huile', quantite: '3 cuillères' },
      { nom: 'Eau', quantite: '1 litre' },
    ],
    etapes: [
      'Couper la viande en morceaux et la faire revenir avec huile, oignon, ail et gingembre.',
      'Ajouter les brèdes lavées et coupées.',
      'Verser de l\'eau et laisser cuire à feu doux pendant 1h30.',
      'Assaisonner et servir chaud avec du riz.',
    ],
    tempsMin: 90,
    coutAr: 15000,
    imageUrl: '',
    auteurId: 'system',
  },
  {
    nom: 'Ravitoto',
    nomMg: 'Ravitoto',
    region: 'Betsileo',
    description: 'Feuilles de manioc pilées avec viande de porc, un plat traditionnel.',
    ingredients: [
      { nom: 'Feuilles de manioc', quantite: '1 kg' },
      { nom: 'Porc', quantite: '400 g' },
      { nom: 'Oignon', quantite: '2' },
      { nom: 'Ail', quantite: '4 gousses' },
      { nom: 'Huile', quantite: '4 cuillères' },
      { nom: 'Eau', quantite: '500 ml' },
    ],
    etapes: [
      'Piler les feuilles de manioc jusqu\'à obtenir une pâte.',
      'Faire revenir le porc avec oignon, ail et huile.',
      'Ajouter les feuilles de manioc pilées et l\'eau.',
      'Laisser mijoter 45 minutes en remuant régulièrement.',
    ],
    tempsMin: 60,
    coutAr: 18000,
    imageUrl: '',
    auteurId: 'system',
  },
  {
    nom: 'Akoho sy voanio',
    nomMg: 'Akoho sy voanio',
    region: 'Merina',
    description: 'Poulet au coco, un plat créole parfumé à la noix de coco.',
    ingredients: [
      { nom: 'Poulet', quantite: '1 entier' },
      { nom: 'Lait de coco', quantite: '400 ml' },
      { nom: 'Oignon', quantite: '2' },
      { nom: 'Ail', quantite: '3 gousses' },
      { nom: 'Curry', quantite: '1 cuillère' },
      { nom: 'Huile', quantite: '3 cuillères' },
    ],
    etapes: [
      'Couper le poulet en morceaux et le faire dorer avec huile, oignon et ail.',
      'Ajouter le curry et bien mélanger.',
      'Verser le lait de coco et laisser cuire 30 minutes à feu doux.',
      'Servir avec du riz.',
    ],
    tempsMin: 45,
    coutAr: 20000,
    imageUrl: '',
    auteurId: 'system',
  },
  {
    nom: 'Kitoza',
    nomMg: 'Kitoza',
    region: 'Sakalava',
    description: 'Bœuf séché grillé, spécialité de la côte ouest.',
    ingredients: [
      { nom: 'Bœuf séché', quantite: '500 g' },
      { nom: 'Oignon', quantite: '2' },
      { nom: 'Ail', quantite: '3 gousses' },
      { nom: 'Huile', quantite: '3 cuillères' },
      { nom: 'Piment', quantite: '1 (optionnel)' },
    ],
    etapes: [
      'Couper le bœuf séché en lamelles.',
      'Faire chauffer l\'huile et faire revenir oignon, ail et piment.',
      'Ajouter le bœuf et faire griller à feu vif 5 minutes.',
      'Servir avec du riz ou du manioc.',
    ],
    tempsMin: 15,
    coutAr: 12000,
    imageUrl: '',
    auteurId: 'system',
  },
  {
    nom: 'Lasary',
    nomMg: 'Lasary',
    region: 'Betsimisaraka',
    description: 'Salade de légumes variés, fraîche et colorée.',
    ingredients: [
      { nom: 'Carottes', quantite: '3' },
      { nom: 'Chou', quantite: '200 g' },
      { nom: 'Haricots verts', quantite: '200 g' },
      { nom: 'Vinaigrette', quantite: '4 cuillères' },
      { nom: 'Citron', quantite: '1' },
      { nom: 'Sel', quantite: '1 pincée' },
    ],
    etapes: [
      'Râper les carottes et couper le chou en fines lanières.',
      'Faire bouillir les haricots verts 5 minutes.',
      'Mélanger tous les légumes dans un saladier.',
      'Ajouter la vinaigrette, le jus de citron et le sel.',
      'Mélanger et servir frais.',
    ],
    tempsMin: 20,
    coutAr: 5000,
    imageUrl: '',
    auteurId: 'system',
  },
  {
    nom: 'Mofo gasy',
    nomMg: 'Mofo gasy',
    region: 'Merina',
    description: 'Gâteaux de riz à la vapeur, petits déjeuners traditionnels.',
    ingredients: [
      { nom: 'Riz', quantite: '500 g' },
      { nom: 'Levure', quantite: '10 g' },
      { nom: 'Sucre', quantite: '100 g' },
      { nom: 'Eau', quantite: '300 ml' },
      { nom: 'Huile', quantite: '2 cuillères' },
    ],
    etapes: [
      'Faire tremper le riz pendant 2 heures puis le mixer.',
      'Ajouter la levure, le sucre et l\'eau, mélanger.',
      'Laisser reposer la pâte 1 heure.',
      'Verser dans des moulettes et cuire à la vapeur 15 minutes.',
    ],
    tempsMin: 180,
    coutAr: 3000,
    imageUrl: '',
    auteurId: 'system',
  },
];

async function importerRecettes() {
  console.log('Import des recettes initiales dans Firestore...');
  
  for (const recette of recettesInitiales) {
    try {
      await addDoc(collection(db, 'recettes'), {
        ...recette,
        createdAt: Date.now(),
      });
      console.log(`✓ ${recette.nom} importé`);
    } catch (error) {
      console.error(`✗ Erreur pour ${recette.nom}:`, error);
    }
  }
  
  console.log('Import terminé !');
  process.exit(0);
}

importerRecettes().catch((error) => {
  console.error('Erreur fatale:', error);
  process.exit(1);
});
