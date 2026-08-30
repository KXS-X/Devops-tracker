const prisma = require('../utils/prisma');
const { getIO } = require('../sockets/socketHandler');

/**
 * Récupère l'historique des messages de chat d'un projet
 */
async function getProjectMessages(req, res) {
  try {
    const { projectId } = req.params;
    const limit = parseInt(req.query.limit) || 100;

    const messages = await prisma.message.findMany({
      where: { projectId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            role: true
          }
        }
      },
      orderBy: { createdAt: 'asc' },
      take: limit
    });

    return res.status(200).json({
      success: true,
      data: { messages }
    });
  } catch (error) {
    console.error('Erreur getProjectMessages:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des messages.'
    });
  }
}

/**
 * Envoi d'un message via REST (alternative ou fallback au websocket)
 */
async function sendMessage(req, res) {
  try {
    const { projectId } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Le contenu du message ne peut pas être vide.'
      });
    }

    const message = await prisma.message.create({
      data: {
        content: content.trim(),
        projectId,
        userId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            role: true
          }
        }
      }
    });

    // Émettre en temps réel sur le salon Socket.io si disponible
    const io = getIO();
    if (io) {
      io.to(`project_${projectId}`).emit('new_message', message);
    }

    return res.status(201).json({
      success: true,
      data: { message }
    });
  } catch (error) {
    console.error('Erreur sendMessage:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi du message.'
    });
  }
}

module.exports = {
  getProjectMessages,
  sendMessage
};
