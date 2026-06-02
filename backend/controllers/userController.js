const { validationResult } = require('express-validator');
const db = require('../config/db');

const getProfile = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({ user: rows[0] });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch profile', error: error.message });
  }
};

const updateProfile = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  const { name, email } = req.body;
  try {
    const [existing] = await db.execute('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.id]);
    if (existing.length) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    await db.execute('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, req.user.id]);
    return res.json({ message: 'Profile updated successfully', user: { id: req.user.id, name, email } });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update profile', error: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile
};
