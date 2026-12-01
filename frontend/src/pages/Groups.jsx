
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Sparkles,
  Settings,
  Plus,
  Search,
  ArrowRight,
  X,
  UserPlus,
  ShoppingBag
} from "lucide-react";
import api from "../services/api";
import "./Groups.css";



function Groups() {
  const navigate = useNavigate();

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);

  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Shopping");
  const [budget, setBudget] = useState("");

  const [inviteCode, setInviteCode] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchGroups();
  }, []);

  async function fetchGroups() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/groups");

const formattedGroups = response.data.groups.map((group) => ({
  id: group._id,
  name: group.name,
  description: group.description || "Let's shop together!",
  category: group.category || "Shopping",
  members: group.members?.length || 0,
  products: 0,
  progress: 0,
  budget: group.budget
    ? `₹${group.budget.toLocaleString("en-IN")}`
    : "Not set",
  status: group.status || "Active",
  emoji: "🛍️",
}));

setGroups(formattedGroups);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load groups. Please log in again."
      );
    } finally {
      setLoading(false);
    }
  }
 
 
 
const user = JSON.parse(localStorage.getItem("user") || "{}");
const userName = user.name || "Guest";

const initials = userName
  .split(" ")
  .map((word) => word[0])
  .join("")
  .toUpperCase()
  .slice(0, 2);
 
 
  const filteredGroups = groups.filter((group) => {
    const matchesSearch = group.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || group.status === filter;

    return matchesSearch && matchesFilter;
  });

  async function createGroup(e) {
  e.preventDefault();
  setMessage("");
  setError("");

  if (!groupName.trim()) {
    setError("Please enter a group name.");
    return;
  }

  try {
    const response = await api.post("/groups", {
      name: groupName,
      description,
      budget: Number(budget) || 0,
    });

    setMessage("Shopping group created successfully!");

    setGroupName("");
    setDescription("");
    setBudget("");
    setCategory("Shopping");
    setShowCreate(false);

    await fetchGroups();
  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Unable to create group. Please try again."
    );
  }
}

 
async function joinGroup(e) {
  e.preventDefault();
  setMessage("");
  setError("");

  if (!inviteCode.trim()) {
    setError("Please enter an invitation code.");
    return;
  }

  try {
    const response = await api.post("/groups/join", {
      inviteCode: inviteCode.trim(),
    });

    setMessage(
      response.data.message || "You joined the group successfully!"
    );

    setInviteCode("");
    setShowJoin(false);

    await fetchGroups();
  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Unable to join group. Please check the invitation code."
    );
  }
}


  return (
    <div className="groups-page">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ShoppingBag size={23} />
          </div>
          <h2>Group<span>Shop</span></h2>
        </div>

        <div className="menu-label">MENU</div>

        <nav className="sidebar-nav">
          <a href="/" className="nav-link">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a href="/groups" className="nav-link active">
            <Users size={19} />
            My Groups
          </a>

          <a href="/shopping" className="nav-link">
            <ShoppingCart size={19} />
            Shopping Lists
          </a>

          <a href="/assistant" className="nav-link">
            <Sparkles size={19} />
            AI Assistant
            <span className="new-badge">NEW</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="menu-label">PREFERENCES</div>

          <a href="/settings" className="nav-link">
            <Settings size={19} />
            Settings
          </a>

          <div className="profile-card">
            <div className="profile-avatar">SJ</div>
            <div className="profile-info">
  <strong>{userName}</strong>
  <span>Happy Shopper ✨</span>
</div>
          </div>
        </div>
      </aside>

      {/* Main Page */}
      <main className="groups-main">

        <header className="groups-topbar">
          <div>
            <h2>My Groups</h2>
            <p>All your shopping plans, together in one place.</p>
          </div>

          <div className="profile-avatar">{initials}</div>
        </header>

        {/* Page Banner */}
        <section className="groups-banner">
          <div>
            <span className="banner-label">
              ✨ BETTER TOGETHER
            </span>

            <h1>Shopping is more fun with friends!</h1>

            <p>
              Create a group, invite your favorite people and
              plan your next purchase together.
            </p>

            <div className="banner-actions">
              <button
                className="create-group-btn"
                onClick={() => setShowCreate(true)}
              >
                <Plus size={17} />
                Create Group
              </button>

              <button
                className="join-group-btn"
                onClick={() => setShowJoin(true)}
              >
                <UserPlus size={17} />
                Join a Group
              </button>
            </div>
          </div>

          <div className="groups-banner-art">🛍️</div>
        </section>

        {/* Summary */}
        <section className="group-summary">
          <div>
            <span>Total Groups</span>
            <strong>{groups.length}</strong>
          </div>

          <div>
            <span>Active Groups</span>
            <strong>
              {groups.filter(g => g.status === "Active").length}
            </strong>
          </div>

          <div>
            <span>Completed Groups</span>
            <strong>
              {groups.filter(g => g.status === "Completed").length}
            </strong>
          </div>
        </section>

        {/* Search and Filters */}
        <section className="groups-toolbar">

          <div className="groups-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search your groups..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="group-filters">
            {["All", "Active", "Completed"].map((item) => (
              <button
                key={item}
                className={filter === item ? "filter-active" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

        </section>

        {/* Group Cards */}
        <section className="all-groups-section">
{loading && <p>Loading your groups...</p>}

{error && <p className="auth-error">{error}</p>}
          <div className="all-groups-heading">
            <h2>Your Shopping Spaces 💜</h2>
            <span>{filteredGroups.length} groups found</span>
          </div>

          {filteredGroups.length === 0 ? (
            <div className="empty-groups">
              <div>🛍️</div>
              <h3>No groups found</h3>
              <p>Try another search or create a new shopping group.</p>
            </div>
          ) : (

            <div className="all-groups-grid">

              {filteredGroups.map((group) => (
                <div className="all-group-card" key={group.id}>

                  <div className="all-group-top">
                    <div className="all-group-emoji">
                      {group.emoji}
                    </div>

                    <span className={
                      group.status === "Completed"
                        ? "completed-pill"
                        : "active-pill"
                    }>
                      {group.status}
                    </span>
                  </div>

                  <span className="category-label">
                    {group.category}
                  </span>

                  <h3>{group.name}</h3>
                  <p>{group.description}</p>

                  <div className="all-group-info">
                    <span>👥 {group.members} Members</span>
                    <span>🛒 {group.products} Products</span>
                  </div>

                  <div className="all-progress-heading">
                    <span>Shopping progress</span>
                    <strong>{group.progress}%</strong>
                  </div>

                  <div className="all-progress-track">
                    <div
                      style={{ width: `${group.progress}%` }}
                    ></div>
                  </div>

                  <div className="all-group-footer">
                    <span>Budget</span>
                    <strong>{group.budget}</strong>
                  </div>

                  <button
  className="open-group-btn"
  onClick={() => navigate(`/groups/${group.id}`)}
>
  View Group <ArrowRight size={16} />
</button>

                </div>
              ))}

            </div>
          )}

        </section>

        {/* Create Group Modal */}
        {showCreate && (
          <div
            className="group-modal-overlay"
            onClick={() => setShowCreate(false)}
          >
            <div
              className="group-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="modal-close"
                onClick={() => setShowCreate(false)}
              >
                <X size={20} />
              </button>

              <div className="modal-icon">🛍️</div>

              <h2>Create a Shopping Group</h2>
              <p>Bring your favorite people together!</p>

              <form onSubmit={createGroup}>

                <label>Group Name *</label>
                <input
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. Weekend Shopping"
                  required
                />

                <label>Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What are you planning to buy?"
                />

                <label>Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>Shopping</option>
                  <option>Home</option>
                  <option>Travel</option>
                  <option>Events</option>
                  <option>Groceries</option>
                  <option>Electronics</option>
                </select>

                <label>Group Budget (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. 5000"
                />

                <button className="modal-submit" type="submit">
                  <Plus size={17} />
                  Create My Group
                </button>

              </form>
            </div>
          </div>
        )}

        {/* Join Group Modal */}
        {showJoin && (
          <div
            className="group-modal-overlay"
            onClick={() => setShowJoin(false)}
          >
            <div
              className="group-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="modal-close"
                onClick={() => setShowJoin(false)}
              >
                <X size={20} />
              </button>

              <div className="modal-icon">👥</div>

              <h2>Join a Shopping Group</h2>
              <p>Enter the invitation code shared by your friend.</p>

              <form onSubmit={joinGroup}>
                <label>Invitation Code</label>
                <input
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="Enter group code"
                  required
                />

                <button className="modal-submit" type="submit">
                  <UserPlus size={17} />
                  Join Group
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Feedback */}
        {message && (
          <div className="group-toast">
            <span>{message}</span>
            <button onClick={() => setMessage("")}>
              <X size={16} />
            </button>
          </div>
        )}

        <footer className="groups-footer">
          Made with 💜 for smarter shopping · GroupShop
        </footer>

      </main>
    </div>
  );
}

export default Groups;
