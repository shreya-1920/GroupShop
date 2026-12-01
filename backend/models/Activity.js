
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },

    action: {
      type: String,
      enum: [
        "GROUP_CREATED",
        "MEMBER_JOINED",
        "PRODUCT_ADDED",
        "PRODUCT_PURCHASED",
        "PRODUCT_DELETED",
      ],
      required: true,
    },

    description: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Activity = mongoose.model("Activity", activitySchema);

module.exports = Activity;
