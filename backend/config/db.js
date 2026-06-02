const mysql = require('mysql2/promise');
let sqlite3;
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const sqliteFile = path.resolve(__dirname, '../data/ai_chatbot.sqlite');
let driver = process.env.DB_DRIVER || 'mysql';
let pool = null;

const createMysqlPool = async () => {
  const dbPassword = process.env.DB_PASSWORD || '';
  return mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: dbPassword,
    database: process.env.DB_NAME || 'ai_chatbot',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
};

const openSqlite = () => {
  return new Promise((resolve, reject) => {
    if (!sqlite3) {
      try {
        sqlite3 = require('sqlite3');
      } catch (err) {
        return reject(new Error('sqlite3 module not installed. Run npm install sqlite3 or set DB_DRIVER=mysql to use MySQL.'));
      }
    }

    fs.mkdirSync(path.dirname(sqliteFile), { recursive: true });
    const db = new sqlite3.Database(sqliteFile, (err) => {
      if (err) {
        return reject(err);
      }
      db.exec('PRAGMA foreign_keys = ON', (pragmaErr) => {
        if (pragmaErr) {
          return reject(pragmaErr);
        }
        resolve(db);
      });
    });
  });
};

const createSqlitePool = async () => {
  const db = await openSqlite();
  return {
    driver: 'sqlite',
    db
  };
};

const initialize = async () => {
  if (driver === 'sqlite') {
    pool = await createSqlitePool();
    return;
  }

  try {
    pool = await createMysqlPool();
    const connection = await pool.getConnection();
    connection.release();
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('MySQL connection failed. Falling back to SQLite for local development.');
      console.warn(error.message);
      process.env.DB_DRIVER = 'sqlite';
      driver = 'sqlite';
      pool = await createSqlitePool();
      return;
    }
    throw error;
  }
};

const execute = async (sql, params = []) => {
  if (!pool) {
    throw new Error('Database pool is not initialized');
  }

  if (pool.driver === 'sqlite') {
    const trimmed = sql.trim().toUpperCase();
    if (trimmed.startsWith('SELECT') || trimmed.startsWith('PRAGMA')) {
      return new Promise((resolve, reject) => {
        pool.db.all(sql, params, (err, rows) => {
          if (err) {
            return reject(err);
          }
          resolve([rows, []]);
        });
      });
    }

    return new Promise((resolve, reject) => {
      pool.db.run(sql, params, function (err) {
        if (err) {
          return reject(err);
        }
        resolve([{ insertId: this.lastID, affectedRows: this.changes }, []]);
      });
    });
  }

  return pool.execute(sql, params);
};

const verifyConnection = async () => {
  if (!pool) {
    throw new Error('Database pool is not initialized');
  }

  if (pool.driver === 'sqlite') {
    return;
  }

  const connection = await pool.getConnection();
  connection.release();
};

const getDriver = () => driver;

module.exports = {
  initialize,
  execute,
  verifyConnection,
  getDriver
};
