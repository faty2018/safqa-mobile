# Safqa Mobile

Application mobile de veille et de réponse aux appels d'offres publics, développée avec React Native (Expo) et connectée au backend Safqa (Next.js + Supabase).

Cette application est le pendant mobile de [Safqa Web](https://github.com/faty2018/safqa-frontend), destinée aux utilisateurs d'entreprises pour consulter les appels d'offres, suivre leurs analyses IA et gérer leurs réponses en déplacement.

## Fonctionnalités

- **Authentification** : connexion sécurisée via Supabase Auth (réservée aux comptes entreprise)
- **Liste des appels d'offres** : recherche, filtres par catégorie (Travaux / Fournitures / Services) et par statut, pagination infinie
- **Fiche AO détaillée** : informations complètes du marché + analyse IA (montant estimé, délai, complexité, résumé, exigences clés, dates importantes)
- **Génération de réponse assistée par IA** : génération automatique d'une trame de réponse structurée à partir du profil de l'entreprise et de l'analyse de l'AO
- **Gestion des réponses** : liste des réponses en cours avec statuts (brouillon / en révision / soumis), édition des sections, export Word
- **Suivi d'AO** : ajout/retrait d'un appel d'offres à sa liste de suivi
- **Notifications** : badge de notifications non lues en temps réel

## Stack technique

- [Expo](https://expo.dev) / React Native avec Expo Router
- [Supabase](https://supabase.com) (authentification, base de données, temps réel)
- TypeScript
- Communication avec le backend web (Next.js) via API Routes pour les traitements nécessitant l'IA (génération de réponse)

## Installation

```bash
npm install
```

Créer un fichier `.env` à la racine avec les variables suivantes :

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_WEB_API_URL=
```

## Lancer le projet

```bash
npx expo start
```

Scanner le QR code avec l'application **Expo Go**, ou lancer sur un émulateur Android/iOS.

## Structure du projet

```
app/
  (auth)/          # Écrans d'authentification (login)
  (app)/            # Écrans principaux (liste AO, réponses, notifications)
  ao/[id].tsx        # Détail d'un appel d'offres
  reponses/[id].tsx  # Édition d'une réponse
components/          # Composants réutilisables (AOCard, FollowButton, ReponseEditor, ...)
contexts/            # Contexte d'authentification
lib/
  api/               # Fonctions d'appel à Supabase et à l'API web
  supabase.ts        # Client Supabase
```

## Auteur

Projet réalisé dans le cadre d'un stage de fin d'études (4ème année).
