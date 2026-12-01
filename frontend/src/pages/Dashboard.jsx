
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  Sparkles,
  Settings,
  Plus,
  Bell,
  Search,
  ArrowUpRight,
  ArrowRight,
  Wallet,
  Package,
  CheckCircle2,
  Clock,
  Heart,
  MoreHorizontal,
  ShoppingBag
} from "lucide-react";
import { useEffect, useState } from "react";
import api from "../services/api";
import "./Dashboard.css";
import { Link, useNavigate } from "react-router-dom";




function getGroupImage(groupName) {
  const name = groupName.toLowerCase();

  if (
    name.includes("birthday") ||
    name.includes("party") ||
    name.includes("wedding") ||
    name.includes("event")
  ) {
    return "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600";
  }

  if (
    name.includes("fashion") ||
    name.includes("clothes") ||
    name.includes("shopping")
  ) {
    return "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600";
  }

  if (
    name.includes("grocery") ||
    name.includes("food") ||
    name.includes("vegetable")
  ) {
    return "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600";
  }

  if (
    name.includes("home") ||
    name.includes("furniture") ||
    name.includes("essential")
  ) {
    return "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600";
  }

  return "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600";
}

function Dashboard() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
  totalProducts: 0,
  purchasedProducts: 0,
});
const [groupsLoading, setGroupsLoading] = useState(true);
const [groupsError, setGroupsError] = useState("");
const [activities, setActivities] = useState([]);
const [activitiesLoading, setActivitiesLoading] = useState(true);
const [activitiesError, setActivitiesError] = useState("");
const [notifications, setNotifications] = useState([]);
const [unreadCount, setUnreadCount] = useState(0);
const [showNotifications, setShowNotifications] = useState(false);

useEffect(() => {
  fetchDashboardGroups();
  fetchActivities();
  fetchNotifications();
}, []);


async function fetchDashboardGroups() {
  try {
    setGroupsLoading(true);
    setGroupsError("");

    const response = await api.get("/groups");
    const groupData = response.data.groups || [];

    let totalProducts = 0;
    let purchasedProducts = 0;

    const formattedGroups = await Promise.all(
      groupData.map(async (group) => {
        const productResponse = await api.get(
          `/products/${group._id}`
        );

        const groupProducts = productResponse.data || [];

        const purchased = groupProducts.filter(
          (product) => product.purchased
        ).length;

        const productCount = groupProducts.length;

        totalProducts += productCount;
        purchasedProducts += purchased;

        return {
          id: group._id,
          name: group.name,
          description:
            group.description || "Let's shop together!",
          image: getGroupImage(group.name),
          members: (group.members || []).map((member) =>
            member.name
              .split(" ")
              .map((word) => word[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
          ),
          count: productCount,
          progress:
            productCount > 0
              ? Math.round((purchased / productCount) * 100)
              : 0,
          budget: `₹${Number(group.budget || 0).toLocaleString("en-IN")}`,
          color: "lavender",
          status: group.status || "Active",
        };
      })
    );

    setGroups(formattedGroups);

    setDashboardStats({
      totalProducts,
      purchasedProducts,
    });
  } catch (err) {
    setGroupsError(
      err.response?.data?.message ||
        "Unable to load dashboard groups."
    );
  } finally {
    setGroupsLoading(false);
  }
}
async function fetchActivities() {
  try {
    setActivitiesLoading(true);
    setActivitiesError("");

    const response = await api.get("/activities");

    setActivities(response.data.activities || []);
  } catch (err) {
    setActivitiesError(
      err.response?.data?.message || "Unable to load recent activities."
    );
  } finally {
    setActivitiesLoading(false);
  }
}

async function fetchNotifications() {
  try {
    const response = await api.get("/notifications");
    setNotifications(response.data.notifications || []);
    setUnreadCount(response.data.unreadCount || 0);
  } catch (err) {
    console.error("Unable to load notifications:", err);
  }
}

async function markNotificationRead(id) {
  try {
    await api.put(`/notifications/${id}/read`);
    await fetchNotifications();
  } catch (err) {
    console.error("Unable to mark notification as read:", err);
  }
}

async function markAllNotificationsRead() {
  try {
    await api.put("/notifications/read-all");
    await fetchNotifications();
  } catch (err) {
    console.error("Unable to mark all notifications as read:", err);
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
  return (
    <div className="dashboard">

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
  <Link to="/" className="nav-link active">
    <LayoutDashboard size={19} />
    Dashboard
  </Link>

  <Link to="/groups" className="nav-link">
    <Users size={19} />
    My Groups
  </Link>

  <Link to="/shopping" className="nav-link">
    <ShoppingCart size={19} />
    Shopping Lists
  </Link>

  <Link to="/assistant" className="nav-link">
    <Sparkles size={19} />
    AI Assistant
    <span className="new-badge">NEW</span>
  </Link>
</nav>

        <div className="sidebar-bottom">
          <div className="menu-label">PREFERENCES</div>

          <a href="/settings" className="nav-link">
            <Settings size={19} />
            Settings
          </a>

          <div className="profile-card">
  <div className="profile-avatar">{initials}</div>

  <div className="profile-info">
    <strong>
      {JSON.parse(localStorage.getItem("user") || "{}").name || "Guest"}
    </strong>
    <span>Happy Shopper ✨</span>
  </div>

  <button
    className="logout-button"
    onClick={() => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    }}
    title="Logout"
  >
    Logout
  </button>
</div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">
{!localStorage.getItem("token") && (
  <div className="auth-actions">
    <Link to="/login" className="login-btn">
      Login
    </Link>

    <Link to="/register" className="signup-btn">
      Sign Up
    </Link>
  </div>
)}
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search groups, products..."
            />
            <span className="search-shortcut">⌘ K</span>
          </div>

          <div className="topbar-right">
            <div className="notification-wrapper">
              <button
                className="notification-button"
                onClick={() => setShowNotifications((previous) => !previous)}
                aria-label="Open notifications"
                aria-expanded={showNotifications}
              >
                <Bell size={19} />
                {unreadCount > 0 && <span className="notification-dot"></span>}
              </button>

              {showNotifications && (
                <div className="notification-dropdown">
                  <div className="notification-header">
                    <strong>Notifications ({unreadCount})</strong>
                    {unreadCount > 0 && (
                      <button onClick={markAllNotificationsRead}>
                        Mark all read
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <p className="no-notifications">No notifications yet</p>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification._id}
                        className={`notification-item ${notification.isRead ? "" : "unread"}`}
                        onClick={() => {
                          if (!notification.isRead) {
                            markNotificationRead(notification._id);
                          }
                        }}
                      >
                        <p>{notification.message}</p>
                        <small>
                          {new Date(notification.createdAt).toLocaleString("en-IN")}
                        </small>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="topbar-profile">
  <div className="profile-avatar">{initials}</div>
  <span>{userName.split(" ")[0]}</span>
</div>
          </div>

        </header>

        {/* Welcome Banner */}
        <section className="welcome-banner">

          <div className="welcome-content">
            <div className="welcome-tag">
              <Sparkles size={14} />
              SHOP TOGETHER, SAVE TOGETHER
            </div>

            <h1>
              Hey {userName.split(" ")[0]}!  <span>👋</span>
              <br />
              Ready to shop smarter?
            </h1>

            <p>
              Bring your favorite people together and make
              every shopping experience better.
            </p>

            <button
  className="primary-button"
  onClick={() => navigate("/groups")}
>
              <Plus size={18} />
              Create a Group
            </button>
          </div>

          <div className="welcome-art">
            <div className="art-circle"></div>
            <div className="art-shopping-bag">🛍️</div>
            <div className="art-star star-one">✦</div>
            <div className="art-star star-two">✧</div>
            <div className="art-note">
              <Heart size={15} fill="currentColor" />
              Shopping is better together!
            </div>
          </div>

        </section>

       
        
{/* Statistics */}
<section className="stats-grid">

  {/* Active Groups */}
  <div className="stat-card stat-purple">
    <div className="stat-top">
      <div className="stat-icon">
        <Users size={21} />
      </div>
      <ArrowUpRight size={18} />
    </div>

    <p>Active Groups</p>
    <h2>{groups.filter((group) => group.status === "Active").length}</h2>
    <span>Groups you're part of</span>
  </div>

  {/* Total Products */}
  <div className="stat-card stat-blue">
    <div className="stat-top">
      <div className="stat-icon">
        <Package size={21} />
      </div>
      <ArrowUpRight size={18} />
    </div>

    <p>Total Products</p>
    <h2>{dashboardStats.totalProducts}</h2>
    <span>Added by your members</span>
  </div>

  {/* Purchased Products */}
  <div className="stat-card stat-pink">
    <div className="stat-top">
      <div className="stat-icon">
        <CheckCircle2 size={21} />
      </div>
      <ArrowUpRight size={18} />
    </div>

    <p>Purchased</p>
    <h2>{dashboardStats.purchasedProducts}</h2>
    <span>Products purchased</span>
  </div>

  {/* Money Saved */}
  <div className="stat-card stat-yellow">
    <div className="stat-top">
      <div className="stat-icon">
        <Wallet size={21} />
      </div>
      <ArrowUpRight size={18} />
    </div>

    <p>Money Saved</p>
    <h2>—</h2>
    <span>Savings tracking not available yet</span>
  </div>

</section>


        {/* Shopping Groups */}
        <section className="groups-section">

          <div className="section-header">
            <div>
              <div className="section-title-row">
                <h2>Your Shopping Groups</h2>
                <span className="section-emoji">💜</span>
              </div>
              <p>Good things are better when shared.</p>
            </div>

            <button
  className="view-all-button"
  onClick={() => navigate("/groups")}
>
              View all <ArrowRight size={16} />
            </button>
          </div>

          <div className="groups-grid">
{groupsLoading && <p>Loading your groups...</p>}

{groupsError && <p className="auth-error">{groupsError}</p>}

{!groupsLoading && !groupsError && groups.length === 0 && (
  <p>You haven't created or joined any groups yet.</p>
)}
            {groups.map((group) => (
              <div className="group-card" key={group.id}>

                <div className="group-image">
                  <img src={group.image} alt={group.name} />

                  <span className={`group-status ${group.status === "Completed" ? "status-completed" : ""}`}>
                    {group.status}
                  </span>

                  <button className="favorite-button">
                    <Heart size={17} />
                  </button>
                </div>

                <div className="group-details">

                  <h3>{group.name}</h3>
                  <p>{group.description}</p>

                  <div className="group-meta">
                    <span>
                      <Users size={15} />
                      {group.members.length} Members
                    </span>

                    <span>
                      <ShoppingBag size={15} />
                      {group.count} Products
                    </span>
                  </div>

                  <div className="progress-heading">
                    <span>Shopping progress</span>
                    <strong>{group.progress}%</strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill ${group.color}`}
                      style={{ width: `${group.progress}%` }}
                    ></div>
                  </div>

                  <div className="group-footer">
                    <div className="member-avatars">
                      {group.members.map((member, index) => (
                        <div key={index} className={`member-avatar member-${index}`}>
                          {member}
                        </div>
                      ))}
                    </div>

                    <strong className="group-budget">
                      {group.budget}
                    </strong>
                  </div>

                  <button
  className="group-action-button"
  onClick={() => navigate(`/groups/${group.id}`)}
>
                    Open Group <ArrowRight size={16} />
                  </button>

                </div>
              </div>
            ))}

          </div>
        </section>

        {/* Bottom Sections */}
        <section className="bottom-grid">

          <div className="activity-section">
            <div className="section-header">
              <div>
                <h2>Recent Activity</h2>
                <p>What's happening in your groups?</p>
              </div>
              <button className="view-all-button">View all</button>
            </div>

            <div className="activity-list">
  {activitiesLoading && <p>Loading recent activities...</p>}

  {activitiesError && (
    <p className="auth-error">{activitiesError}</p>
  )}

  {!activitiesLoading &&
    !activitiesError &&
    activities.length === 0 && (
      <p>No recent activities yet. Start shopping with your group!</p>
    )}

  {!activitiesLoading &&
    activities.map((activity) => {
      const Icon =
        activity.action === "GROUP_CREATED" ||
        activity.action === "MEMBER_JOINED"
          ? Users
          : activity.action === "PRODUCT_PURCHASED"
          ? CheckCircle2
          : activity.action === "PRODUCT_DELETED"
          ? Clock
          : ShoppingCart;

      const color =
        activity.action === "GROUP_CREATED" ||
        activity.action === "MEMBER_JOINED"
          ? "pink"
          : activity.action === "PRODUCT_PURCHASED"
          ? "green"
          : "blue";

      return (
        <div className="activity-item" key={activity._id}>
          <div className={`activity-icon ${color}`}>
            <Icon size={19} />
          </div>

          <div className="activity-info">
            <strong>
              {activity.user?.name || "Someone"} {activity.description}
            </strong>

            <span>
              {new Date(activity.createdAt).toLocaleString("en-IN", {
                day: "numeric",
                month: "short",
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>
      );
    })}
</div>
          </div>

          {/* AI Assistant Card */}
          <div className="ai-card">
            <div className="ai-icon">
              <Sparkles size={25} />
            </div>

            <span className="ai-label">YOUR SMART SHOPPING BUDDY</span>

            <h2>Need a little shopping help?</h2>

            <p>
              Let AI help you discover products, compare prices
              and plan your budget.
            </p>

            <button
  className="ai-button"
  onClick={() => navigate("/assistant")}
>
              Meet your AI Assistant <ArrowRight size={16} />
            </button>
          </div>

        </section>

        <footer className="dashboard-footer">
          Made with 💜 for smarter shopping · GroupShop
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;
