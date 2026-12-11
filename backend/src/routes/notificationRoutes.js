const express = require("express");
const router = express.Router();

const {
  getNotifications,
  getUnreadCount,
  readNotification,
  readAllNotifications,
} = require("../controllers/notificationController");
const { authenticateToken } = require("../middleware/authMiddleware");

router.use(authenticateToken);

router.get("/", getNotifications);
router.get("/unread-count", getUnreadCount);
router.patch("/read-all", readAllNotifications);
router.patch("/:id/read", readNotification);

module.exports = router;
