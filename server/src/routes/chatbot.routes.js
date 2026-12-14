/**
 * CRAVE AI — Chatbot Routes
 * Router for chatbot endpoint
 */
const express = require('express');
const router = express.Router();
const { askChatbot } = require('../controllers/chatbot.controller');

// POST /api/chatbot/ask
router.post('/ask', askChatbot);

module.exports = router;
