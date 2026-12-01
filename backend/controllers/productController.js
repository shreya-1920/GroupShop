
const Product = require("../models/Product");
const Group = require("../models/Group");
const Activity = require("../models/Activity");
const Notification = require("../models/Notification");

// Notify group members about real-time product changes
const notifyGroupUpdate = (req, groupId) => {
  const io = req.app.get("io");

  if (io) {
    io.to(`group_${groupId}`).emit("productsUpdated");
  }
};

// Add a product to a group
const addProduct = async (req, res) => {
  try {
    const { name, category, price, quantity } = req.body;
    const { groupId } = req.params;

    if (!name || price == null) {
      return res.status(400).json({
        message: "Product name and price are required",
      });
    }

    const group = await Group.findById(groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const isMember = group.members.some(
      (member) => member.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this group",
      });
    }

    const product = await Product.create({
      name,
      category,
      price,
      quantity: quantity || 1,
      group: groupId,
      addedBy: req.user._id,
    });

    // Notify other group members
    const notifications = group.members
      .filter(
        (memberId) =>
          memberId.toString() !== req.user._id.toString()
      )
      .map((memberId) => ({
        recipient: memberId,
        sender: req.user._id,
        group: group._id,
        message: `${req.user.name} added ${product.name} to ${group.name}`,
        type: "PRODUCT_ADDED",
      }));

    if (notifications.length) {
      await Notification.insertMany(notifications);
    }

    await Activity.create({
      user: req.user._id,
      group: groupId,
      action: "PRODUCT_ADDED",
      description: `added "${product.name}" to the shopping list`,
    });

    notifyGroupUpdate(req, groupId);

    res.status(201).json({
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all products in a group
const getGroupProducts = async (req, res) => {
  try {
    const group = await Group.findById(req.params.groupId);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const isMember = group.members.some(
      (member) => member.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this group",
      });
    }

    const products = await Product.find({
      group: req.params.groupId,
    })
      .populate("addedBy", "name email")
      .populate("assignedTo", "name email");

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update purchase status or assign a product
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const group = await Group.findById(product.group);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const isMember = group.members.some(
      (member) => member.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not allowed to update this product",
      });
    }

    const hasPurchased = Object.prototype.hasOwnProperty.call(
      req.body,
      "purchased"
    );

    const hasAssignedTo = Object.prototype.hasOwnProperty.call(
      req.body,
      "assignedTo"
    );

    if (!hasPurchased && !hasAssignedTo) {
      return res.status(400).json({
        message: "No valid product update was provided",
      });
    }

    let activityDescription = null;

    // Track previous values to avoid duplicate notifications
    const wasPurchased = product.purchased;
    const previousAssignedTo = product.assignedTo
      ? product.assignedTo.toString()
      : null;

    // Update purchase status
    if (hasPurchased) {
      if (typeof req.body.purchased !== "boolean") {
        return res.status(400).json({
          message: "Purchased status must be true or false",
        });
      }

      product.purchased = req.body.purchased;

      if (!wasPurchased && product.purchased) {
        activityDescription = `marked "${product.name}" as purchased`;
      }
    }

    // Assign or unassign product
    if (hasAssignedTo) {
      const { assignedTo } = req.body;

      if (assignedTo === null || assignedTo === "") {
        product.assignedTo = null;
      } else {
        const isAssignedMember = group.members.some(
          (member) => member.toString() === String(assignedTo)
        );

        if (!isAssignedMember) {
          return res.status(400).json({
            message: "You can only assign products to members of this group",
          });
        }

        product.assignedTo = assignedTo;
      }
    }

    await product.save();

    // Record purchase activity
    if (activityDescription) {
      await Activity.create({
        user: req.user._id,
        group: product.group,
        action: "PRODUCT_PURCHASED",
        description: activityDescription,
      });
    }

    // Notify newly assigned member only when assignment changes
    const newAssignedTo = product.assignedTo
      ? product.assignedTo.toString()
      : null;

    if (
      hasAssignedTo &&
      newAssignedTo &&
      newAssignedTo !== previousAssignedTo &&
      newAssignedTo !== req.user._id.toString()
    ) {
      await Notification.create({
        recipient: product.assignedTo,
        sender: req.user._id,
        group: group._id,
        message: `${req.user.name} assigned you ${product.name}`,
        type: "PRODUCT_ASSIGNED",
      });
    }

    // Notify other group members only when newly purchased
    if (!wasPurchased && product.purchased) {
      const notifications = group.members
        .filter(
          (memberId) =>
            memberId.toString() !== req.user._id.toString()
        )
        .map((memberId) => ({
          recipient: memberId,
          sender: req.user._id,
          group: group._id,
          message: `${req.user.name} purchased ${product.name}`,
          type: "PRODUCT_PURCHASED",
        }));

      if (notifications.length) {
        await Notification.insertMany(notifications);
      }
    }

    notifyGroupUpdate(req, product.group);

    const updatedProduct = await Product.findById(product._id)
      .populate("addedBy", "name email")
      .populate("assignedTo", "name email");

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete a product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const group = await Group.findById(product.group);

    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const isMember = group.members.some(
      (member) => member.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not allowed to delete this product",
      });
    }

    await product.deleteOne();

    await Activity.create({
      user: req.user._id,
      group: product.group,
      action: "PRODUCT_DELETED",
      description: `deleted "${product.name}" from the shopping list`,
    });

    notifyGroupUpdate(req, product.group);

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addProduct,
  getGroupProducts,
  updateProduct,
  deleteProduct,
};
