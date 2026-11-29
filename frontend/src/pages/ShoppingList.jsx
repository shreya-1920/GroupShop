
import { useState } from "react";
import {
  ShoppingCart,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  ArrowLeft,
  Search,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./ShoppingList.css";

function ShoppingList() {
  const navigate = useNavigate();

  const [items, setItems] = useState([
    { id: 1, name: "Milk", quantity: "2 packets", price: 60, bought: false },
    { id: 2, name: "Bread", quantity: "1 packet", price: 40, bought: true },
    { id: 3, name: "Rice", quantity: "5 kg", price: 300, bought: false },
    { id: 4, name: "Cooking Oil", quantity: "1 litre", price: 150, bought: false },
  ]);

  const [newItem, setNewItem] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");

  const addItem = (e) => {
    e.preventDefault();

    if (!newItem.trim()) return;

    const item = {
      id: Date.now(),
      name: newItem,
      quantity: quantity || "1",
      price: Number(price) || 0,
      bought: false,
    };

    setItems([...items, item]);
    setNewItem("");
    setQuantity("");
    setPrice("");
  };

  const toggleBought = (id) => {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, bought: !item.bought } : item
      )
    );
  };

  const deleteItem = (id) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const total = items.reduce((sum, item) => sum + item.price, 0);
  const boughtCount = items.filter((item) => item.bought).length;

  return (
    <div className="shopping-page">
      <div className="shopping-header">
        <button className="back-btn" onClick={() => navigate("/groups")}>
          <ArrowLeft size={18} /> Back to Groups
        </button>

        <h1>Shared Shopping List</h1>
        <p>Keep everyone's shopping organised in one place.</p>
      </div>

      <div className="shopping-stats">
        <div className="shopping-stat">
          <ShoppingCart size={22} />
          <div>
            <h3>{items.length}</h3>
            <p>Total Items</p>
          </div>
        </div>

        <div className="shopping-stat">
          <CheckCircle2 size={22} />
          <div>
            <h3>{boughtCount}</h3>
            <p>Items Purchased</p>
          </div>
        </div>

        <div className="shopping-stat">
          <div>
            <h3>₹{total}</h3>
            <p>Estimated Total</p>
          </div>
        </div>
      </div>

      <div className="shopping-content">
        <div className="shopping-card">
          <h2>Add a New Item</h2>

          <form className="add-item-form" onSubmit={addItem}>
            <input
              type="text"
              placeholder="Enter product name"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
            />

            <input
              type="text"
              placeholder="Quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />

            <input
              type="number"
              placeholder="Price (₹)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />

            <button type="submit">
              <Plus size={18} /> Add Item
            </button>
          </form>
        </div>

        <div className="shopping-card">
          <div className="list-heading">
            <div>
              <h2>Shopping Items</h2>
              <p>Tick an item when it has been purchased.</p>
            </div>
            <span>{boughtCount}/{items.length} completed</span>
          </div>

          {items.length === 0 ? (
            <p className="empty-list">No items yet. Add your first product!</p>
          ) : (
            <div className="shopping-items">
              {items.map((item) => (
                <div
                  className={`shopping-item ${item.bought ? "bought" : ""}`}
                  key={item.id}
                >
                  <button
                    className="check-btn"
                    onClick={() => toggleBought(item.id)}
                  >
                    {item.bought ? (
                      <CheckCircle2 size={22} />
                    ) : (
                      <Circle size={22} />
                    )}
                  </button>

                  <div className="item-info">
                    <h3>{item.name}</h3>
                    <p>{item.quantity}</p>
                  </div>

                  <strong>₹{item.price}</strong>

                  <button
                    className="delete-btn"
                    onClick={() => deleteItem(item.id)}
                  >
                    <Trash2 size={18} />
                  </button>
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
