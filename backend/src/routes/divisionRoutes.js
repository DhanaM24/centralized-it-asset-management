const express = require("express");
const router = express.Router();

const {
  getDivisions,
  getDivision,
  addDivision,
  editDivision,
  removeDivision,
} = require("../controllers/divisionController");

const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.use(authenticateToken);

router.get("/", authorizeRoles("Admin", "IT Staff"), getDivisions);
router.get("/:id", authorizeRoles("Admin", "IT Staff"), getDivision);
router.post("/", authorizeRoles("Admin"), addDivision);
router.put("/:id", authorizeRoles("Admin"), editDivision);
router.delete("/:id", authorizeRoles("Admin"), removeDivision);

module.exports = router;
