const { validationResult } = require('express-validator');
const OpenAI = require('openai');
const db = require('../config/db');

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const getChatHistory = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT id, title, created_at, updated_at FROM chats WHERE user_id = ? ORDER BY updated_at DESC', [req.user.id]);
    return res.json({ chats: rows });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load chat history', error: error.message });
  }
};

const getChatById = async (req, res) => {
  const chatId = req.params.id;
  try {
    const [rows] = await db.execute('SELECT id, title, messages, created_at, updated_at FROM chats WHERE id = ? AND user_id = ?', [chatId, req.user.id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Chat not found' });
    }
    return res.json({ chat: rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load chat', error: error.message });
  }
};

const deleteChat = async (req, res) => {
  const chatId = req.params.id;
  try {
    const [result] = await db.execute('DELETE FROM chats WHERE id = ? AND user_id = ?', [chatId, req.user.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Chat not found' });
    }
    return res.json({ message: 'Chat deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete chat', error: error.message });
  }
};

const parseMessages = (raw) => {
  if (!raw) return [];
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch (error) {
      console.warn('Failed to parse stored messages:', error.message);
      return [];
    }
  }
  return Array.isArray(raw) ? raw : [];
};

const sendMessage = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  const { message, title } = req.body;
  let chatId = req.body.chatId;
  try {
    let conversation = [
      { role: 'system', content: 'You are a professional AI assistant for a modern chatbot application.' }
    ];

    if (chatId) {
      const [rows] = await db.execute('SELECT messages FROM chats WHERE id = ? AND user_id = ?', [chatId, req.user.id]);
      if (!rows.length) {
        return res.status(404).json({ message: 'Chat session not found' });
      }
      const previous = parseMessages(rows[0].messages);
      conversation = conversation.concat(previous.map((message) => ({ role: message.role, content: message.content })));
    }

    conversation.push({ role: 'user', content: message });
    const response = await generateAiResponse(conversation);

    let updatedMessages = [];
    if (chatId) {
      const [rows] = await db.execute('SELECT messages FROM chats WHERE id = ? AND user_id = ?', [chatId, req.user.id]);
      if (rows.length) {
        updatedMessages = parseMessages(rows[0].messages);
      }
    }
    updatedMessages.push({ role: 'user', content: message, createdAt: new Date() });
    updatedMessages.push({ role: 'assistant', content: response, createdAt: new Date() });

    if (chatId) {
      await db.execute('UPDATE chats SET messages = ?, title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?', [JSON.stringify(updatedMessages), title || `Chat ${new Date().toLocaleString()}`, chatId, req.user.id]);
    } else {
      const [result] = await db.execute('INSERT INTO chats (user_id, title, messages) VALUES (?, ?, ?)', [req.user.id, title || `Chat ${new Date().toLocaleString()}`, JSON.stringify(updatedMessages)]);
      chatId = result.insertId;
    }

    return res.json({ chatId, message: response });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to send message', error: error.message });
  }
};

const generateAiResponse = async (conversation) => {
  try {
    // Detect direct creator/author queries and respond with a fixed answer
    const lastUserMessage = Array.isArray(conversation)
      ? [...conversation].reverse().find((m) => m.role === 'user')
      : null;
    const lastText = lastUserMessage?.content || '';
    const creatorRegex = /\bwho\s+(?:built|created|made|developed|programmed)\b/i;
    const creatorPhraseRegex = /\bwho\s+(?:is|was)\s+the\s+(?:creator|author|developer)\b/i;
    if (creatorRegex.test(lastText) || creatorPhraseRegex.test(lastText) || /who\s+(?:made|built)\s+(?:this|you|me)\b/i.test(lastText) || /who\s+created\s+you\b/i.test(lastText)) {
      return 'Pranav created me.';
    }

    if (process.env.OPENAI_API_KEY && openai) {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: conversation,
        temperature: 0.8,
        max_tokens: 280
      });
      return completion.choices?.[0]?.message?.content?.trim() || 'I did not understand. Can you rephrase?';
    }
    return 'Hello! I am your AI chatbot. Please provide your message and I will help you right away.';
  } catch (error) {
    console.error('OpenAI request failed:', error?.response || error);
    return 'There was a problem generating a response. Please try again later.';
  }
};

module.exports = {
  getChatHistory,
  getChatById,
  deleteChat,
  sendMessage
};
