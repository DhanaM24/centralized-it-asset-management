const pool = require("../config/db");
const notificationModel = require("../models/notificationModel");

const getStaffUserIds = async () => {
  const result = await pool.query(
    `SELECT user_id
     FROM users
     WHERE is_active = TRUE
       AND role IN ('Admin', 'IT Staff')`
  );
  return result.rows.map((row) => row.user_id);
};

const notifyUsers = async ({ userIds, title, message, type, related_issue_id, excludeUserId }) => {
  const uniqueIds = [...new Set((userIds || []).filter((id) => id && Number(id) !== Number(excludeUserId)))];
  if (!uniqueIds.length) return;

  try {
    await notificationModel.createMany(
      uniqueIds.map((user_id) => ({
        user_id,
        title,
        message,
        type,
        related_issue_id,
      }))
    );
  } catch (error) {
    console.error("Failed to create notifications:", error);
  }
};

const notifyStaff = async ({ title, message, type, related_issue_id, excludeUserId }) => {
  const staffIds = await getStaffUserIds();
  await notifyUsers({
    userIds: staffIds,
    title,
    message,
    type,
    related_issue_id,
    excludeUserId,
  });
};

module.exports = {
  getStaffUserIds,
  notifyUsers,
  notifyStaff,
};
