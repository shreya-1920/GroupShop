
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

import "./Dashboard.css";

const groups = [
  {
    id: 1,
    name: "Home Essentials",
    description: "Everything for our dream home",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600",
    members: ["SJ", "SS", "SK", "RK"],
    count: 12,
    progress: 65,
    budget: "₹4,500",
    color: "lavender",
    status: "Active"
  },
  {
    id: 2,
    name: "Birthday Party",
    description: "Making memories together!",
    image: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600",
    members: ["SJ", "SS", "AK"],
    count: 8,
    progress: 40,
    budget: "₹2,500",
    color: "pink",
    status: "Active"
  },
  {
    id: 3,
    name: "College Trip",
    description: "Adventure starts here!",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600",
    members: ["SJ", "SK", "RK"],
    count: 8,
    progress: 100,
    budget: "₹1,500",
    color: "yellow",
    status: "Completed"
  }
];

const activities = [
  {
    icon: Users,
    color: "pink",
    title: "Suhani joined Home Essentials",
    time: "10 minutes ago"
  },
  {
    icon: ShoppingCart,
    color: "blue",
    title: "Shruti added 2 new products",
    time: "1 hour ago"
  },
  {
    icon: CheckCircle2,
    color: "green",
    title: "College Trip shopping completed",
    time: "Yesterday"
  }
];

function Dashboard() {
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
          <a href="/" className="nav-link active">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a href="/groups" className="nav-link">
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
              <strong>Shreya Jain</strong>
              <span>Happy Shopper ✨</span>
            </div>
            <MoreHorizontal size={19} />
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">

          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search groups, products..."
            />
            <span className="search-shortcut">⌘ K</span>
          </div>

          <div className="topbar-right">
            <button className="notification-button">
              <Bell size={19} />
              <span></span>
            </button>

            <div className="topbar-profile">
              <div className="profile-avatar">SJ</div>
              <span>Shreya</span>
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
              Hey Shreya! <span>👋</span>
              <br />
              Ready to shop smarter?
            </h1>

            <p>
              Bring your favorite people together and make
              every shopping experience better.
            </p>

            <button className="primary-button">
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

          <div className="stat-card stat-purple">
            <div className="stat-top">
              <div className="stat-icon">
                <Users size={21} />
              </div>
              <ArrowUpRight size={18} />
            </div>
            <p>Active Groups</p>
            <h2>04</h2>
            <span>Groups you're part of</span>
          </div>

          <div className="stat-card stat-blue">
            <div className="stat-top">
              <div className="stat-icon">
                <Package size={21} />
              </div>
              <ArrowUpRight size={18} />
            </div>
            <p>Total Products</p>
            <h2>28</h2>
            <span>Added by your members</span>
          </div>

          <div className="stat-card stat-pink">
            <div className="stat-top">
              <div className="stat-icon">
                <CheckCircle2 size={21} />
              </div>
              <ArrowUpRight size={18} />
            </div>
            <p>Completed</p>
            <h2>12</h2>
            <span>Products purchased</span>
          </div>

          <div className="stat-card stat-yellow">
            <div className="stat-top">
              <div className="stat-icon">
                <Wallet size={21} />
              </div>
              <ArrowUpRight size={18} />
            </div>
            <p>Money Saved</p>
            <h2>₹2,450</h2>
            <span>Through group shopping</span>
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

            <button className="view-all-button">
              View all <ArrowRight size={16} />
            </button>
          </div>

          <div className="groups-grid">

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

                  <button className="group-action-button">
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
              {activities.map((activity, index) => {
                const Icon = activity.icon;

                return (
                  <div className="activity-item" key={index}>
                    <div className={`activity-icon ${activity.color}`}>
                      <Icon size={19} />
                    </div>

                    <div className="activity-info">
                      <strong>{activity.title}</strong>
                      <span>{activity.time}</span>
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

            <button className="ai-button">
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
