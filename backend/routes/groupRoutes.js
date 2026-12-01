
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createGroup,
  getMyGroups,
  getGroupById,
  joinGroup,
  updateGroup,
  deleteGroup,
} = require("../controllers/groupController");

router.post("/", protect, createGroup);
router.get("/", protect, getMyGroups);
router.post("/join", protect, joinGroup);

// Keep these routes before /:id
router.put("/:id", protect, updateGroup);
router.delete("/:id", protect, deleteGroup);

router.get("/:id", protect, getGroupById);

module.exports = router;
