
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, User, Bell, Lock, Palette, Save } from "lucide-react";
import "./Settings.css";

function Settings() {
  const savedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [name, setName] = useState(savedUser.name || "");
  const [email, setEmail] = useState(savedUser.email || "");
  const [notifications, setNotifications] = useState(true);
  const [theme, setTheme] = useState("Lavender");

  function handleSave(e) {
    e.preventDefault();

    const updatedUser = { ...savedUser, name, email };
    localStorage.setItem("user", JSON.stringify(updatedUser));

    alert("Settings saved successfully!");
  }

  return (
    <div className="settings-page">
      <div className="settings-container">
        <Link to="/" className="settings-back">
          <ArrowLeft size={18} /> Back to Dashboard
        </Link>

        <div className="settings-heading">
          <h1>Settings ⚙️</h1>
          <p>Manage your GroupShop account and preferences.</p>
        </div>

        <form onSubmit={handleSave}>
          <section className="settings-card">
            <h2><User size={20} /> Profile Information</h2>

            <label>Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />

            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
            />
          </section>

          <section className="settings-card">
            <h2><Bell size={20} /> Notifications</h2>

            <label className="settings-toggle">
              <span>Enable notifications</span>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
              />
            </label>
          </section>

          <section className="settings-card">
            <h2><Palette size={20} /> Appearance</h2>

            <label>Theme</label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              <option>Lavender</option>
              <option>Light</option>
              <option>Dark</option>
            </select>
          </section>

          <button type="submit" className="settings-save">
            <Save size={18} /> Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}

export default Settings;
