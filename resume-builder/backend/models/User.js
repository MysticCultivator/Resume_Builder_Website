const db = require('../config/db');

const User = {
  create({ username, email, passwordHash }) {
    const stmt = db.prepare(
      `INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)`
    );
    const info = stmt.run(username, email, passwordHash);
    return User.findById(info.lastInsertRowid);
  },

  findByEmail(email) {
    return db.prepare(`SELECT * FROM users WHERE email = ?`).get(email);
  },

  findByUsername(username) {
    return db.prepare(`SELECT * FROM users WHERE username = ?`).get(username);
  },

  findById(id) {
    return db
      .prepare(`SELECT id, username, email, created_at FROM users WHERE id = ?`)
      .get(id);
  }
};

module.exports = User;
