# Règles de sécurité Firebase

## Firestore Rules

**Note:** Les images sont stockées en base64 dans Firestore (évite Firebase Storage payant).

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Les recettes sont lisibles par tout le monde connecté
    match /recettes/{recetteId} {
      allow read: if request.auth != null;

      // Seul l'auteur peut modifier ou supprimer sa recette
      allow write: if request.auth != null &&
                   request.auth.uid == resource.data.auteurId;
    }

    // Les utilisateurs peuvent créer des recettes
    match /recettes/{recetteId} {
      allow create: if request.auth != null &&
                     request.resource.data.auteurId == request.auth.uid;
    }
  }
}
```

## Instructions d'installation

1. Aller dans la console Firebase: https://console.firebase.google.com/project/applicationderecette-bcaa6/firestore/rules
2. Copier les règles Firestore ci-dessus et coller dans l'éditeur
3. Cliquer sur "Publier"

## Notes

- Pour le développement, ces règles permettent à tout utilisateur connecté de lire les recettes
- Pour la production, envisager des règles plus strictes (ex: validation des données)
- Les images sont stockées en base64 dans Firestore (limite: 1 Mo par document Firestore)
- Si besoin de plus d'espace, activer Firebase Storage (plan Blaze payant)
