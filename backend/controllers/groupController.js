
const Activity = require("../models/Activity");
const Group = require("../models/Group");
const Notification = require("../models/Notification");
const Product = require("../models/Product");

// Generate a unique invitation code
const generateInviteCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// CREATE GROUP
const createGroup = async (req, res) => {
  try {
    const { name, description, budget } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Group name is required" });
    }

    let inviteCode;
    let codeExists = true;

    while (codeExists) {
      inviteCode = generateInviteCode();
      codeExists = await Group.exists({ inviteCode });
    }

    const group = await Group.create({
      name,
      description,
      budget: Number(budget) || 0,
      createdBy: req.user._id,
      members: [req.user._id],
      inviteCode,
    });

    await Activity.create({
      user: req.user._id,
      group: group._id,
      action: "GROUP_CREATED",
      description: `created the group "${group.name}"`,
    });

    res.status(201).json({
      message: "Group created successfully",
      group,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create group",
      error: error.message,
    });
  }
};

// GET ALL GROUPS
const getMyGroups = async (req, res) => {
  try {
    const groups = await Group.find({
      members: req.user._id,
    })
      .populate("createdBy", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: groups.length,
      groups,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch groups",
      error: error.message,
    });
  }
};

// GET SINGLE GROUP
const getGroupById = async (req, res) => {
  try {
    const group = await Group.findOne({
      _id: req.params.id,
      members: req.user._id,
    })
      .populate("createdBy", "name email")
      .populate("members", "name email");

    if (!group) {
      return res.status(404).json({
        message: "Group not found or access denied",
      });
    }

    res.status(200).json({ group });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch group",
      error: error.message,
    });
  }
};

// JOIN GROUP
const joinGroup = async (req, res) => {
  try {
    const { inviteCode } = req.body;

    if (!inviteCode) {
      return res.status(400).json({
        message: "Invitation code is required",
      });
    }

    const group = await Group.findOne({
      inviteCode: inviteCode.trim().toUpperCase(),
    });

    if (!group) {
      return res.status(404).json({
        message: "Invalid invitation code",
      });
    }

    const alreadyMember = group.members.some(
      (memberId) => memberId.toString() === req.user._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({
        message: "You are already a member of this group",
      });
    }

    group.members.push(req.user._id);
    await group.save();

    const notifications = group.members
      .filter(
        (memberId) => memberId.toString() !== req.user._id.toString()
      )
      .map((memberId) => ({
        recipient: memberId,
        sender: req.user._id,
        group: group._id,
        message: `${req.user.name} joined ${group.name}`,
        type: "MEMBER_JOINED",
      }));

    if (notifications.length) {
      await Notification.insertMany(notifications);
    }

    await Activity.create({
      user: req.user._id,
      group: group._id,
      action: "MEMBER_JOINED",
      description: `joined the group "${group.name}"`,
    });

    res.status(200).json({
      message: "Joined group successfully",
      group,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to join group",
      error: error.message,
    });
  }
};

// UPDATE GROUP (CREATOR ONLY)
const updateGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the group creator can edit this group",
      });
    }

    const { name, description, budget, status } = req.body;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: "Group name cannot be empty",
        });
      }
      group.name = name.trim();
    }

    if (description !== undefined) {
      group.description = description;
    }

    if (budget !== undefined) {
      const parsedBudget = Number(budget);

      if (!Number.isFinite(parsedBudget) || parsedBudget < 0) {
        return res.status(400).json({
          message: "Please enter a valid non-negative budget",
        });
      }

      group.budget = parsedBudget;
    }

    if (status !== undefined) {
      if (!["Active", "Completed"].includes(status)) {
        return res.status(400).json({
          message: "Invalid group status",
        });
      }
      group.status = status;
    }

    await group.save();

    res.status(200).json({
      message: "Group updated successfully",
      group,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update group",
      error: error.message,
    });
  }
};

// DELETE GROUP (CREATOR ONLY)
const deleteGroup = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (group.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the group creator can delete this group",
      });
    }

    // Remove related records to avoid orphaned data
    await Product.deleteMany({ group: group._id });
    await Activity.deleteMany({ group: group._id });
    await Notification.deleteMany({ group: group._id });

    await group.deleteOne();

    res.status(200).json({
      message: "Group and its related data deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete group",
      error: error.message,
    });
  }
};

module.exports = {
  createGroup,
  getMyGroups,
  getGroupById,
  joinGroup,
  updateGroup,
  deleteGroup,
};
