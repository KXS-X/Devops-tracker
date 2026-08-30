const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');
const { authenticateToken } = require('../middlewares/auth');

// Endpoint public pour recevoir les événements GitHub réels
router.post('/github', webhookController.handleGitHubWebhook);

// Endpoint spécifique à un projet
router.post('/projects/:projectId/github', webhookController.handleGitHubWebhook);

// Endpoint de simulation (authentifié) pour tester les notifications de push sans tunnel GitHub public
router.post('/simulate', authenticateToken, webhookController.simulateGitHubPush);

module.exports = router;
