import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Début du seeding avec les données propres...');

  // Nettoyer les données existantes (dans l'ordre inverse des dépendances)
  console.log(' Nettoyage des données existantes...');
  await prisma.notification.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.tache.deleteMany();
  await prisma.user.deleteMany();
  console.log(' Données nettoyées');

  // Créer les utilisateurs
  const hashedAdminPassword = await bcrypt.hash('admin123', 10);
  const hashedRamaPassword = await bcrypt.hash('rama123', 10);
  const hashedAmyPassword = await bcrypt.hash('amy123', 10);


  const admin = await prisma.user.upsert({
    where: { login: 'admin' },
    update: {},
    create: {
      fullname: 'Administrateur',
      login: 'admin',
      password: hashedAdminPassword,
    },
  });

  const rama = await prisma.user.upsert({
    where: { login: 'rama' },
    update: {},
    create: {
      fullname: 'rama',
      login: 'rama',
      password: hashedRamaPassword,
    },
  });

  const amy = await prisma.user.upsert({
    where: { login: 'amy' },
    update: {},
    create: {
      fullname: 'amy',
      login: 'amy',
      password: hashedAmyPassword,
    },
  });

  

  console.log(' Utilisateurs créés');

  // Créer des tâches propres et représentatives
  const tasks: any[] = [
    // 6 tâches pour Admin (toutes avec images professionnelles)
    {
      libelle: 'Planifier réunion équipe',
      description: 'Organiser la réunion hebdomadaire avec tous les membres de l\'équipe pour faire le point sur les avancées du projet.',
      status: 'A_FAIRE',
      userId: admin.id,
      photo: '/uploads/1758632633197-671846166.jpeg',
      audio: '/uploads/1758788847979-670683942.wav',
      startDate: new Date('2025-09-26T09:00:00.000Z'),
      endDate: new Date('2025-09-26T10:00:00.000Z'),
    },
    {
      libelle: 'Réviser budget Q4',
      description: 'Analyser les dépenses du trimestre et ajuster le budget pour les 3 prochains mois.',
      status: 'EN_COURS',
      userId: admin.id,
      photo: '/uploads/1758633781308-846250199.svg',
      audio: null,
      startDate: new Date('2025-09-25T14:00:00.000Z'),
      endDate: new Date('2025-09-27T17:00:00.000Z'),
    },
    {
      libelle: 'Mettre à jour documentation',
      description: 'Finaliser la documentation technique du nouveau module de reporting.',
      status: 'TERMINEE',
      userId: admin.id,
      photo: '/uploads/1758634097132-121838128.svg',
      audio: '/uploads/1758729676651-487975906.wav',
      startDate: new Date('2025-09-20T10:00:00.000Z'),
      endDate: new Date('2025-09-24T16:00:00.000Z'),
    },
    {
      libelle: 'Préparer présentation client',
      description: 'Créer les slides pour la démonstration du produit auprès du client potentiel.',
      status: 'A_FAIRE',
      userId: admin.id,
      photo: '/uploads/1758634492313-550021408.svg',
      audio: null,
      startDate: null, // Dates optionnelles
      endDate: null,
    },
    {
      libelle: 'Optimiser performance base de données',
      description: 'Analyser et améliorer les requêtes lentes identifiées dans les logs de production.',
      status: 'EN_COURS',
      userId: admin.id,
      photo: '/uploads/1758674227748-786785060.png',
      audio: null,
      startDate: new Date('2025-09-25T11:00:00.000Z'),
      endDate: null, // Date de fin optionnelle
    },
    {
      libelle: 'Former nouvelle recrue',
      description: 'Planifier et exécuter le programme de formation pour l\'intégration du nouveau développeur.',
      status: 'A_FAIRE',
      userId: admin.id,
      photo: '/uploads/1758674259630-834567253.svg',
      audio: '/uploads/1758799811458-41804083.wav',
      startDate: null,
      endDate: null,
    },

    // 6 tâches pour Rama (toutes avec images professionnelles)
    {
      libelle: 'Développer API authentification',
      description: 'Implémenter le système d\'authentification JWT avec gestion des sessions et sécurité renforcée.',
      status: 'EN_COURS',
      userId: rama.id,
      photo: '/uploads/1758674259630-834567253.svg',
      audio: null,
      startDate: new Date('2025-09-23T09:00:00.000Z'),
      endDate: new Date('2025-09-30T17:00:00.000Z'),
    },
    {
      libelle: 'Créer composants UI réutilisables',
      description: 'Développer une bibliothèque de composants React pour standardiser l\'interface utilisateur.',
      status: 'TERMINEE',
      userId: rama.id,
      photo: '/uploads/1758633792603-543237710.jpeg',
      audio: '/uploads/1758729676651-487975906.wav',
      startDate: new Date('2025-09-15T10:00:00.000Z'),
      endDate: new Date('2025-09-22T16:00:00.000Z'),
    },
    {
      libelle: 'Intégrer tests automatisés',
      description: 'Mettre en place la suite de tests unitaires et d\'intégration pour le frontend.',
      status: 'A_FAIRE',
      userId: rama.id,
      photo: '/uploads/1758631410072-713418125.png',
      audio: null,
      startDate: null,
      endDate: null,
    },
    {
      libelle: 'Optimiser chargement des images',
      description: 'Implémenter le lazy loading et la compression d\'images pour améliorer les performances.',
      status: 'EN_COURS',
      userId: rama.id,
      photo: '/uploads/1758729922826-333152026.svg',
      audio: '/uploads/1758729935197-803470976.jpeg',
      startDate: new Date('2025-09-25T13:00:00.000Z'),
      endDate: new Date('2025-09-28T15:00:00.000Z'),
    },
    {
      libelle: 'Documenter API endpoints',
      description: 'Rédiger la documentation complète des API REST avec exemples d\'utilisation.',
      status: 'A_FAIRE',
      userId: rama.id,
      photo: '/uploads/1758634097132-121838128.svg',
      audio: null,
      startDate: null,
      endDate: new Date('2025-10-05T12:00:00.000Z'), // Seulement date de fin
    },
    {
      libelle: 'Migrer vers TypeScript',
      description: 'Convertir progressivement le code JavaScript existant vers TypeScript pour plus de sécurité.',
      status: 'A_FAIRE',
      userId: rama.id,
      photo: '/uploads/1758799508617-313098595.svg',
      audio: '/uploads/1758799811458-41804083.wav',
      startDate: null,
      endDate: null,
    },

    // 2 tâches pour Amy (toutes avec images professionnelles)
    {
      libelle: 'Concevoir maquette mobile',
      description: 'Créer les maquettes responsive pour l\'application mobile en s\'inspirant du design system existant.',
      status: 'EN_COURS',
      userId: amy.id,
      photo: '/uploads/1758802906964-914858344.jpeg',
      audio: null,
      startDate: new Date('2025-09-24T09:00:00.000Z'),
      endDate: new Date('2025-10-01T17:00:00.000Z'),
    },
    {
      libelle: 'Analyser feedback utilisateurs',
      description: 'Collecter et analyser les retours des utilisateurs beta pour prioriser les améliorations.',
      status: 'A_FAIRE',
      userId: amy.id,
      photo: '/uploads/1758557751328-468953848.gif',
      audio: '/uploads/1758788847979-670683942.wav',
      startDate: null,
      endDate: null,
    },
  ];

  // Créer toutes les tâches
  const createdTasks: any[] = [];
  for (const taskData of tasks) {
    const task = await prisma.tache.create({
      data: taskData,
    });
    createdTasks.push(task);
  }

  console.log(' Tâches créées');

  // Créer quelques délégations représentatives
  const permissions = [
    { userId: rama.id, taskId: createdTasks[0].id }, // rama -> tâche admin 1
    { userId: amy.id, taskId: createdTasks[6].id },  // amy -> tâche rama 1
    { userId: admin.id, taskId: createdTasks[12].id }, // admin -> tâche amy 1
  ];

  for (const perm of permissions) {
    await prisma.permission.create({
      data: perm,
    });
  }

  console.log(' Permissions créées');

  // Créer quelques notifications représentatives
  const notifications = [
    {
      message: " La tâche \"Optimiser performance base de données\" arrive à échéance demain",
      userId: admin.id,
      taskId: createdTasks[4].id,
    },
    {
      message: " Tâche terminée : \"Mettre à jour documentation\"",
      userId: admin.id,
      taskId: createdTasks[2].id,
    },
  ];

  for (const notif of notifications) {
    await prisma.notification.create({
      data: notif,
    });
  }

  console.log(' Notifications créées');

  console.log(' Seeding terminé avec succès !');
  console.log(` Statistiques :`);
  console.log(`   - 3 utilisateurs créés`);
  console.log(`   - 14 tâches créées (6 Admin + 6 Rama + 2 Amy)`);
  console.log(`   - 3 délégations créées`);
  console.log(`   - 2 notifications créées`);
  console.log('');
  console.log(' Comptes de test :');
  console.log(`   - Admin: login="admin", password="admin123"`);
  console.log(`   - Rama: login="rama", password="rama123"`);
  console.log(`   - Amy: login="amy", password="amy123"`);
  console.log('');
  console.log(' Échantillon des tâches créées :');
  console.log(`   - Toutes les tâches ont des images`);
  console.log(`   - Certaines ont tous les champs (description, dates, audio)`);
  console.log(`   - D'autres montrent que les dates sont optionnelles`);
  console.log(`   - Différents statuts : A_FAIRE, EN_COURS, TERMINEE`);
}

main()
  .catch((e) => {
    console.error(' Erreur lors du seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });