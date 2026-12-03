# Guide d'initialisation Firebase (DÉTAILLÉ)

## ÉTAPE 1: Créer un nouveau projet Firebase

### 1.1 Accéder à la console Firebase
- Ouvrir votre navigateur
- Aller sur: https://console.firebase.google.com/
- Se connecter avec votre compte Google

### 1.2 Créer le projet
1. Sur la page d'accueil, cliquer sur le bouton **"Ajouter un projet"** (en haut à droite ou au centre)
2. Dans le champ "Nom du projet", entrer: `recettes-malagasy`
   - **IMPORTANT**: utiliser uniquement des minuscules, pas d'espaces, pas de caractères spéciaux
3. **DÉCOCHER** la case "Activer Google Analytics pour ce projet"
   - Nous n'en avons pas besoin pour ce projet
4. Cliquer sur le bouton **"Continuer"**
5. Attendre que Firebase crée le projet (peut prendre 10-30 secondes)
6. Une fois créé, cliquer sur **"Continuer"** pour accéder au tableau de bord

---

## ÉTAPE 2: Ajouter l'application Web

**IMPORTANT**: N'ajoutez PAS l'application Android dans Firebase. Capacitor gère cela automatiquement.

### 2.1 Enregistrer l'app Web
1. Dans le tableau de bord du projet, cliquer sur l'icône **web** (`</>`) dans la section "Vos applications"
   - Cette icône se trouve généralement en haut à gauche de l'écran
2. Dans le champ "Nom de l'application", entrer: `Recettes Malagasy Web`
3. **DÉCOCHER** la case "Configurer Firebase Hosting"
   - Nous n'utilisons pas Firebase Hosting pour ce projet
4. Cliquer sur le bouton **"Enregistrer l'application"**

### 2.2 Copier la configuration Firebase
1. Firebase affichera un bloc de code avec la configuration
2. Copier TOUTE la configuration entre les accolades `{ }`

Exemple de ce que vous devez copier:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyB1xdyPmLFe-p99rAh9cn3t2nZl9PeaeDo",
  authDomain: "recettes-malagasy-e6a72.firebaseapp.com",
  projectId: "recettes-malagasy-e6a72",
  storageBucket: "recettes-malagasy-e6a72.firebasestorage.app",
  messagingSenderId: "435395046389",
  appId: "1:435395046389:web:9221eedaadfa83192bcebc"
};
```

3. Cliquer sur **"Continuer vers la console"** en bas de page

---

## ÉTAPE 3: Mettre à jour la configuration dans le code

### 3.1 Ouvrir le fichier firebase.ts
- Dans votre IDE, ouvrir le fichier: `app/src/services/firebase.ts`
- Localiser les lignes 9-17 (la section `firebaseConfig`)

### 3.2 Remplacer la configuration
Remplacer TOUTE la section entre les accolades `{ }` par vos valeurs copiées:

```typescript
const firebaseConfig = {

    apiKey: "AIzaSyB1xdyPmLFe-p99rAh9cn3t2nZl9PeaeDo",

    authDomain: "recettes-malagasy-e6a72.firebaseapp.com",

    projectId: "recettes-malagasy-e6a72",

    storageBucket: "recettes-malagasy-e6a72.firebasestorage.app",

    messagingSenderId: "435395046389",

    appId: "1:435395046389:web:9221eedaadfa83192bcebc"

};
```

**Sauvegarder le fichier** (Ctrl+S ou Cmd+S)

---

## ÉTAPE 4: Activer l'Authentication (Email/Mot de passe)

### 4.1 Accéder à Authentication
1. Dans le menu gauche de Firebase Console, cliquer sur **"Authentication"**
   - L'icône ressemble à un cadenas ou une clé
2. Si c'est la première fois, cliquer sur le bouton **"Commencer"**

### 4.2 Activer la méthode Email/Mot de passe
1. Cliquer sur l'onglet **"Méthode de connexion"** (en haut de la page)
2. Dans la liste des fournisseurs, trouver **"Email/Mot de passe"**
3. Cliquer sur l'icône crayon (modifier) ou sur le fournisseur lui-même
4. Activer le bouton **"Activer"**
5. Cliquer sur le bouton **"Enregistrer"** en haut à droite

**Résultat**: Les utilisateurs peuvent maintenant s'inscrire et se connecter avec email/mot de passe.

---

## ÉTAPE 5: Activer Firestore Database

### 5.1 Accéder à Firestore
1. Dans le menu gauche de Firebase Console, cliquer sur **"Firestore Database"**
   - L'icône ressemble à une base de données

### 5.2 Créer la base de données
1. Cliquer sur le bouton **"Créer une base de données"**
2. Choisir l'emplacement du serveur:
   - Sélectionner: `europe-west` (ou l'emplacement le plus proche de vos utilisateurs)
   - **IMPORTANT**: Une fois choisi, l'emplacement ne peut plus être changé
3. Cliquer sur **"Suivant"**

### 5.3 Choisir le mode de sécurité
1. Sélectionner: **"Mode test"** (pour le développement)
   - Cela permet d'écrire et lire sans restriction pendant 30 jours
   - Nous changerons les règles plus tard
2. Cliquer sur **"Activer"**
3. Attendre que Firestore soit activé (quelques secondes)

**Résultat**: La base de données Firestore est prête à recevoir des données.

---

## ÉTAPE 6: Créer la collection "recettes"

### 6.1 Démarrer une collection
1. Dans Firestore Database, cliquer sur **"Commencer une collection"**
2. Dans le champ "ID de collection", entrer: `recettes`
3. Cliquer sur **"Suivant"**

### 6.2 Ajouter le premier document
1. Dans le champ "ID de document", vous pouvez laisser "ID auto-généré"
2. Ajouter les champs suivants (cliquer sur "Ajouter un champ" pour chaque):

| Champ | Type | Valeur |
|-------|------|--------|
| nom | string | Romazava |
| nomMg | string | Romazava |
| region | string | Merina |
| description | string | Plat traditionnel malgasy à base de brèdes |
| tempsMin | number | 45 |
| coutAr | number | 5000 |
| portions | number | 4 |
| imageUrl | string | (laisser vide pour l'instant) |
| createdAt | number | 1700000000000 |
| auteurId | string | (laisser vide pour l'instant) |

3. Pour le champ `ingredients` (tableau):
   - Type: array
   - Valeur: Ajouter un objet avec:
     - nom: string = "Brèdes"
     - quantite: string = "500 g"
     - quantiteNum: number = 500
     - unite: string = "g"

4. Pour le champ `etapes` (tableau):
   - Type: array
   - Valeur: Ajouter un objet avec:
     - description: string = "Laver les brèdes"
     - dureeMin: number = 5

5. Cliquer sur **"Enregistrer"**

### 6.3 Ajouter les autres recettes
Répéter l'opération pour ajouter au moins 5 autres recettes:
- Ravitoto (Betsileo)
- Akoho sy voanio (Sakalava)
- Kitoza (Antandroy)
- Lasary (Betsimisaraka)
- Mofo gasy (Merina)

---

## ÉTAPE 7: Configurer les règles de sécurité Firestore

### 7.1 Accéder aux règles
1. Dans Firestore Database, cliquer sur l'onglet **"Règles"** (en haut de la page)
2. Vous verrez un éditeur de code avec les règles actuelles

### 7.2 Mettre à jour les règles
Remplacer TOUT le code par:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /recettes/{recetteId} {
      // Tout le monde peut lire les recettes
      allow read: if true;
      
      // Seuls les utilisateurs connectés peuvent créer des recettes
      allow create: if request.auth != null;
      
      // Seul l'auteur peut modifier ou supprimer sa recette
      allow update, delete: if request.auth != null && 
        resource.data.auteurId == request.auth.uid;
    }
  }
}
```

### 7.3 Publier les règles
1. Cliquer sur le bouton **"Publier"** en haut à droite
2. Confirmer en cliquant sur **"Publier"** dans la fenêtre de confirmation

**Résultat**: Les règles de sécurité sont maintenant actives.

---

## ÉTAPE 8: Tester l'application

### 8.1 Lancer le serveur de développement
1. Ouvrir un terminal dans le dossier `app`
2. Exécuter: `npm run dev`
3. Ouvrir le navigateur sur l'URL affichée (généralement http://localhost:5173)

### 8.2 Tester l'inscription
1. Cliquer sur l'onglet "Profil" ou "Connexion"
2. Cliquer sur "S'inscrire"
3. Entrer un nom, email et mot de passe
4. Cliquer sur "S'inscrire"
5. Vérifier que vous êtes connecté

### 8.3 Tester l'ajout d'une recette
1. Cliquer sur l'onglet "Ajouter une recette"
2. Remplir le formulaire avec les informations requises
3. Ajouter une image (optionnel)
4. Cliquer sur "Enregistrer"
5. Vérifier que la recette apparaît dans la liste

### 8.4 Vérifier dans Firebase Console
1. Aller sur Firestore Database dans Firebase Console
2. Cliquer sur la collection "recettes"
3. Vérifier que la nouvelle recette apparaît

---

## ÉTAPE 9: Générer l'APK

### 9.1 Build de l'application
1. Dans le terminal (dossier `app`), exécuter:
   ```bash
   npm run build
   ```
2. Attendre que le build se termine (crée le dossier `dist`)

### 9.2 Synchroniser avec Capacitor
1. Exécuter:
   ```bash
   npx cap sync
   ```
2. Cela copie les fichiers build vers le projet Android

### 9.3 Ouvrir Android Studio
1. Exécuter:
   ```bash
   npx cap open android
   ```
2. Android Studio s'ouvre automatiquement

### 9.4 Générer l'APK dans Android Studio
1. Dans Android Studio, cliquer sur: **Build** → **Build Bundle(s) / APK(s)** → **Build APK(s)**
2. Attendre que le build se termine
3. Une notification apparaît en bas à droite: "Build APK successful"
4. Cliquer sur **"locate"** dans la notification
5. L'APK se trouve dans: `android/app/build/outputs/apk/debug/app-debug.apk`

### 9.5 Installer l'APK
1. Transférer le fichier `app-debug.apk` sur votre téléphone Android
2. Sur le téléphone, activer l'installation depuis des sources inconnues (Paramètres → Sécurité)
3. Ouvrir le fichier APK et installer l'application

---

## RÉSUMÉ DES ÉTAPES

✅ ÉTAPE 1: Créer le projet Firebase
✅ ÉTAPE 2: Ajouter l'app Web et copier la config
✅ ÉTAPE 3: Mettre à jour firebase.ts avec la config
✅ ÉTAPE 4: Activer Authentication (Email/Mot de passe)
✅ ÉTAPE 5: Activer Firestore Database
✅ ÉTAPE 6: Créer la collection "recettes" avec les données
✅ ÉTAPE 7: Configurer les règles de sécurité
✅ ÉTAPE 8: Tester l'application
✅ ÉTAPE 9: Générer l'APK

---

## DÉPANNAGE

### Erreur: "Firebase: Error (auth/invalid-email)"
- Vérifiez que l'email est au format correct (ex: test@example.com)

### Erreur: "Firebase: Error (auth/email-already-in-use)"
- Cet email est déjà utilisé. Essayez avec un autre email.

### Erreur: "Firebase: Error (auth/weak-password)"
- Le mot de passe doit contenir au moins 6 caractères.

### Erreur: "Missing or insufficient permissions"
- Vérifiez les règles de sécurité Firestore (ÉTAPE 7)

### Erreur: "Failed to fetch"
- Vérifiez que vous avez bien copié la configuration Firebase dans firebase.ts
- Vérifiez que Firestore est activé (ÉTAPE 5)

### Authentication
1. Dans le menu gauche, cliquer sur "Authentication"
2. Cliquer sur "Commencer"
3. Onglet "Méthode de connexion"
4. Activer "Email/Mot de passe"
5. Cliquer sur "Enregistrer"

### Firestore Database
1. Dans le menu gauche, cliquer sur "Firestore Database"
2. Cliquer sur "Créer une base de données"
3. Choisir l'emplacement (ex: europe-west)
4. Sélectionner "Mode production" ou "Mode test"
5. Cliquer sur "Activer"

### Storage (optionnel - images en base64 utilisées)
1. Dans le menu gauche, cliquer sur "Storage"
2. Cliquer sur "Commencer"
3. Choisir l'emplacement (même que Firestore)
4. Sélectionner "Mode production" ou "Mode test"
5. Cliquer sur "Activer"

## 3. Ajouter l'app web

1. Dans le menu gauche, cliquer sur "Paramètres du projet" (engrenage)
2. Onglet "Général"
3. Scroller vers "Vos applications"
4. Cliquer sur l'icône web (`</>`)
5. Nom de l'app: `Recettes Malagasy`
6. Cocher "Firebase Hosting" (optionnel)
7. Cliquer sur "Enregistrer l'app"
8. Copier les valeurs de configuration:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
   - `measurementId`

## 4. Mettre à jour la configuration Firebase

Ouvrir `app/src/services/firebase.ts` et remplacer les valeurs:

```typescript
const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "VOTRE_PROJET.firebaseapp.com",
  projectId: "VOTRE_PROJET_ID",
  storageBucket: "VOTRE_PROJET.appspot.com",
  messagingSenderId: "VOTRE_SENDER_ID",
  appId: "VOTRE_APP_ID",
  measurementId: "VOTRE_MEASUREMENT_ID"
};
```

## 5. Créer les collections Firestore

### Collection `recettes`

Structure d'un document:
```json
{
  "nom": "Romazava",
  "nomMg": "Romazava",
  "region": "Merina",
  "description": "Plat traditionnel malgache...",
  "ingredients": [
    {
      "nom": "Brèdes",
      "quantite": "500 g",
      "quantiteNum": 500,
      "unite": "g"
    }
  ],
  "etapes": [
    {
      "description": "Laver les brèdes",
      "dureeMin": 5
    }
  ],
  "tempsMin": 45,
  "coutAr": 5000,
  "imageUrl": "data:image/jpeg;base64,...",
  "auteurId": "UID_UTILISATEUR",
  "createdAt": 1700000000000,
  "portions": 4,
  "fetes": ["Nouvel An"]
}
```

### Recettes de départ (à importer manuellement)

1. Dans Firestore Console
2. Cliquer sur "Commencer une collection"
3. Nom de la collection: `recettes`
4. Ajouter les 6 recettes de base:
   - Romazava (Merina)
   - Ravitoto (Betsileo)
   - Akoho sy voanio (Sakalava)
   - Kitoza (Antandroy)
   - Lasary (Betsimisaraka)
   - Mofo gasy (Merina)

## 6. Règles de sécurité Firestore

Dans Firestore Console → Onglet "Règles":

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /recettes/{recetteId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        resource.data.auteurId == request.auth.uid;
    }
  }
}
```

## 7. Règles de sécurité Storage (si utilisé)

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## 8. Tester l'application

1. Lancer le serveur de développement: `cd app && npm run dev`
2. Tester l'inscription et la connexion
3. Tester l'ajout d'une recette
4. Vérifier dans Firestore Console que les données apparaissent

## 9. Générer l'APK

```bash
cd app
npm run build
npx cap sync
npx cap open android
```

Dans Android Studio:
1. Build → Build Bundle(s) / APK(s) → Build APK(s)
2. L'APK sera dans `android/app/build/outputs/apk/debug/`
