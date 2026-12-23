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

function Dashboard() {
  const { userData } = useContext(AuthContext);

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
        if (rentRes.success) setRentStats({ ...rentRes.data.statistics, records: rentRes.data.records });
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

  const now = new Date();
  const records = rentStats?.records ?? [];
  const month = records.filter(bill =>
    bill.year === now.getFullYear() && bill.month === now.getMonth() + 1
  );
  const overdue = records.filter(bill => bill.status === "overdue");

  return (
    <div className="rent-page">
      <DashboardHeader user={userData} now={now} overdue={overdue} error={error} />
      {loading ? (
        <p role="status">Loading dashboard…</p>
      ) : error ? (
        <div className="page-state" role="alert">
          {error}
          <button className="primary-action" onClick={() => setAttempt(a => a + 1)}>Retry</button>
        </div>
      ) : (
        <>
          <RentOverview month={month} overdue={overdue} rentStats={rentStats} tenants={tenants} />
          <StatsGrid housesCount={houses.length} rooms={rooms} tenantsCount={tenants.length} />
          <RecentTenants tenants={tenants} />
        </>
      )}
    </div>
  );
}

export default Dashboard;
