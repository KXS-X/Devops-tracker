const express = require('express');
const router = express.Router({ mergeParams: true });
const messageController = require('../controllers/messageController');
const { authenticateToken } = require('../middlewares/auth');
const { requireProjectRole } = require('../middlewares/role');
const { validateBody } = require('../middlewares/validate');

router.use(authenticateToken);
router.use(requireProjectRole());

// Historique des messages du projet
router.get('/', messageController.getProjectMessages);

// Envoi d'un message (REST fallback)
router.post('/', validateBody(['content']), messageController.sendMessage);

module.exports = router;
