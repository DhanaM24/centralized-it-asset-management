const express = require("express");
const router = express.Router();

const { getInspections, addInspection } = require("../controllers/inspectionController");
const { authenticateToken, authorizeRoles } = require("../middleware/authMiddleware");

router.use(authenticateToken);

router.get("/", authorizeRoles("Admin", "IT Staff", "Branch User"), getInspections);
router.post("/", authorizeRoles("Admin", "IT Staff"), addInspection);

module.exports = router;
