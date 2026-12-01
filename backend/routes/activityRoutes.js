const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const {
  getRecentActivities,
} = require("../controllers/activityController");

router.get("/", protect, getRecentActivities);

module.exports = router;