import { useState, useEffect, useContext } from "react";
import AuthContext from "../../context/AuthContext/AuthContext";
import houseApi from "../../api/houseApi";
import tenantApi from "../../api/tenantApi";
import rentApi from "../../api/rentApi";
import { toast } from "react-toastify";

// New Component Imports
import DashboardHeader from "../../components/Dashboard/DashboardHeader";
import StatsGrid from "../../components/Dashboard/StatsGrid";
import RentOverview from "../../components/Dashboard/RentOverview";
import RecentTenants from "../../components/Dashboard/RecentTenants";
import RentStatusBreakdown from "../../components/Dashboard/RentStatusBreakdown";
import "./Dashboard.css";

function Dashboard() {
  const { userData } = useContext(AuthContext);
  const currency = "INR";

  const [houses, setHouses] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [rentStats, setRentStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function fetchAll() {
      try {
        setLoading(true);
        setError("");
        // Optimized concurrent network requests
        const [housesRes, tenantsRes, rentRes, roomsRes] = await Promise.all([
          houseApi.getHouse(),
          tenantApi.fetchAllTenants(),
          rentApi.getRentStatistics(),
          houseApi.getAllRooms(),
        ]);

        if ([housesRes, tenantsRes, rentRes, roomsRes].some(res => !res.success)) throw new Error("Unable to load dashboard data");
        setHouses(housesRes.data);
        if (tenantsRes.success) setTenants(tenantsRes.data);
        if (rentRes.success) setRentStats(rentRes.data.statistics);
        if (roomsRes.success) setRooms(roomsRes.data);
      } catch (error) {
        setError(error.message);
        toast.error("Error loading dashboard");
        console.error("Dashboard Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
  }, [attempt]);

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

  if (error) return <div className="page-state" role="alert">{error} <button onClick={() => setAttempt(a => a + 1)}>Retry</button></div>;

  return (
    <div className="dashboard-container">
      <DashboardHeader firstName={userData?.firstName} />

      <StatsGrid
        housesCount={houses.length}
        rooms={rooms}
        tenantsCount={tenants.length}
        rentStats={rentStats}
        currency={currency}
      />

      <RentOverview rentStats={rentStats} currency={currency} />

      <div className="dashboard-bottom-grid">
        <RecentTenants tenants={tenants} />
        <RentStatusBreakdown rentStats={rentStats} />
      </div>
    </div>
  );
}

export default Dashboard;
