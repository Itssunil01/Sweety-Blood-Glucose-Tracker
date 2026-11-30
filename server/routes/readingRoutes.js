const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  addReading,
  getReadings,
  updateReading,
  deleteReading,
} = require("../controller/readingController");

// Add reading
router.post("/", authMiddleware, addReading);

// Get all readings
router.get("/", authMiddleware, getReadings);

// Update reading
router.put("/:id", authMiddleware, updateReading);

// Delete reading
router.delete("/:id", authMiddleware, deleteReading);

module.exports = router;