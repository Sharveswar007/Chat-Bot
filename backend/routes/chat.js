const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  sendMessage,
  getHistory,
  getChat,
  updateChat,
  deleteMessage,
  deleteChat,
  clearHistory,
  toggleArchive
} = require('../controllers/chatController');

// Send message to AI
router.post('/send', auth, sendMessage);

// Get chat history with pagination and search
router.get('/history', auth, getHistory);

// Clear all chat history (must come before /:chatId routes)
router.delete('/clear-all', auth, clearHistory);
router.delete('/clear-history', auth, clearHistory);

// Legacy routes for backward compatibility
router.post('/send-message', auth, sendMessage);
router.delete('/message/:messageId', auth, (req, res, next) => {
  req.params.chatId = req.body.chatId || req.query.chatId;
  req.params.messageId = req.params.messageId;
  deleteMessage(req, res, next);
});

// Get specific chat with full messages
router.get('/:chatId', auth, getChat);

// Update chat (title, description, settings, tags)
router.put('/:chatId', auth, updateChat);

// Delete specific message
router.delete('/:chatId/messages/:messageId', auth, deleteMessage);

// Delete entire chat
router.delete('/:chatId', auth, deleteChat);

// Archive/unarchive chat
router.patch('/:chatId/archive', auth, toggleArchive);

module.exports = router;
