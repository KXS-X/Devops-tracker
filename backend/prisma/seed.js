const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Démarrage du seed de la base de données...');

  // Nettoyage préalable (optionnel pour éviter les duplications lors des ré-exécutions)
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // Hachage des mots de passe par défaut
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('Admin123!', salt);
  const defaultPassword = await bcrypt.hash('Password123!', salt);

  // 1. Création des Utilisateurs
  const adminUser = await prisma.user.create({
    data: {
      name: 'Super Administrateur',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    }
  });

  const chefUser = await prisma.user.create({
    data: {
      name: 'Alice Martin (Chef de Projet)',
      email: 'chef@example.com',
      password: defaultPassword,
      role: 'USER',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
    }
  });

  const devUser = await prisma.user.create({
    data: {
      name: 'Bob Dupont (Lead Dev)',
      email: 'dev@example.com',
      password: defaultPassword,
      role: 'USER',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    }
  });

  const designerUser = await prisma.user.create({
    data: {
      name: 'Clara Bernard (UI/UX)',
      email: 'designer@example.com',
      password: defaultPassword,
      role: 'USER',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
    }
  });

  const membreUser = await prisma.user.create({
    data: {
      name: 'David Lefebvre (QA Tester)',
      email: 'membre@example.com',
      password: defaultPassword,
      role: 'USER',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
    }
  });

  console.log('✅ Utilisateurs créés avec succès :');
  console.log('   - Admin: admin@example.com / Admin123!');
  console.log('   - Chef de Projet: chef@example.com / Password123!');
  console.log('   - Développeur: dev@example.com / Password123!');
  console.log('   - Designer: designer@example.com / Password123!');
  console.log('   - Membre: membre@example.com / Password123!');

  // 2. Création de Projets de Démonstration
  const project1 = await prisma.project.create({
    data: {
      name: 'DevOps Tracker Platform',
      description: 'Plateforme collaborative agile de suivi des tâches, intégration continue et webhooks GitHub.',
      githubRepo: 'samso/Devops-tracker',
      webhookSecret: 'secret_webhook_12345',
      createdById: chefUser.id,
      members: {
        create: [
          { userId: chefUser.id, role: 'CHEF_DE_PROJET' },
          { userId: devUser.id, role: 'DEVELOPPEUR' },
          { userId: designerUser.id, role: 'DESIGNER' },
          { userId: membreUser.id, role: 'MEMBRE' },
          { userId: adminUser.id, role: 'CHEF_DE_PROJET' }
        ]
      }
    }
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Application Mobile Cloud',
      description: 'Refonte de l interface utilisateur et synchronisation des données hors-ligne.',
      githubRepo: 'samso/cloud-mobile-app',
      webhookSecret: 'secret_mobile_54321',
      createdById: chefUser.id,
      members: {
        create: [
          { userId: chefUser.id, role: 'CHEF_DE_PROJET' },
          { userId: devUser.id, role: 'DEVELOPPEUR' },
          { userId: designerUser.id, role: 'DESIGNER' }
        ]
      }
    }
  });

  console.log('✅ Projets et membres créés.');

  // 3. Création des Tâches
  await prisma.task.createMany({
    data: [
      {
        title: 'Configurer l environnement Docker & PostgreSQL',
        description: 'Mettre en place docker-compose avec service postgres, backend et frontend.',
        status: 'TERMINE',
        priority: 'HAUTE',
        projectId: project1.id,
        assignedToId: devUser.id,
        createdById: chefUser.id
      },
      {
        title: 'Implémenter l authentification JWT et le contrôle des rôles',
        description: 'Sécuriser les routes Express et gérer les rôles ADMIN et projets.',
        status: 'TERMINE',
        priority: 'HAUTE',
        projectId: project1.id,
        assignedToId: devUser.id,
        createdById: chefUser.id
      },
      {
        title: 'Créer les maquettes UI/UX du Kanban et du Chat',
        description: 'Concevoir un design épuré, mode sombre élégant et composants glassmorphism.',
        status: 'TERMINE',
        priority: 'MOYENNE',
        projectId: project1.id,
        assignedToId: designerUser.id,
        createdById: chefUser.id
      },
      {
        title: 'Intégrer le Webhook GitHub avec notifications temps réel',
        description: 'Gérer la réception des événements push et notifier automatiquement tous les membres via Socket.io.',
        status: 'EN_COURS',
        priority: 'HAUTE',
        projectId: project1.id,
        assignedToId: devUser.id,
        createdById: chefUser.id
      },
      {
        title: 'Développer le composant de Chat Socket.io par salon projet',
        description: 'Historisation en base PostgreSQL et indicateurs de présence / écriture.',
        status: 'EN_COURS',
        priority: 'MOYENNE',
        projectId: project1.id,
        assignedToId: devUser.id,
        createdById: chefUser.id
      },
      {
        title: 'Tester les cas limites du bouton "Je n ai pas de tâche"',
        description: 'Vérifier la bonne émission de l alerte temps réel vers les chefs de projet.',
        status: 'A_FAIRE',
        priority: 'BASSE',
        projectId: project1.id,
        assignedToId: membreUser.id,
        createdById: chefUser.id
      },
      {
        title: 'Optimisation SEO et accessibilité du Back-Office Admin',
        description: 'Vérifier les balises sémantiques, les contrastes et les métriques de performance.',
        status: 'A_FAIRE',
        priority: 'BASSE',
        projectId: project1.id,
        assignedToId: designerUser.id,
        createdById: chefUser.id
      }
    ]
  });

  console.log('✅ Tâches de test insérées.');

  // 4. Création de Messages de Chat
  await prisma.message.createMany({
    data: [
      {
        content: 'Bienvenue à tous sur le projet DevOps Tracker !',
        projectId: project1.id,
        userId: chefUser.id,
        createdAt: new Date(Date.now() - 3600000 * 2)
      },
      {
        content: 'La base de données PostgreSQL et Prisma sont configurées avec succès.',
        projectId: project1.id,
        userId: devUser.id,
        createdAt: new Date(Date.now() - 3600000 * 1.5)
      },
      {
        content: 'Super, j ai terminé la palette de couleurs et les maquettes des cartes de tâches.',
        projectId: project1.id,
        userId: designerUser.id,
        createdAt: new Date(Date.now() - 3600000 * 1)
      },
      {
        content: 'Parfait ! N hésitez pas à utiliser le bouton de signalement si vous terminez vos tâches avant l heure.',
        projectId: project1.id,
        userId: chefUser.id,
        createdAt: new Date(Date.now() - 1800000)
      }
    ]
  });

  console.log('✅ Messages de chat insérés.');

  // 5. Création de Notifications initiales
  await prisma.notification.createMany({
    data: [
      {
        userId: devUser.id,
        projectId: project1.id,
        type: 'TASK_ASSIGNED',
        title: 'Nouvelle tâche assignée',
        message: 'Alice Martin vous a assigné la tâche "Intégrer le Webhook GitHub avec notifications temps réel".',
        read: false
      },
      {
        userId: chefUser.id,
        projectId: project1.id,
        type: 'GITHUB_PUSH',
        title: 'Nouveau push sur le dépôt',
        message: 'Bob Dupont a poussé 2 commit(s) sur main : "feat: add socket.io real-time chat handlers"',
        data: JSON.stringify({
          repo: 'samso/Devops-tracker',
          branch: 'main',
          pusher: 'Bob Dupont',
          commit: 'feat: add socket.io real-time chat handlers'
        }),
        read: false
      },
      {
        userId: chefUser.id,
        projectId: project1.id,
        type: 'NO_TASK_SIGNAL',
        title: 'Membre disponible sans tâche',
        message: 'David Lefebvre a signalé qu il n a pas de tâche assignée en cours.',
        read: false
      }
    ]
  });

  console.log('✅ Notifications initiales créées.');
  console.log('🚀 Seed terminé avec succès !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
