const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const db = require('../config/db');

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign({ id: userId }, secret, { expiresIn: '7d' });
};

const register = async (req, res) => {
  console.log('Register request body:', req.body);
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const validationMessage = errors.array().map((error) => error.msg).join(', ');
    return res.status(422).json({ message: validationMessage, errors: errors.array() });
  }

  const { name, email, password } = req.body;
  try {
    const [existing] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );

    const token = signToken(result.insertId);
    return res.status(201).json({ token, user: { id: result.insertId, name, email } });
  } catch (error) {
    console.error('Register error:', error);
    if (error.message === 'JWT_SECRET is not configured') {
      return res.status(500).json({ message: 'Registration failed because JWT_SECRET is not configured. Please add JWT_SECRET to backend/.env.' });
    }
    return res.status(500).json({ message: 'Registration failed' });
  }
};

const login = async (req, res) => {
  console.log('Login request body:', req.body);
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const validationMessage = errors.array().map((error) => error.msg).join(', ');
    return res.status(422).json({ message: validationMessage, errors: errors.array() });
  }

  const { email, password } = req.body;
  try {
    const [rows] = await db.execute('SELECT id, name, email, password FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user.id);
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Login failed' });
  }
};

const logout = async (req, res) => {
  return res.json({ message: 'Logged out successfully' });
};

module.exports = {
  register,
  login,
  logout
};
