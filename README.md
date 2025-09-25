
# TaskManager - Application de Gestion de Tâches

Une application moderne de gestion de tâches avec interface utilisateur intuitive, système de notifications automatiques et gestion des dates d'échéance.

## Fonctionnalités

- Création, modification et suppression de tâches
- Assignation de tâches à d'autres utilisateurs
- Système de délégation avec permissions
- Notifications automatiques d'échéance
- Gestion automatique du statut des tâches expirées
- Upload d'images et d'audios
- Interface responsive et moderne

## Installation et Configuration

### Prérequis

- Node.js (version 16 ou supérieure)
- npm

### Configuration Automatique

1. Clonez le repository :
```bash
git clone <url-du-repo>
cd taskmanager
```

2. Exécutez le script d'installation suivant :
```bash
#!/bin/bash

# Vérifier si Node.js est installé
if ! command -v node &> /dev/null; then
    echo "Node.js n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Vérifier si npm est installé
if ! command -v npm &> /dev/null; then
    echo "npm n'est pas installé. Veuillez l'installer d'abord."
    exit 1
fi

# Backend
cd backend
npm install

# Copier .env.example vers .env si .env n'existe pas
if [ ! -f .env ]; then
    cp .env.example .env
fi

# Générer le client Prisma
npx prisma generate

# Appliquer les migrations
npx prisma migrate dev --name init

# Lancer le seeding
npx prisma db seed

cd ..

# Frontend
cd frontend
npm install

cd ..
```

Le script va automatiquement :
- Installer les dépendances pour le backend et frontend
- Créer le fichier `.env` à partir de `.env.example`
- Générer le client Prisma
- Appliquer les migrations de base de données
- Lancer le seeding avec des données de test

### Configuration Manuelle (si nécessaire)

Si vous préférez configurer manuellement :

#### Backend
```bash
cd backend
npm install

# Copier et configurer l'environnement
cp .env.example .env
# Editez .env pour définir ACCESS_SECRET

# Générer Prisma client
npx prisma generate

# Appliquer migrations
npx prisma migrate dev --name init

# Seeding des données
npx prisma db seed
```

#### Frontend
```bash
cd frontend
npm install
```

## Démarrage de l'Application

### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

## Comptes de Test

Après l'installation, les comptes suivants sont disponibles :

- **Administrateur** : login=`admin`, password=`admin123`
- **Rama** : login=`rama`, password=`rama123`
- **Amy** : login=`amy`, password=`amy123`

## URLs d'Accès

- **Frontend** : http://localhost:5173
- **Backend API** : http://localhost:3010
- **Prisma Studio** : `npx prisma studio` (dans le dossier backend)

## Données de Test

Le seeding crée automatiquement :
- 14 tâches avec images professionnelles
- Différents statuts (A_FAIRE, EN_COURS, TERMINEE)
- Dates d'échéance variées
- Système de délégation
- Notifications d'exemple

## Technologies Utilisées

- **Frontend** : React, Vite, Tailwind CSS
- **Backend** : Node.js, Express, TypeScript
- **Base de données** : SQLite avec Prisma ORM
- **Authentification** : JWT
- **Upload de fichiers** : Multer

## Scripts Disponibles

### Backend
- `npm run dev` : Démarre le serveur en mode développement
- `npm run build` : Build pour la production
- `npm run start` : Démarre le serveur en production

### Frontend
- `npm run dev` : Démarre le serveur de développement Vite
- `npm run build` : Build pour la production
- `npm run preview` : Prévisualisation du build

## Structure du Projet

```
taskmanager/
├── backend/                 # API Node.js/Express
│   ├── src/
│   │   ├── controllers/     # Logique métier
│   │   ├── services/        # Services métier
│   │   ├── repositories/    # Accès base de données
│   │   ├── routes/          # Routes API
│   │   └── middlewares/     # Middlewares Express
│   ├── prisma/              # Configuration base de données
│   └── public/uploads/      # Fichiers uploadés
├── frontend/                # Application React
│   ├── src/
│   │   ├── components/      # Composants React
│   │   ├── services/        # Services API
│   │   └── pages/           # Pages de l'application
│   └── public/              # Assets statiques
└── setup.sh                 # Script d'installation automatique
```

## Fonctionnalités Avancées

### Notifications Automatiques
- Alertes 24h avant l'échéance
- Rappels urgents 1h avant
- Marquage automatique des tâches expirées

### Gestion des Permissions
- Système de délégation
- Contrôle d'accès par tâche
- Historique des modifications

### Interface Utilisateur
- Design responsive
- Animations fluides
- Gestion d'images optimisée

## Contribution

1. Fork le projet
2. Créez une branche pour votre fonctionnalité
3. Committez vos changements
4. Poussez vers la branche
5. Ouvrez une Pull Request

## Licence

Ce projet est sous licence MIT.