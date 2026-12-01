
import { useState, useEffect } from "react";
import {
  ShoppingCart,
  CheckCircle2,
  Circle,
  ArrowLeft,
  Search,
  ClipboardList,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./ShoppingList.css";

function ShoppingList() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch products assigned to the logged-in user
  useEffect(() => {
    fetchMyResponsibilities();
  }, []);

  async function fetchMyResponsibilities() {
    try {
      setLoading(true);
      setError("");

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      const userId = storedUser._id || storedUser.id;

      if (!userId) {
        setError("Please log in again to view your responsibilities.");
        return;
      }

      // Fetch all groups the user belongs to
      const groupsResponse = await api.get("/groups");

      const groups = groupsResponse.data.groups || [];

      // Fetch products from every group
      const groupProducts = await Promise.all(
        groups.map(async (group) => {
          const response = await api.get(`/products/${group._id}`);

          return response.data.map((product) => ({
            ...product,
            groupName: group.name,
            groupId: group._id,
          }));
        })
      );

      // Keep only products assigned to the logged-in user
      const assignedItems = groupProducts
        .flat()
        .filter((product) => {
          const assignedUserId =
            product.assignedTo?._id || product.assignedTo;

          return String(assignedUserId) === String(userId);
        });

      setItems(assignedItems);
    } catch (err) {
      console.error("Responsibilities Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your shopping responsibilities."
      );
    } finally {
      setLoading(false);
    }
  }

  // Mark an assigned product as purchased or pending
  async function toggleBought(productId, currentStatus) {
    try {
      setUpdatingId(productId);
      setError("");

      await api.put(`/products/item/${productId}`, {
        purchased: !currentStatus,
      });

      setItems((previous) =>
        previous.map((item) =>
          item._id === productId
            ? { ...item, purchased: !currentStatus }
            : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update product status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  const total = items.reduce(
    (sum, item) =>
      sum +
      Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const boughtCount = items.filter(
    (item) => item.purchased
  ).length;

  const pendingCount = items.length - boughtCount;

  const filteredItems = items.filter((item) =>
    `${item.name} ${item.groupName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="shopping-page">
      <div className="shopping-header">
        <button
          className="back-btn"
          onClick={() => navigate("/groups")}
        >
          <ArrowLeft size={18} />
          Back to Groups
        </button>

        <h1>My Responsibilities</h1>
        <p>
          Keep track of the shopping tasks assigned to you.
        </p>
      </div>

      {/* Statistics */}
      <div className="shopping-stats">
        <div className="shopping-stat">
          <ShoppingCart size={22} />
          <div>
            <h3>{items.length}</h3>
            <p>Assigned Products</p>
          </div>
        </div>

        <div className="shopping-stat">
          <CheckCircle2 size={22} />
          <div>
            <h3>{boughtCount}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div className="shopping-stat">
          <ClipboardList size={22} />
          <div>
            <h3>{pendingCount}</h3>
            <p>Pending</p>
          </div>
        </div>

        <div className="shopping-stat">
          <div>
            <h3>₹{total.toLocaleString("en-IN")}</h3>
            <p>Total Value</p>
          </div>
        </div>
      </div>

      {/* Responsibilities */}
      <div className="shopping-content">
        <div className="shopping-card">
          <div className="list-heading">
            <div>
              <h2>My Assigned Products</h2>
              <p>
                Mark a product as purchased when your task is complete.
              </p>
            </div>

            <span>
              {boughtCount}/{items.length} completed
            </span>
          </div>

          {/* Search */}
          <div className="responsibility-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search products or groups..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error && (
            <p className="auth-error">{error}</p>
          )}

          {loading ? (
            <div className="empty-list">
              Loading your responsibilities...
            </div>
          ) : items.length === 0 ? (
            <div className="empty-list">
              <ClipboardList size={40} />
              <h3>No responsibilities assigned yet</h3>
              <p>
                Products assigned to you by your group members
                will appear here.
              </p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="empty-list">
              No matching products found.
            </div>
          ) : (
            <div className="shopping-items">
              {filteredItems.map((item) => (
                <div
                  className={`shopping-item ${
                    item.purchased ? "bought" : ""
                  }`}
                  key={item._id}
                >
                  <button
                    className="check-btn"
                    disabled={updatingId === item._id}
                    onClick={() =>
                      toggleBought(
                        item._id,
                        Boolean(item.purchased)
                      )
                    }
                  >
                    {item.purchased ? (
                      <CheckCircle2 size={22} />
                    ) : (
                      <Circle size={22} />
                    )}
                  </button>

                  <div className="item-info">
                    <h3>{item.name}</h3>

                    <p>
                      Quantity: {item.quantity || 1}
                    </p>

                    <small>
                      <Users size={13} />
                      {" "}{item.groupName}
                    </small>
                  </div>

                  <strong>
                    ₹
                    {(
                      Number(item.price || 0) *
                      Number(item.quantity || 1)
                    ).toLocaleString("en-IN")}
                  </strong>

                  <span className="responsibility-status">
                    {item.purchased ? "Completed" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ShoppingList;
