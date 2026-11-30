const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getDailyReport , getMonthToDateReport , getPreviousMonthReport } = require("../controller/reportController");

// Daily report
router.get("/daily", authMiddleware, getDailyReport);

// Month-to-date report
router.get("/mtd", authMiddleware, getMonthToDateReport);

router.get("/previous-month", authMiddleware, getPreviousMonthReport);

module.exports = router;