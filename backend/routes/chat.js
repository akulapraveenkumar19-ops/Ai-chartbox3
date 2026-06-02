const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getChatHistory, getChatById, deleteChat, sendMessage } = require('../controllers/chatController');
const { chatValidator } = require('../utils/validators');

router.post('/send', authMiddleware, chatValidator, sendMessage);
router.get('/history', authMiddleware, getChatHistory);
router.get('/:id', authMiddleware, getChatById);
router.delete('/:id', authMiddleware, deleteChat);

module.exports = router;
