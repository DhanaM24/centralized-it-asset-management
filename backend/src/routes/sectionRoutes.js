const express = require("express");
const router = express.Router();

const {
  getSections,
  getSection,
  addSection,
  editSection,
  removeSection,
} = require("../controllers/sectionController");

const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.use(authenticateToken);

router.get("/", authorizeRoles("Admin", "IT Staff"), getSections);
router.get("/:id", authorizeRoles("Admin", "IT Staff"), getSection);
router.post("/", authorizeRoles("Admin"), addSection);
router.put("/:id", authorizeRoles("Admin"), editSection);
router.delete("/:id", authorizeRoles("Admin"), removeSection);

module.exports = router;
