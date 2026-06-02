const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getProfile, updateProfile } = require('../controllers/userController');
const { profileValidator } = require('../utils/validators');

router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, profileValidator, updateProfile);

module.exports = router;
