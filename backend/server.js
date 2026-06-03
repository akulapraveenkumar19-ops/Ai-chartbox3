const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const db = require('./config/db');
const { createUserTable } = require('./models/User');
const { createChatTable } = require('./models/Chat');
const apiLimiter = require('./middleware/rateLimiter');

dotenv.config();

if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV !== 'production') {
    console.warn('WARNING: JWT_SECRET is not set. Using default development secret from backend/.env.example.');
    process.env.JWT_SECRET = 'change_this_secret';
  } else {
    console.error('ERROR: JWT_SECRET must be configured in backend/.env when NODE_ENV=production.');
    process.exit(1);
  }
}

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const chatRoutes = require('./routes/chat');

const app = express();

app.use(helmet());
// Allow frontend origin(s). In development accept any local dev origin so Vite proxy or
// different host variants (localhost / 127.0.0.1) won't be blocked.
const FRONTEND_URL = process.env.FRONTEND_URL;
if (process.env.NODE_ENV !== 'production') {
  app.use(cors({ origin: true, credentials: true }));
} else {
  const allowed = FRONTEND_URL ? [FRONTEND_URL] : ['http://localhost:3000'];
  app.use(cors({ origin: allowed, credentials: true }));
}
app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true }));
// Simple request logger in development to aid debugging
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    if (req.method === 'POST' || req.method === 'PUT') {
      console.log(`[DEV] ${req.method} ${req.path} - body:`, req.body);
    } else {
      console.log(`[DEV] ${req.method} ${req.path}`);
    }
    next();
  });
}
app.use(cookieParser());
app.use(apiLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/chat', chatRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use((req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server Error', error: err.message });
});

const initDatabase = async () => {
  try {
    await db.initialize();
    await createUserTable();
    await createChatTable();
    console.log('Database initialized successfully.');
  } catch (error) {
    console.error('Database initialization error:');
    console.error(error);

    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('MySQL access denied. Check backend/.env DB_USER and DB_PASSWORD.');
      console.error('If you are using the placeholder password value, remove it or replace it with your real MySQL password.');
    }

    process.exit(1);
  }
};

const PORT = process.env.PORT || 5000;
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`AI Chatbot backend listening on http://localhost:${PORT}`);
  });
});
