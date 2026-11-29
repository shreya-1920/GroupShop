
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Users,
  ShoppingBag,
  Plus,
  Copy,
  Trash2,
  CheckCircle2,
  Clock,
  Wallet,
  X,
  ShoppingCart
} from "lucide-react";

import "./GroupDetails.css";

const initialProducts = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1499,
    quantity: 1,
    addedBy: "Shreya",
    purchased: false
  },
  {
    id: 2,
    name: "LED Table Lamp",
    category: "Home",
    price: 799,
    quantity: 2,
    addedBy: "Suhani",
    purchased: false
  },
  {
    id: 3,
    name: "Storage Organizer",
    category: "Home",
    price: 499,
    quantity: 1,
    addedBy: "Shruti",
    purchased: true
  }
];

const members = [
  { name: "Shreya Jain", initials: "SJ", role: "Admin" },
  { name: "Suhani Sharma", initials: "SS", role: "Member" },
  { name: "Shruti Kumari", initials: "SK", role: "Member" },
  { name: "Rahul Kumar", initials: "RK", role: "Member" }
];

const groupInformation = {
  1: {
    name: "Home Essentials",
    description: "Everything we need for our dream home.",
    emoji: "🏠",
    budget: 5000,
    code: "HOME2026"
  },
  2: {
    name: "Birthday Party",
    description: "Making memories together!",
    emoji: "🎉",
    budget: 3000,
    code: "PARTY2026"
  },
  3: {
    name: "College Trip",
    description: "Everything for our next adventure.",
    emoji: "🎒",
    budget: 2000,
    code: "TRIP2026"
  }
};

function GroupDetails() {

  const { id } = useParams();
  const navigate = useNavigate();

  const group = groupInformation[id] || groupInformation[1];

  const [products, setProducts] = useState(initialProducts);
  const [showModal, setShowModal] = useState(false);

  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [category, setCategory] = useState("Home");

  const [showCopied, setShowCopied] = useState(false);

  const totalProducts = products.length;

  const purchasedProducts = products.filter(
    product => product.purchased
  ).length;

  const totalAmount = products.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0
  );

  const progress = totalProducts
    ? Math.round((purchasedProducts / totalProducts) * 100)
    : 0;

  function addProduct(e) {
    e.preventDefault();

    const newProduct = {
      id: Date.now(),
      name: productName,
      category,
      price: Number(price),
      quantity: Number(quantity),
      addedBy: "Shreya",
      purchased: false
    };

    setProducts(previous => [...previous, newProduct]);

    setProductName("");
    setPrice("");
    setQuantity(1);
    setCategory("Home");
    setShowModal(false);
  }

  function deleteProduct(productId) {
    setProducts(previous =>
      previous.filter(product => product.id !== productId)
    );
  }

  function togglePurchased(productId) {
    setProducts(previous =>
      previous.map(product =>
        product.id === productId
          ? { ...product, purchased: !product.purchased }
          : product
      )
    );
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(group.code);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    } catch {
      setShowCopied(false);
      alert("Please copy the invitation code manually: " + group.code);
    }
  }

  return (
    <div className="details-page">

      {/* Header */}

      <header className="details-header">

        <button
          className="back-button"
          onClick={() => navigate("/groups")}
        >
          <ArrowLeft size={18} />
          Back to Groups
        </button>

        <div className="details-user">SJ</div>

      </header>

      {/* Group Banner */}

      <section className="details-banner">

        <div className="details-banner-content">

          <div className="details-emoji">
            {group.emoji}
          </div>

          <span className="details-tag">
            YOUR SHOPPING GROUP
          </span>

          <h1>{group.name}</h1>

          <p>{group.description}</p>

          <div className="details-member-count">
            <Users size={16} />
            {members.length} Members
            <span>•</span>
            <ShoppingBag size={16} />
            {totalProducts} Products
          </div>

        </div>

        <div className="invite-box">

          <span>GROUP INVITATION CODE</span>

          <div className="invite-code">
            <strong>{group.code}</strong>

            <button onClick={copyCode}>
              {showCopied ? (
                <CheckCircle2 size={17} />
              ) : (
                <Copy size={17} />
              )}
            </button>
          </div>

          <small>
            {showCopied
              ? "Copied successfully!"
              : "Share this code with your friends"}
          </small>

        </div>

      </section>

      {/* Statistics */}

      <section className="details-stats">

        <div className="details-stat-card">
          <Users size={21} />
          <span>Group Members</span>
          <strong>{members.length}</strong>
        </div>

        <div className="details-stat-card">
          <ShoppingCart size={21} />
          <span>Total Products</span>
          <strong>{totalProducts}</strong>
        </div>

        <div className="details-stat-card">
          <Wallet size={21} />
          <span>Total Shopping Cost</span>
          <strong>₹{totalAmount.toLocaleString("en-IN")}</strong>
        </div>

        <div className="details-stat-card">
          <CheckCircle2 size={21} />
          <span>Purchased</span>
          <strong>{purchasedProducts}/{totalProducts}</strong>
        </div>

      </section>

      {/* Main Layout */}

      <section className="details-layout">

        {/* Product List */}

        <div className="products-panel">

          <div className="panel-heading">

            <div>
              <h2>Shared Shopping List 🛒</h2>
              <p>Everything your group wants to buy.</p>
            </div>

            <div className="group-action-buttons">
  <button
    className="view-shopping-button"
    onClick={() => navigate("/shopping")}
  >
    <ShoppingCart size={17} />
    View Shopping List
  </button>

  <button
    className="add-product-button"
    onClick={() => setShowModal(true)}
  >
    <Plus size={17} />
    Add Product
  </button>
</div>

          </div>

          <div className="product-list">

            {products.map(product => (

              <div
                className={`product-row ${product.purchased ? "product-done" : ""}`}
                key={product.id}
              >

                <button
                  className="purchase-check"
                  onClick={() => togglePurchased(product.id)}
                  title="Toggle purchased status"
                >
                  {product.purchased ? (
                    <CheckCircle2 size={21} />
                  ) : (
                    <Clock size={21} />
                  )}
                </button>

                <div className="product-details">
                  <strong>{product.name}</strong>
                  <span>
                    {product.category} · Added by {product.addedBy}
                  </span>
                </div>

                <div className="product-quantity">
                  Qty: {product.quantity}
                </div>

                <strong className="product-price">
                  ₹{(product.price * product.quantity).toLocaleString("en-IN")}
                </strong>

                <button
                  className="delete-product"
                  onClick={() => deleteProduct(product.id)}
                  title="Delete product"
                >
                  <Trash2 size={17} />
                </button>

              </div>

            ))}

            {products.length === 0 && (
              <div className="no-products">
                <ShoppingBag size={35} />
                <h3>Your shopping list is empty!</h3>
                <p>Add your first product to get started.</p>
              </div>
            )}

          </div>

        </div>

        {/* Right Sidebar */}

        <aside className="details-sidebar">

          {/* Budget */}

          <div className="budget-panel">

            <div className="budget-heading">
              <Wallet size={20} />
              <h3>Group Budget</h3>
            </div>

            <p>Total Budget</p>

            <h2>
              ₹{group.budget.toLocaleString("en-IN")}
            </h2>

            <div className="budget-divider"></div>

            <div className="budget-row">
              <span>Shopping cost</span>
              <strong>
                ₹{totalAmount.toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="budget-row">
              <span>Remaining</span>
              <strong className="remaining-budget">
                ₹{(group.budget - totalAmount).toLocaleString("en-IN")}
              </strong>
            </div>

            <div className="budget-progress">
              <div
                style={{
                  width: `${Math.min(
                    (totalAmount / group.budget) * 100,
                    100
                  )}%`
                }}
              ></div>
            </div>

            <small>
              {Math.round((totalAmount / group.budget) * 100)}% of budget used
            </small>

          </div>

          {/* Members */}

          <div className="members-panel">

            <div className="members-heading">
              <h3>Group Members</h3>
              <span>{members.length}</span>
            </div>

            {members.map((member, index) => (

              <div className="member-row" key={index}>

                <div className={`detail-member-avatar member-color-${index}`}>
                  {member.initials}
                </div>

                <div className="member-name">
                  <strong>{member.name}</strong>
                  <span>{member.role}</span>
                </div>

                {member.role === "Admin" && (
                  <span className="admin-badge">ADMIN</span>
                )}

              </div>

            ))}

          </div>

          {/* Progress */}

          <div className="completion-panel">
            <div className="completion-icon">🎯</div>

            <h3>Shopping Progress</h3>

            <strong>{progress}%</strong>

            <div className="completion-track">
              <div style={{ width: `${progress}%` }}></div>
            </div>

            <p>
              {purchasedProducts} out of {totalProducts} products purchased.
            </p>
          </div>

        </aside>

      </section>

      {/* Add Product Modal */}

      {showModal && (

        <div
          className="details-modal-overlay"
          onClick={() => setShowModal(false)}
        >

          <div
            className="details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="details-modal-close"
              onClick={() => setShowModal(false)}
            >
              <X size={19} />
            </button>

            <div className="details-modal-icon">🛍️</div>

            <h2>Add a Product</h2>
            <p>Add something to your group's shopping list.</p>

            <form onSubmit={addProduct}>

              <label>Product Name *</label>

              <input
                value={productName}
                onChange={e => setProductName(e.target.value)}
                placeholder="Enter product name"
                required
              />

              <label>Category</label>

              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                <option>Home</option>
                <option>Electronics</option>
                <option>Fashion</option>
                <option>Groceries</option>
                <option>Travel</option>
                <option>Other</option>
              </select>

              <label>Price (₹) *</label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={price}
                onChange={e => setPrice(e.target.value)}
                placeholder="Enter price"
                required
              />

              <label>Quantity</label>

              <input
                type="number"
                min="1"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                required
              />

              <button className="save-product-button" type="submit">
                <Plus size={17} />
                Add to Shopping List
              </button>

            </form>

          </div>

        </div>

      )}

      <footer className="details-footer">
        Made with 💜 for smarter shopping · GroupShop
      </footer>

    </div>
  );
}

export default GroupDetails;
