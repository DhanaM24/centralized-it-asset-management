const pool = require("../config/db");

const getByUser = async (userId) => {
  const result = await pool.query(
    `SELECT *
     FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC, notification_id DESC`,
    [userId]
  );
  return result.rows;
};

const countUnread = async (userId) => {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS unread
     FROM notifications
     WHERE user_id = $1 AND is_read = FALSE`,
    [userId]
  );
  return result.rows[0].unread;
};

const createMany = async (rows) => {
  if (!rows.length) return [];

  const values = [];
  const placeholders = rows.map((row, index) => {
    const offset = index * 5;
    values.push(
      row.user_id,
      row.title,
      row.message || null,
      row.type || "issue",
      row.related_issue_id || null
    );
    return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5})`;
  });

  const result = await pool.query(
    `INSERT INTO notifications (user_id, title, message, type, related_issue_id)
     VALUES ${placeholders.join(", ")}
     RETURNING *`,
    values
  );

  return result.rows;
};

const markRead = async (id, userId) => {
  const result = await pool.query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE notification_id = $1 AND user_id = $2
     RETURNING *`,
    [id, userId]
  );
  return result.rows[0];
};

const markAllRead = async (userId) => {
  await pool.query(
    `UPDATE notifications
     SET is_read = TRUE
     WHERE user_id = $1 AND is_read = FALSE`,
    [userId]
  );
};

module.exports = {
  getByUser,
  countUnread,
  createMany,
  markRead,
  markAllRead,
};
