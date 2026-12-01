
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  addProduct,
  getGroupProducts,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

// Add and view products in a group
router.post("/:groupId", protect, addProduct);
router.get("/:groupId", protect, getGroupProducts);

// Update and delete a product
router.put("/item/:productId", protect, updateProduct);
router.delete("/item/:productId", protect, deleteProduct);

module.exports = router;
