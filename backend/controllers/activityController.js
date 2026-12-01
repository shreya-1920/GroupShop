const Activity = require("../models/Activity");
const Group = require("../models/Group");

// Get recent activities for the logged-in user's groups
const getRecentActivities = async (req, res) => {
  try {
    // Find groups where the user is a member
    const groups = await Group.find({
      members: req.user._id,
    }).select("_id");

    const groupIds = groups.map((group) => group._id);

    // Fetch the latest activities from those groups
    const activities = await Activity.find({
      group: { $in: groupIds },
    })
      .populate("user", "name")
      .populate("group", "name")
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      count: activities.length,
      activities,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch activities",
      error: error.message,
    });
  }
};

module.exports = { getRecentActivities };