import { useState, useEffect } from "react";
import "./Dashboard.css";
import houseApi from "../../api/houseApi";
import tenantApi from "../../api/tenantApi";
import rentApi from "../../api/rentApi";
import { formatCurrency } from "../../utils/currency";
import { useAppSettings } from "../../context/AppSettingContext/AppSettingsContext";
import { useContext } from "react";
import AuthContext from "../../context/AuthContext/AuthContext";

import { toast } from "react-toastify";

function Dashboard() {
  const { userData, setuserData } = useContext(AuthContext);
  const [houses, setHouses] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [rentStats, setRentStats] = useState(null);
  const [rentRecords, setRentRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const { currency } = useAppSettings();

  useEffect(() => {
    async function fetchAll() {
      try {
        setLoading(true);
        const [housesRes, tenantsRes, rentRes, roomsRes, rentRecordsRes] =
          await Promise.all([
            houseApi.getHouse(),
            tenantApi.fetchAllTenants(),
            rentApi.getRentStatistics(),
            houseApi.getAllRooms(),
            rentApi.getAllRentRecords(),
          ]);

        if (housesRes.success) setHouses(housesRes.data);
        if (tenantsRes.success) setTenants(tenantsRes.data);
        if (rentRes.success) setRentStats(rentRes.data.statistics);
        if (roomsRes.success) {
          setRooms(roomsRes.data);
        }
        if (rentRecordsRes.success) setRentRecords(rentRecordsRes.data);
      } catch (error) {
        toast.error("Error loading dashboard");
        console.log(error);
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, []);

  // ── Derived stats ──────────────────────────────────
  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter((r) => r.roomStatus === "occupied").length;
  const vacantRooms = rooms.filter((r) => r.roomStatus === "vacant").length;
  const occupancyRate =
    totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  const upcomingPayments = rentRecords
    .filter((r) => {
      if (!["pending", "partial", "overdue"].includes(r.status)) return false;
      const due = new Date(r.dueDate);
      const now = new Date();
      const diffDays = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
      return diffDays <= 7; // includes overdue (negative days) + due within 7 days
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  // Total potential rent vs collected
  const totalPotentialRent = rooms.reduce(
    (sum, r) => sum + (r.roomRent || 0),
    0,
  );
  const occupiedRentValue = rooms
    .filter((r) => r.roomStatus === "occupied")
    .reduce((sum, r) => sum + (r.roomRent || 0), 0);

  const recentTenants = [...tenants]
    .sort((a, b) => new Date(b.moveInDate) - new Date(a.moveInDate))
    .slice(0, 5);

  const collectionRate =
    rentStats?.totalRent > 0
      ? Math.round((rentStats.totalPaid / rentStats.totalRent) * 100)
      : 0;

  const totalRecords =
    (rentStats?.paidCount || 0) +
    (rentStats?.pendingCount || 0) +
    (rentStats?.partialCount || 0) +
    (rentStats?.overdueCount || 0);

  const paidPct = totalRecords
    ? Math.round(((rentStats?.paidCount || 0) / totalRecords) * 100)
    : 0;
  const pendingPct = totalRecords
    ? Math.round(((rentStats?.pendingCount || 0) / totalRecords) * 100)
    : 0;
  const overduePct = totalRecords
    ? Math.round(((rentStats?.overdueCount || 0) / totalRecords) * 100)
    : 0;
  const partialPct = totalRecords
    ? Math.round(((rentStats?.partialCount || 0) / totalRecords) * 100)
    : 0;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const currentMonth = new Date().toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-loading">
          <div className="loading-spinner" />
          <p>Loading dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* ── Header ── */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-greeting tour-greeting">
            {greeting()}
            {userData?.firstName ? `, ${userData.firstName}` : ""}
          </h1>
          <p className="dashboard-date">{currentMonth}</p>
        </div>
      </div>

      {/* ── Top Stats Row ── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon stat-icon-purple">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M9 21V12h6v9"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="stat-card-body">
            <div className="stat-card-number">{houses.length}</div>
            <div className="stat-card-label">Properties</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon stat-icon-cyan">
            <svg viewBox="0 0 24 24" fill="none">
              <rect
                x="3"
                y="3"
                width="7"
                height="7"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <rect
                x="14"
                y="3"
                width="7"
                height="7"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <rect
                x="3"
                y="14"
                width="7"
                height="7"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <rect
                x="14"
                y="14"
                width="7"
                height="7"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
          </div>
          <div className="stat-card-body">
            <div className="stat-card-number">{totalRooms}</div>
            <div className="stat-card-label">Total Rooms</div>
            <div className="stat-card-sub">{vacantRooms} vacant</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon stat-icon-green">
            <svg viewBox="0 0 24 24" fill="none">
              <circle
                cx="12"
                cy="8"
                r="4"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M4 20c0-4 3.6-7 8-7s8 3 8 7"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="stat-card-body">
            <div className="stat-card-number">{tenants.length}</div>
            <div className="stat-card-label">Tenants</div>
            <div className="stat-card-sub">{occupiedRooms} rooms occupied</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon stat-icon-orange">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M3 10h18M7 3v2m10-2v2M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="stat-card-body">
            <div className="stat-card-number">{occupancyRate}%</div>
            <div className="stat-card-label">Occupancy</div>
            <div className="stat-card-sub">
              {occupiedRooms} of {totalRooms} rooms
            </div>
          </div>
        </div>

        <div className="stat-card stat-card-wide">
          <div className="stat-card-icon stat-icon-purple">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="stat-card-body">
            <div className="stat-card-number">{collectionRate}%</div>
            <div className="stat-card-label">Collection Rate</div>
            <div className="stat-card-sub">
              {formatCurrency(rentStats?.totalPaid, currency)} of{" "}
              {formatCurrency(rentStats?.totalRent)}
            </div>
          </div>
        </div>

        {/* Rent Value card */}
        <div className="stat-card stat-card-wide">
          <div className="stat-card-icon stat-icon-cyan">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M2 8h20M2 16h20M12 2v20"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="stat-card-body">
            <div className="stat-card-number">
              {formatCurrency(occupiedRentValue)}
            </div>
            <div className="stat-card-label">Monthly Rent Value</div>
            <div className="stat-card-sub">
              {formatCurrency(totalPotentialRent)} potential ({totalRooms}{" "}
              rooms)
            </div>
          </div>
        </div>
      </div>

      {/* ── Rent Overview Bar ── */}
      <div className="rent-overview-card">
        <h2 className="section-title">Rent Overview</h2>
        <div className="rent-overview-grid">
          <div className="rent-overview-item rent-collected">
            <div className="rent-overview-amount">
              {formatCurrency(rentStats?.totalPaid)}
            </div>
            <div className="rent-overview-label">Collected</div>
            <div className="rent-overview-count">
              {rentStats?.paidCount || 0} payments
            </div>
          </div>
          <div className="rent-overview-divider" />
          <div className="rent-overview-item rent-pending">
            <div className="rent-overview-amount">
              {formatCurrency(rentStats?.totalPending)}
            </div>
            <div className="rent-overview-label">Outstanding</div>
            <div className="rent-overview-count">
              {(rentStats?.pendingCount || 0) + (rentStats?.overdueCount || 0)}{" "}
              payments
            </div>
          </div>
          <div className="rent-overview-divider" />
          <div className="rent-overview-item rent-overdue">
            <div className="rent-overview-amount">
              {rentStats?.overdueCount || 0}
            </div>
            <div className="rent-overview-label">Overdue</div>
            <div className="rent-overview-count">records</div>
          </div>
          <div className="rent-overview-divider" />
          <div className="rent-overview-item rent-partial">
            <div className="rent-overview-amount">
              {rentStats?.partialCount || 0}
            </div>
            <div className="rent-overview-label">Partial</div>
            <div className="rent-overview-count">records</div>
          </div>
        </div>

        {/* Collection progress bar */}
        <div className="collection-bar-wrap">
          <div className="collection-bar">
            <div
              className="collection-bar-fill"
              style={{ width: `${collectionRate}%` }}
            />
          </div>
          <span className="collection-bar-label">
            {collectionRate}% collected this period
          </span>
        </div>
      </div>

      {/* ── Bottom Row ── */}
      <div className="dashboard-bottom-grid">
        {/* Recent Tenants */}
        <div className="dashboard-card">
          <h2 className="section-title">Recent Tenants</h2>
          {recentTenants.length === 0 ? (
            <p className="empty-state-text">No tenants yet</p>
          ) : (
            <div className="recent-tenants-list">
              {recentTenants.map((tenant) => (
                <div key={tenant._id} className="recent-tenant-row">
                  <div className="tenant-avatar">
                    {tenant.firstName?.[0]}
                    {tenant.lastName?.[0]}
                  </div>
                  <div className="tenant-info">
                    <div className="tenant-full-name">
                      {tenant.firstName} {tenant.lastName}
                    </div>
                    <div className="tenant-meta">
                      {tenant.houseId?.name} · Room {tenant.roomId?.roomNumber}
                    </div>
                  </div>
                  <div className="tenant-move-in-date">
                    {new Date(tenant.moveInDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rent Status Donut */}
        <div className="dashboard-card">
          <h2 className="section-title">Rent Status Breakdown</h2>
          {totalRecords === 0 ? (
            <p className="empty-state-text">No rent records yet</p>
          ) : (
            <div className="donut-section">
              <div
                className="donut"
                style={{
                  background: `conic-gradient(
                    #059669 0% ${paidPct}%,
                    #dc2626 ${paidPct}% ${paidPct + overduePct}%,
                    #ea580c ${paidPct + overduePct}% ${paidPct + overduePct + partialPct}%,
                    #94a3b8 ${paidPct + overduePct + partialPct}% 100%
                  )`,
                }}
              >
                <div className="donut-hole">
                  <div className="donut-center-number">{totalRecords}</div>
                  <div className="donut-center-label">records</div>
                </div>
              </div>

              <div className="donut-legend">
                <div className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ background: "#059669" }}
                  />
                  <span className="legend-label">Paid</span>
                  <span className="legend-value">
                    {rentStats?.paidCount || 0} <em>({paidPct}%)</em>
                  </span>
                </div>
                <div className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ background: "#dc2626" }}
                  />
                  <span className="legend-label">Overdue</span>
                  <span className="legend-value">
                    {rentStats?.overdueCount || 0} <em>({overduePct}%)</em>
                  </span>
                </div>
                <div className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ background: "#ea580c" }}
                  />
                  <span className="legend-label">Partial</span>
                  <span className="legend-value">
                    {rentStats?.partialCount || 0} <em>({partialPct}%)</em>
                  </span>
                </div>
                <div className="legend-item">
                  <span
                    className="legend-dot"
                    style={{ background: "#94a3b8" }}
                  />
                  <span className="legend-label">Pending</span>
                  <span className="legend-value">
                    {rentStats?.pendingCount || 0} <em>({pendingPct}%)</em>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
