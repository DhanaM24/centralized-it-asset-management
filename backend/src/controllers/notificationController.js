const notificationModel = require("../models/notificationModel");

const getNotifications = async (req, res) => {
  try {
    const notifications = await notificationModel.getByUser(req.user.user_id);
    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve notifications" });
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const unread = await notificationModel.countUnread(req.user.user_id);
    res.json({ unread });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve unread count" });
  }
};

const readNotification = async (req, res) => {
  try {
    const notification = await notificationModel.markRead(req.params.id, req.user.user_id);
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    res.json({ message: "Notification marked as read", notification });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update notification" });
  }
};

const readAllNotifications = async (req, res) => {
  try {
    await notificationModel.markAllRead(req.user.user_id);
    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update notifications" });
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  readNotification,
  readAllNotifications,
};
