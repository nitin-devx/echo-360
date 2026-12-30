import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Plus,
  Megaphone,
  Wallet,
  Users,
  CheckCircle,
  LogOut,
  LayoutDashboard,
  ArrowUpRight,
  CalendarDays,
  Sparkles,
} from "lucide-react";

import { campaignService } from "../services/campaign.service";
import { useAuth } from "../context/AuthContext";
import type { Campaign } from "../types/campaign.types";

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCampaigns() {
      try {
        const data = await campaignService.getAll();
        setCampaigns(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load campaigns");
      } finally {
        setLoading(false);
      }
    }
    loadCampaigns();
  }, []);

  const totalBudget = campaigns.reduce(
    (sum, campaign) => sum + Number(campaign.paidBudget), 0
  );

  const launchedCount = campaigns.filter(
    (campaign) => campaign.status === "launched"
  ).length;

  const totalGoals = campaigns.reduce(
    (sum, campaign) => sum + Number(campaign.registrationGoal), 0
  );

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <div className="brand-icon"><Megaphone size={22} /></div>
          <div>
            <strong>EDMO<span>360</span></strong>
            <small>CAMPAIGN PLANNER</small>
          </div>
        </Link>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }>
            <LayoutDashboard size={19} />
            Dashboard
          </NavLink>
          <NavLink to="/campaigns/new" className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }>
            <Plus size={19} />
            Create campaign
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.email?.charAt(0).toUpperCase() ?? "M"}
            </div>
            <div className="user-details">
              <strong>Marketing Team</strong>
              <span>{user?.email}</span>
            </div>
          </div>
          <button className="sidebar-logout" onClick={logout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-content">
        <header className="topbar">
          <div>
            <span className="topbar-label">WORKSPACE / OVERVIEW</span>
            <h2>Dashboard</h2>
          </div>
          <div className="topbar-right">
            <span className="online-indicator">Workspace active</span>
            <div className="topbar-avatar">
              {user?.email?.charAt(0).toUpperCase() ?? "M"}
            </div>
          </div>
        </header>

        <div className="dashboard-inner">
          <section className="welcome-banner">
            <div className="welcome-copy">
              <span className="welcome-tag"><Sparkles size={14} /> MARKETING WORKSPACE</span>
              <h1>Campaign overview</h1>
              <p>Plan, manage and launch your university admissions campaigns.</p>
            </div>
            <Link to="/campaigns/new" className="create-button">
              <Plus size={18} />
              Create campaign
            </Link>
          </section>

          <section className="stats-grid">
            <article className="dashboard-stat">
              <div className="stat-icon purple"><Megaphone size={21} /></div>
              <span>Total campaigns</span>
              <strong>{campaigns.length}</strong>
              <small>All campaigns created</small>
            </article>

            <article className="dashboard-stat">
              <div className="stat-icon green"><Wallet size={21} /></div>
              <span>Total budget</span>
              <strong>${totalBudget.toLocaleString("en-US")}</strong>
              <small>Combined campaign budgets</small>
            </article>

            <article className="dashboard-stat">
              <div className="stat-icon blue"><CheckCircle size={21} /></div>
              <span>Launched campaigns</span>
              <strong>{launchedCount}</strong>
              <small>Successfully launched</small>
            </article>

            <article className="dashboard-stat">
              <div className="stat-icon orange"><Users size={21} /></div>
              <span>Registration goals</span>
              <strong>{totalGoals.toLocaleString("en-US")}</strong>
              <small>Total target registrations</small>
            </article>
          </section>

          <section className="campaign-section">
            <div className="campaign-section-header">
              <div>
                <h2>Your campaigns</h2>
                <p>Track and manage your admissions campaigns.</p>
              </div>
              <Link to="/campaigns/new" className="outline-create-button">
                <Plus size={16} /> New campaign
              </Link>
            </div>

            {loading && <div className="dashboard-message">Loading campaigns...</div>}

            {error && <div className="dashboard-error">{error}</div>}

            {!loading && !error && campaigns.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon"><Megaphone size={26} /></div>
                <h3>No campaigns yet</h3>
                <p>Create your first campaign to start planning your admissions marketing.</p>
                <Link to="/campaigns/new" className="create-button">
                  <Plus size={17} /> Create your first campaign
                </Link>
              </div>
            )}

            {!loading && campaigns.length > 0 && (
              <div className="campaign-table-wrapper">
                <table className="campaign-table">
                  <thead>
                    <tr>
                      <th>CAMPAIGN</th>
                      <th>EVENT TYPE</th>
                      <th>REGISTRATION GOAL</th>
                      <th>BUDGET</th>
                      <th>STATUS</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {campaigns.map((campaign) => (
                      <tr key={campaign.id}>
                        <td>
                          <div className="table-campaign-name">
                            <div className="table-campaign-icon"><Megaphone size={17} /></div>
                            <div>
                              <strong>{campaign.title}</strong>
                              <span>{campaign.program}</span>
                            </div>
                          </div>
                        </td>
                        <td><span className="event-type">{campaign.eventType.replace("_", " ")}</span></td>
                        <td>{Number(campaign.registrationGoal).toLocaleString("en-US")}</td>
                        <td className="budget-cell">${Number(campaign.paidBudget).toLocaleString("en-US")}</td>
                        <td>
                          <span className={`status-badge ${campaign.status}`}>
                            <span className="status-dot" />
                            {campaign.status}
                          </span>
                        </td>
                        <td>
                          <Link
                            to={`/campaigns/${campaign.id}/recommendations`}
                            className="campaign-open-link"
                            title="Open campaign recommendations"
                          >
                            <ArrowUpRight size={18} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="dashboard-footer">
            <span>EDMO 360 · Admissions Campaign Planner</span>
            <span><CalendarDays size={14} /> Campaign management workspace</span>
          </footer>
        </div>
      </main>
    </div>
  );
}