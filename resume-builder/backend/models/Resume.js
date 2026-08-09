const db = require('../config/db');

function serializeRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    data: JSON.parse(row.data),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

const Resume = {
  create({ userId, title, data }) {
    const stmt = db.prepare(
      `INSERT INTO resumes (user_id, title, data) VALUES (?, ?, ?)`
    );
    const info = stmt.run(userId, title, JSON.stringify(data));
    return Resume.findById(info.lastInsertRowid);
  },

  findAllByUser(userId) {
    const rows = db
      .prepare(
        `SELECT * FROM resumes WHERE user_id = ? ORDER BY updated_at DESC`
      )
      .all(userId);
    return rows.map(serializeRow);
  },

  findById(id) {
    const row = db.prepare(`SELECT * FROM resumes WHERE id = ?`).get(id);
    return serializeRow(row);
  },

  update(id, { title, data }) {
    db.prepare(
      `UPDATE resumes SET title = ?, data = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(title, JSON.stringify(data), id);
    return Resume.findById(id);
  },

  delete(id) {
    return db.prepare(`DELETE FROM resumes WHERE id = ?`).run(id);
  }
};

module.exports = Resume;
