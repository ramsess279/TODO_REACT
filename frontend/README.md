# Application Todo avec Gestion des Tâches

Cette application est une plateforme de gestion des tâches avec authentification, upload de fichiers (images/audio), délégation de tâches, et suivi d'historique.

## Fonctionnalités Principales

### 1. Authentification Utilisateur
- Connexion et déconnexion
- Inscription d'utilisateurs
- Vérification des tokens JWT
- **Fichiers :**
  - Backend: `backend/src/routes/AuthRoute.ts`, `backend/src/controllers/Auth.controller.ts`, `backend/src/repositories/Auth.repository.ts`, `backend/src/services/AuthService.ts`, `backend/src/middlewares/auth.middleware.ts`
  - Frontend: `frontend/src/components/Login.jsx`, `frontend/src/services/api.js`

### 2. Gestion des Utilisateurs
- Création et gestion des comptes utilisateur
- Récupération des informations utilisateur
- **Fichiers :**
  - Backend: `backend/src/routes/UserRoute.ts`, `backend/src/controllers/UserController.ts`, `backend/src/repositories/User.repository.ts`, `backend/src/services/UserService.ts`
  - Frontend: `frontend/src/services/api.js`

### 3. Création de Tâches
- Création de tâches avec titre, description, statut
- Upload d'images et fichiers audio
- Assignation à d'autres utilisateurs
- **Fichiers :**
  - Backend: `backend/src/routes/TaskRoute.ts`, `backend/src/controllers/Task.controller.ts`, `backend/src/repositories/Task.repository.ts`, `backend/src/services/TaskService.ts`, `backend/src/middlewares/upload.middleware.ts`
  - Frontend: `frontend/src/components/TaskForm.jsx`, `frontend/src/services/api.js`

### 4. Affichage des Tâches
- Liste paginée des tâches de l'utilisateur
- Affichage détaillé des cartes de tâches
- Images, audio, et informations des tâches
- **Fichiers :**
  - Backend: `backend/src/controllers/Task.controller.ts` (méthode getAll)
  - Frontend: `frontend/src/components/TaskList.jsx`, `frontend/src/components/TaskCard.jsx`, `frontend/src/components/TaskImage.jsx`, `frontend/src/components/TaskContent.jsx`, `frontend/src/components/TaskFooter.jsx`, `frontend/src/components/TaskAssigned.jsx`

### 5. Modification des Tâches
- Édition du titre, description, statut
- Changement de statut (À faire, En cours, Terminée)
- Upload de nouveaux fichiers
- **Fichiers :**
  - Backend: `backend/src/controllers/Task.controller.ts` (méthode update)
  - Frontend: `frontend/src/components/TaskForm.jsx`, `frontend/src/components/TaskFooter.jsx`

### 6. Suppression de Tâches
- Suppression des tâches avec vérification des permissions
- **Fichiers :**
  - Backend: `backend/src/controllers/Task.controller.ts` (méthode delete)
  - Frontend: `frontend/src/components/TaskFooter.jsx`

### 7. Délégation de Tâches
- Délégation de tâches à d'autres utilisateurs
- Gestion des permissions de délégation
- **Fichiers :**
  - Backend: `backend/src/controllers/Task.controller.ts` (méthode delegate), `backend/src/services/TaskService.ts`
  - Frontend: `frontend/src/services/api.js`

### 8. Assignation de Tâches
- Assignation de tâches à plusieurs utilisateurs
- Retrait d'assignations
- Affichage des utilisateurs assignés
- **Fichiers :**
  - Backend: `backend/src/controllers/Task.controller.ts` (méthodes getAssignees, removeAssignee)
  - Frontend: `frontend/src/components/TaskAssigned.jsx`, `frontend/src/services/api.js`

### 9. Suivi d'Historique
- Enregistrement des actions sur les tâches
- Récupération de l'historique
- **Fichiers :**
  - Backend: `backend/src/routes/HistoryRoute.ts`, `backend/src/controllers/HistoryController.ts`, `backend/src/repositories/HistoryRepository.ts`, `backend/src/services/HistoryService.ts`
  - Frontend: `frontend/src/services/api.js`

### 10. Fonctionnalités Administrateur
- Vue d'ensemble de toutes les tâches
- Statistiques de l'application
- Gestion avancée des utilisateurs
- **Fichiers :**
  - Backend: `backend/src/controllers/Task.controller.ts` (méthodes getAllTasks, getStats), `backend/src/controllers/UserController.ts`
  - Frontend: `frontend/src/services/api.js`

### 11. Gestion des Fichiers
- Upload et stockage d'images et audio
- Service des fichiers statiques
- **Fichiers :**
  - Backend: `backend/src/middlewares/upload.middleware.ts`, `backend/src/index.ts` (static files)
  - Frontend: Composants d'affichage des médias

### 12. Planification des Tâches
- Dates de début et fin optionnelles pour les tâches
- Affichage des dates dans les cartes de tâches
- **Fichiers :**
  - Backend: `backend/prisma/schema.prisma` (champs startDate, endDate)
  - Frontend: `frontend/src/components/TaskForm.jsx`, `frontend/src/components/TaskContent.jsx`

### 13. Système de Notifications
- Notifications automatiques lors des changements de statut
- Notifications pour les tâches déléguées
- Interface avec cloche et compteur de notifications non lues
- **Fichiers :**
  - Backend: `backend/src/repositories/Notification.repository.ts`, `backend/src/services/NotificationService.ts`, `backend/src/controllers/NotificationController.ts`, `backend/src/routes/NotificationRoute.ts`, `backend/src/services/TaskService.ts` (logique de notification)
  - Frontend: `frontend/src/components/NotificationDropdown.jsx`, `frontend/src/services/api.js` (notificationService), `frontend/src/components/TaskList.jsx` (intégration)

### 14. Gestion Automatisée des Tâches
- **Affichage du temps restant** : Indicateur visuel du temps avant échéance dans les cartes
- **Notifications automatiques d'échéance** : Alertes 24h et 1h avant expiration
- **Mise à jour automatique** : Tâches expirées marquées automatiquement comme terminées
- **Service d'automatisation** : Vérifications toutes les 30 minutes en arrière-plan
- **Fichiers :**
  - Backend: `backend/src/services/AutomationService.ts`, `backend/src/services/NotificationService.ts` (méthodes checkDeadlinesAndNotify, updateExpiredTasks), `backend/src/repositories/Notification.repository.ts` (nouvelles méthodes), `backend/src/index.ts` (démarrage automatique)
  - Frontend: `frontend/src/components/TimeRemaining.jsx`, `frontend/src/components/TaskContent.jsx` (intégration)

## Architecture

### Backend (Node.js + Express + Prisma + SQLite)
- **Serveur principal :** `backend/src/index.ts`
- **Base de données :** `backend/prisma/schema.prisma`
- **Routes :** `backend/src/routes/`
- **Contrôleurs :** `backend/src/controllers/`
- **Services métier :** `backend/src/services/`
- **Repositories :** `backend/src/repositories/`
- **Middlewares :** `backend/src/middlewares/`

### Frontend (React + Vite + Tailwind CSS)
- **Point d'entrée :** `frontend/src/main.jsx`
- **Application principale :** `frontend/src/App.jsx`
- **Composants :** `frontend/src/components/`
- **Services API :** `frontend/src/services/api.js`
- **Styles :** `frontend/src/App.css`, `frontend/src/index.css`

## 🚀 Installation & Démarrage

### Prérequis
- Node.js 18+
- npm ou yarn
- Git

### Installation Automatique (Recommandé)
```bash
# Cloner le repository
git clone https://github.com/votre-username/task-manager.git
cd task-manager

# Lancer le script de configuration automatique
chmod +x setup.sh
./setup.sh
```

### Installation Manuelle
```bash
# Cloner le repository
git clone https://github.com/votre-username/task-manager.git
cd task-manager

# Backend
cd backend
npm install
cp .env.example .env  # Modifier les valeurs si nécessaire
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed

# Frontend
cd ../frontend
npm install
```

### Lancement
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Comptes de Test
- **Rama** : login: `rama`, password: `rama123`
- **Aly** : login: `aly`, password: `aly123`

### Données de Test
- **20 tâches** créées (10 par utilisateur)
- **Tâches avec échéances variées** : certaines expirées, urgentes, planifiées
- **2 délégations** : Aly a délégué 2 tâches à Rama
- **Notifications automatiques** générées pour les échéances proches

### Fonctionnalités Disponibles
- ✅ Authentification utilisateur
- ✅ Gestion complète des tâches (CRUD)
- ✅ Upload d'images et fichiers audio
- ✅ Délégation de tâches entre utilisateurs
- ✅ Système de notifications temps réel
- ✅ Planification avec dates de début/fin
- ✅ Interface responsive avec Tailwind CSS
- ✅ Pagination et filtres avancés
- ✅ Historique des actions
- ✅ Statistiques et tableaux de bord

## Technologies Utilisées
- **Backend :** Node.js, Express, Prisma, SQLite, JWT, Multer
- **Frontend :** React, Vite, Tailwind CSS, Axios
- **Base de données :** SQLite avec Prisma ORM
