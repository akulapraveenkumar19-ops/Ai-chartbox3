# AI Chatbot Website

Full-stack AI Chatbot Website built with React.js frontend, Node.js + Express backend, and MySQL database.

## Setup

### Backend
1. Open `backend/.env.example` and create `backend/.env`.
2. Fill in your MySQL credentials and JWT secret.
   - `DB_HOST` should be your MySQL host (usually `127.0.0.1` or `localhost`).
   - `DB_USER` should be a dedicated MySQL account such as `chatbot_user`.
   - `DB_PASSWORD` should be the password for that account.
   - If you are using MySQL root locally instead, set `DB_USER=root` and the correct password or leave `DB_PASSWORD` blank if root has no password.
3. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```

### Troubleshooting
- If you see `Access denied for user 'root'@'localhost' (using password: NO)`, your `DB_PASSWORD` is missing or incorrect.
- If you see `Access denied for user 'root'@'localhost' (using password: YES)`, the password in `backend/.env` is wrong.
- If you left `DB_PASSWORD=your_mysql_password` in `backend/.env`, the app will treat it as a placeholder and try using an empty password in development.
- To fix it, update `backend/.env` with the correct MySQL password or use a dedicated MySQL user with permissions for `ai_chatbot`.
- To create a dedicated MySQL user:
  ```sql
  CREATE DATABASE IF NOT EXISTS ai_chatbot;
  CREATE USER 'chatbot_user'@'localhost' IDENTIFIED BY 'your_password';
  GRANT ALL PRIVILEGES ON ai_chatbot.* TO 'chatbot_user'@'localhost';
  FLUSH PRIVILEGES;
  ```
- Then use these values in `backend/.env`:
  ```env
  DB_USER=chatbot_user
  DB_PASSWORD=your_password
  ```

### Frontend
1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the frontend app:
   ```bash
   npm run dev
   ```

### Optional
- Add `OPENAI_API_KEY` to `backend/.env` to enable AI responses through OpenAI.
- If no OpenAI key is configured, the backend returns a friendly fallback AI message.

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/chat/send`
- `GET /api/chat/history`
- `GET /api/chat/:id`
- `DELETE /api/chat/:id`
- `GET /api/user/profile`
- `PUT /api/user/profile`

## Features

- Responsive modern UI with Tailwind CSS
- Light/Dark mode toggle
- Login/Register authentication
- Chat history and session management
- Voice input and text-to-speech output
- Markdown rendering and copy message support
- JWT-based security and rate limiting
