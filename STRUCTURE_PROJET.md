# Structure Complète du Projet - Application Mobile Recettes Malagasy

## Vue d'ensemble

Application mobile hybride (Ionic Vue + TypeScript + Vite) pour la gestion de recettes malgaches avec authentification, favoris, liste de courses, et mode cuisine.

---

## Structure des Dossiers

```
ApplicationMobile-binome/
├── api/                          # Backend Express.js
│   ├── data/                     # Stockage JSON
│   │   ├── recettes.json        # Données des recettes
│   │   └── users.json           # Données utilisateurs
│   ├── uploads/                 # Images uploadées
│   ├── package.json
│   └── server.js                # Serveur API principal
│
├── app/                          # Frontend Ionic Vue
│   ├── src/
│   │   ├── components/          # Composants réutilisables
│   │   ├── composables/         # Hooks Vue personnalisés
│   │   │   ├── useAuth.ts      # Gestion authentification
│   │   │   ├── useCourses.ts   # Gestion liste de courses
│   │   │   ├── useFavoris.ts   # Gestion favoris
│   │   │   ├── useI18n.ts      # Internationalisation
│   │   │   ├── useOffline.ts   # Mode hors ligne
│   │   │   └── usePanier.ts    # Gestion panier
│   │   ├── i18n/               # Traductions
│   │   │   ├── fr.ts          # Français
│   │   │   └── mg.ts          # Malgache
│   │   ├── router/             # Configuration routes
│   │   ├── services/          # Services API
│   │   │   ├── api.ts         # Client API backend
│   │   │   ├── firebase.ts    # Services Firebase
│   │   │   └── index.ts
│   │   ├── styles/             # Styles globaux
│   │   ├── theme/              # Thème Ionic
│   │   │   └── variables.css  # Variables CSS
│   │   ├── types/              # Types TypeScript
│   │   │   ├── gargote.ts     # Types gargote
│   │   │   └── recette.ts     # Types recette
│   │   ├── utils/              # Utilitaires
│   │   │   ├── format.ts      # Formatage (prix, etc.)
│   │   │   └── ...
│   │   ├── views/              # Pages/Vues
│   │   │   ├── AjoutRecettePage.vue
│   │   │   ├── CalendrierFetesPage.vue
│   │   │   ├── CommandesPage.vue
│   │   │   ├── ListeCoursesPage.vue
│   │   │   ├── LoginPage.vue
│   │   │   ├── MenuPage.vue
│   │   │   ├── ModeCuisinePage.vue
│   │   │   ├── PanierPage.vue
│   │   │   ├── PlatDetailPage.vue
│   │   │   ├── ProfilPage.vue
│   │   │   ├── RecetteDetailPage.vue
│   │   │   ├── RecettesPage.vue
│   │   │   ├── RechercheIngredientsPage.vue
│   │   │   ├── RegisterPage.vue
│   │   │   └── TabsPage.vue
│   │   ├── App.vue             # Composant racine
│   │   ├── main.ts             # Point d'entrée
│   │   └── env.d.ts            # Types environnement
│   ├── assets/                 # Assets statiques
│   ├── public/                 # Fichiers publics
│   ├── android/               # Configuration Android
│   ├── .env                    # Variables d'environnement
│   ├── capacitor.config.json   # Configuration Capacitor
│   ├── index.html             # HTML entry point
│   ├── package.json
│   ├── tsconfig.json          # Configuration TypeScript
│   └── vite.config.js         # Configuration Vite
│
├── app-reference/             # Référence application
├── scripts/                   # Scripts utilitaires
├── .gitignore
├── FIREBASE_RULES.md         # Règles Firebase
├── package.json              # Root package.json
├── README.md                 # Documentation principale
└── TODO.md                   # Tâches à faire
```

---

## Architecture Technique

### Backend (Express.js)

**Fichier**: `api/server.js`

- **Port**: 3000
- **Stockage**: Fichiers JSON (`api/data/`)
- **Upload**: Multer (max 3 Mo)
- **CORS**: Activé
- **Routes**:
  - `POST /auth/register` - Inscription
  - `POST /auth/login` - Connexion
  - `GET /recettes` - Liste des recettes (avec filtre région)
  - `GET /recettes/:id` - Détail d'une recette
  - `POST /recettes` - Ajouter une recette (auth requis)
  - `GET /uploads/*` - Servir les images statiques

**Sécurité**:
- Tokens simples générés côté serveur
- Middleware d'authentification pour routes protégées
- ⚠️ Mots de passe stockés en clair (réservé à l'exercice local)

---

### Frontend (Ionic Vue + TypeScript)

#### Composables (Hooks personnalisés)

**`useAuth.ts`**
- Gestion de l'authentification utilisateur
- Stockage du token en localStorage
- Vérification de l'état connecté

**`useFavoris.ts`**
- Gestion des favoris (localStorage)
- Ajout/Suppression de favoris
- Liste des favoris

**`useCourses.ts`**
- Gestion de la liste de courses
- Ajout/Suppression d'ingrédients
- Synchronisation avec Firebase

**`usePanier.ts`**
- Gestion du panier de commande
- Calcul du total

**`useI18n.ts`**
- Internationalisation (FR/MG)
- Changement de langue
- Traductions dynamiques

**`useOffline.ts`**
- Détection mode hors ligne
- Cache des recettes pour mode offline
- Synchronisation lors du retour en ligne

#### Services

**`api.ts`**
- Client HTTP pour communication avec backend
- Méthodes: `listeRecettes()`, `getRecette()`, `login()`, `register()`, `ajouterRecette()`

**`firebase.ts`**
- Configuration Firebase
- Authentification Firebase
- Base de données Firestore
- Stockage Firebase

#### Types

**`recette.ts`**
```typescript
interface Recette {
  id: string;
  nom: string;
  nomMg: string;
  region: 'Merina' | 'Betsileo' | 'Sakalava' | 'Antandroy' | 'Betsimisaraka';
  description: string;
  ingredients: Ingredient[];
  etapes: Etape[];
  tempsMin: number;
  coutAr: number;
  imageUrl?: string;
  auteurId?: string;
  createdAt: number;
}
```

**`gargote.ts`**
- Types pour les commandes gargote

---

## Pages/Vues

### 1. **RecettesPage.vue**
- Liste des recettes avec filtres
- Filtres: région, budget, favoris
- Recherche par nom
- Mode hors ligne avec cache
- Bouton "Qu'est-ce que je cuisine ?" (recherche par ingrédients)

### 2. **RecetteDetailPage.vue**
- Détails complets d'une recette
- Ingrédients et substituts
- Étapes de préparation
- Mode cuisine (timer, étape par étape)
- Ajout aux favoris
- Ajout à la liste de courses

### 3. **AjoutRecettePage.vue**
- Formulaire d'ajout de recette
- Upload d'image
- Ajout d'ingrédients dynamiques
- Ajout d'étapes dynamiques
- Validation des champs

### 4. **LoginPage.vue** / **RegisterPage.vue**
- Authentification utilisateur
- Formulaire de connexion/inscription
- Gestion des erreurs

### 5. **ProfilPage.vue**
- Informations utilisateur
- Changement de langue
- Liste des favoris
- Déconnexion

### 6. **ListeCoursesPage.vue**
- Liste de courses
- Cocher les ingrédients
- Synchronisation Firebase

### 7. **ModeCuisinePage.vue**
- Mode pas à pas
- Timer intégré
- Navigation entre étapes

### 8. **RechercheIngredientsPage.vue**
- Recherche par ingrédients possédés
- Suggestion de recettes

### 9. **MenuPage.vue** / **CommandesPage.vue** / **PanierPage.vue**
- Système de commande gargote
- Panier de commande

### 10. **CalendrierFetesPage.vue**
- Calendrier des fêtes malgaches
- Plats traditionnels par fête

---

## Internationalisation

**Fichiers**: `app/src/i18n/fr.ts`, `app/src/i18n/mg.ts`

Langues supportées:
- 🇫🇷 Français (fr)
- 🇲🇬 Malgache (mg)

Sections traduites:
- `common` - Textes communs
- `recettes` - Page recettes
- `details` - Détails recette
- `profile` - Profil utilisateur
- `units` - Unités de mesure
- `shopping_list` - Liste de courses
- `cooking_mode` - Mode cuisine
- `holiday` - Calendrier fêtes
- `offline` - Mode hors ligne

---

## Fonctionnalités

### ✅ Implémentées

1. **Authentification**
   - Inscription/Connexion
   - Gestion de session
   - Protection des routes

2. **Recettes**
   - Liste avec filtres (région, budget)
   - Recherche par nom
   - Détails complets
   - Ajout de recettes avec image

3. **Favoris**
   - Ajout/Suppression
   - Liste des favoris
   - Persistance locale

4. **Liste de Courses**
   - Ajout d'ingrédients
   - Cocher les items
   - Synchronisation Firebase

5. **Mode Cuisine**
   - Mode pas à pas
   - Timer
   - Navigation étapes

6. **Recherche par Ingrédients**
   - Sélection d'ingrédients possédés
   - Recettes correspondantes

7. **Mode Hors Ligne**
   - Cache des recettes
   - Détection connexion
   - Bandeau d'avertissement

8. **Internationalisation**
   - FR/MG
   - Changement dynamique

9. **Commandes Gargote**
   - Menu
   - Panier
   - Commandes

10. **Calendrier Fêtes**
    - Fêtes malgaches
    - Plats traditionnels

---

## Configuration

### Backend
```bash
cd api
npm install
node server.js
```
Écoute sur `http://0.0.0.0:3000`

### Frontend
```bash
cd app
npm install
npm run dev
```
Développement sur `http://localhost:8100`

### Variables d'environnement (`app/.env`)
```
VITE_API_URL=http://localhost:3000
```

**Configuration Android**: `http://10.0.2.2:3000`

---

## Dépendances Principales

### Backend
- `express` - Framework web
- `cors` - Gestion CORS
- `multer` - Upload fichiers
- `fs` - Système de fichiers

### Frontend
- `@ionic/vue` - Framework UI mobile
- `vue` - Framework JavaScript
- `vue-router` - Routing
- `axios` - Client HTTP
- `firebase` - Services Firebase
- `@capacitor/core` - Bridge natif

---

## Notes de Sécurité

⚠️ **Attention**: Ce projet est un exercice éducatif. Ne pas utiliser en production:
- Mots de passe stockés en clair
- Tokens simples (pas JWT)
- Pas de chiffrement
- Pas de rate limiting

---

## Git

**Branche actuelle**: `Lari` (HEAD détaché sur commit `a16ccda`)

**Commits principaux**:
- `a16ccda` - tache supprimee
- `55b226b` - Merge davida (fonctionnalités avancées)
- `8f0f8f2` - Merge Lari (design)
- `15f9741` - integration design

---

## TODO

Voir `TODO.md` pour la liste des tâches en cours et à faire.
