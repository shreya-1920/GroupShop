
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  ShoppingBag,
  Users,
  Wallet,
  Copy,
  Check,
  X,
} from "lucide-react";
import api from "../services/api";
import socket from "../services/socket";
import "./GroupDetails.css";

function GroupDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [products, setProducts] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [category, setCategory] = useState("Home");
  const [showCopied, setShowCopied] = useState(false);

  // Fetch group and products when page opens
  useEffect(() => {
    fetchGroupDetails();
  }, [id]);

  // Connect to the group's Socket.IO room
  useEffect(() => {
    if (!id) return;

    const joinGroupRoom = () => {
      socket.emit("joinGroup", id);
    };

    const handleSocketError = (errorMessage) => {
      console.error("Group Socket Error:", errorMessage);
    };

    const handleConnectionError = (error) => {
      console.error("Socket Connection Error:", error.message);
    };

    socket.on("connect", joinGroupRoom);
    socket.on("socketError", handleSocketError);
    socket.on("connect_error", handleConnectionError);

    if (socket.connected) {
      joinGroupRoom();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", joinGroupRoom);
      socket.off("socketError", handleSocketError);
      socket.off("connect_error", handleConnectionError);
    };
  }, [id]);

  // Listen for real-time product updates
  useEffect(() => {
    const handleProductsUpdated = () => {
      fetchGroupDetails();
    };

    socket.on("productsUpdated", handleProductsUpdated);

    return () => {
      socket.off("productsUpdated", handleProductsUpdated);
    };
  }, [id]);

  // Fetch group details and products
  async function fetchGroupDetails() {
    try {
      setLoading(true);
      setError("");

      const groupResponse = await api.get(`/groups/${id}`);
      const productResponse = await api.get(`/products/${id}`);

      // The API returns { group }; keep a fallback for older response shapes.
      const groupData = groupResponse.data.group || groupResponse.data;

      setGroup(groupData);

      setProducts(
        productResponse.data.map((product) => ({
          ...product,
          id: product._id,
          addedBy: product.addedBy?.name || "Group Member",
          assignedTo: product.assignedTo || null,
        }))
      );

      const createdById = String(
        groupData.createdBy?._id || groupData.createdBy
      );

      setMembers(
        (groupData.members || []).map((member) => ({
          id: member._id,
          name: member.name,
          initials: member.name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .toUpperCase()
            .slice(0, 2),
          role: String(member._id) === createdById ? "Admin" : "Member",
        }))
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load group details. Please log in again."
      );
    } finally {
      setLoading(false);
    }
  }

  // Add a product
  async function addProduct(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!productName.trim() || price === "" || Number(price) < 0) {
      setError("Please enter a valid product name and price.");
      return;
    }

    try {
      await api.post(`/products/${id}`, {
        name: productName.trim(),
        category,
        price: Number(price),
        quantity: Number(quantity) || 1,
      });

      setProductName("");
      setPrice("");
      setQuantity(1);
      setCategory("Home");
      setShowModal(false);
      setMessage("Product added successfully!");

      await fetchGroupDetails();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add product."
      );
    }
  }

  // Delete a product
  async function deleteProduct(productId) {
    setError("");
    setMessage("");

    try {
      await api.delete(`/products/item/${productId}`);

      setMessage("Product deleted successfully!");

      await fetchGroupDetails();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete product."
      );
    }
  }

  // Mark product as purchased or unpurchased
  async function togglePurchased(productId, currentStatus) {
    setError("");
    setMessage("");

    try {
      await api.put(`/products/item/${productId}`, {
        purchased: !currentStatus,
      });

      await fetchGroupDetails();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update product."
      );
    }
  }

  // Assign or reassign a product to a group member
  async function assignProduct(productId, memberId) {
    setError("");
    setMessage("");

    try {
      await api.put(`/products/item/${productId}`, {
        assignedTo: memberId || null,
      });

      setMessage("Shopping responsibility updated!");

      await fetchGroupDetails();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to assign this product."
      );
    }
  }

  // Copy invitation code
  async function copyCode() {
    if (!group?.inviteCode) return;

    try {
      await navigator.clipboard.writeText(group.inviteCode);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    } catch {
      setError("Unable to copy the invitation code.");
    }
  }

  if (loading) {
    return (
      <div className="details-page">
        <p>Loading group details...</p>
      </div>
    );
  }

  if (error && !group) {
    return (
      <div className="details-page">
        <p>{error}</p>
        <button onClick={() => navigate("/groups")}>
          Back to Groups
        </button>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="details-page">
        <p>Group not found.</p>
        <button onClick={() => navigate("/groups")}>
          Back to Groups
        </button>
      </div>
    );
  }

  const totalProducts = products.length;

  const purchasedProducts = products.filter(
    (product) => product.purchased
  ).length;

  // Planned total includes all products; actual spending includes purchased products only.
  const totalAmount = products.reduce(
    (total, product) =>
      total +
      Number(product.price || 0) * Number(product.quantity || 1),
    0
  );

  const spentAmount = products
    .filter((product) => product.purchased)
    .reduce(
      (total, product) =>
        total +
        Number(product.price || 0) * Number(product.quantity || 1),
      0
    );

  const budget = Number(group.budget || 0);
  const remainingBudget = budget - spentAmount;
  const budgetUsage = budget > 0
    ? Math.min((spentAmount / budget) * 100, 100)
    : 0;

  const progress =
    totalProducts > 0
      ? Math.round((purchasedProducts / totalProducts) * 100)
      : 0;

  return (
    <div className="details-page">
      {/* Header */}
      <div className="details-header">
        <button
          className="back-btn"
          onClick={() => navigate("/groups")}
        >
          <ArrowLeft size={18} />
          Back to Groups
        </button>

        <div className="details-heading">
          <div className="group-heading-icon">🛍️</div>

          <div>
            <h1>{group.name}</h1>
            <p>{group.description || "Let's shop together!"}</p>
          </div>
        </div>

        <div className="invite-code-box">
          <div>
            <span>Invitation Code</span>
            <strong>{group.inviteCode}</strong>
          </div>

          <button onClick={copyCode} title="Copy invitation code">
            {showCopied ? <Check size={18} /> : <Copy size={18} />}
          </button>
        </div>
      </div>

      {/* Messages */}
      {message && <p className="success-message">{message}</p>}
      {error && <p className="auth-error">{error}</p>}

      {/* Statistics */}
      <div className="details-stats">
        <div className="details-stat-card">
          <Users size={22} />
          <div>
            <h3>{members.length}</h3>
            <p>Group Members</p>
          </div>
        </div>

        <div className="details-stat-card">
          <ShoppingBag size={22} />
          <div>
            <h3>{totalProducts}</h3>
            <p>Total Products</p>
          </div>
        </div>

        <div className="details-stat-card">
          <Wallet size={22} />
          <div>
            <h3>₹{totalAmount.toLocaleString("en-IN")}</h3>
            <p>Estimated Total</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="details-content">
        <div className="products-section">
          <div className="section-heading">
            <div>
              <h2>Shopping List</h2>
              <p>Manage products for your group</p>
            </div>

            <button
              className="add-product-btn"
              onClick={() => setShowModal(true)}
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>

          {products.length === 0 ? (
            <div className="empty-products">
              <ShoppingBag size={40} />
              <h3>No products yet</h3>
              <p>Add the first product to your shopping list.</p>
              <button onClick={() => setShowModal(true)}>
                Add Product
              </button>
            </div>
          ) : (
            <div className="products-list">
              {products.map((product) => (
                <div className="product-card" key={product.id}>
                  <div className="product-info">
                    <input
                      type="checkbox"
                      checked={Boolean(product.purchased)}
                      onChange={() =>
                        togglePurchased(
                          product.id,
                          Boolean(product.purchased)
                        )
                      }
                    />

                    <div>
                      <h3
                        className={
                          product.purchased ? "purchased" : ""
                        }
                      >
                        {product.name}
                      </h3>

                      <p>
                        {product.category || "Other"} · Quantity:{" "}
                        {product.quantity || 1}
                      </p>

                      <small>Added by {product.addedBy}</small>

                      {/* Product Assignment */}
                      <div className="product-assignment">
                        <label htmlFor={`assign-${product.id}`}>
                          Assigned to:
                        </label>

                        <select
                          id={`assign-${product.id}`}
                          value={product.assignedTo?._id || ""}
                          onChange={(e) =>
                            assignProduct(product.id, e.target.value)
                          }
                        >
                          <option value="">Unassigned</option>

                          {members.map((member) => (
                            <option
                              key={member.id}
                              value={member.id}
                            >
                              {member.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="product-actions">
                    <strong>
                      ₹
                      {(
                        Number(product.price || 0) *
                        Number(product.quantity || 1)
                      ).toLocaleString("en-IN")}
                    </strong>

                    <button
                      onClick={() => deleteProduct(product.id)}
                      title="Delete product"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="details-sidebar">
          <div className="sidebar-card">
            <h2>Budget Overview</h2>

            <div className="budget-row">
              <span>Total Budget</span>
              <strong>₹{budget.toLocaleString("en-IN")}</strong>
            </div>

            <div className="budget-row">
              <span>Planned Total</span>
              <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
            </div>

            <div className="budget-row">
              <span>Actually Spent</span>
              <strong>₹{spentAmount.toLocaleString("en-IN")}</strong>
            </div>

            <div className="budget-row">
              <span>Remaining Budget</span>
              <strong style={{ color: remainingBudget < 0 ? "#dc2626" : "#16a34a" }}>
                ₹{remainingBudget.toLocaleString("en-IN")}
              </strong>
            </div>

            {budget > 0 && (
              <div className="budget-progress">
                <div
                  className="budget-progress-fill"
                  style={{ width: `${budgetUsage}%` }}
                />
              </div>
            )}

            <p className="budget-note">
              {budget > 0
                ? remainingBudget >= 0
                  ? `${Math.round(budgetUsage)}% of your budget has been spent.`
                  : `You have exceeded your budget by ₹${Math.abs(remainingBudget).toLocaleString("en-IN")}.`
                : "No budget limit has been set."}
            </p>
          </div>

          <div className="sidebar-card">
            <h2>Shopping Progress</h2>

            <div className="progress-circle">
              <strong>{progress}%</strong>
            </div>

            <p>
              {purchasedProducts} of {totalProducts} products purchased
            </p>
          </div>

          <div className="sidebar-card">
            <h2>Group Members</h2>

            <div className="members-list">
              {members.map((member) => (
                <div className="member-item" key={member.id}>
                  <div className="member-avatar">
                    {member.initials}
                  </div>

                  <div>
                    <strong>{member.name}</strong>
                    <small>{member.role}</small>
                  </div>
                </div>
              ))}

              {members.length === 0 && (
                <p>No members found.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-heading">
              <h2>Add a Product</h2>

              <button onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={addProduct}>
              <label>Product Name</label>
              <input
                type="text"
                placeholder="Enter product name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                required
              />

              <label>Price (₹)</label>
              <input
                type="number"
                min="0"
                placeholder="Enter price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />

              <label>Quantity</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />

              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Home">Home</option>
                <option value="Electronics">Electronics</option>
                <option value="Fashion">Fashion</option>
                <option value="Groceries">Groceries</option>
                <option value="Other">Other</option>
              </select>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit">
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default GroupDetails;
