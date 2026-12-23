import { PageHeader, Action } from "../../components/global/RentalUI";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import tenantApi from "../../api/tenantApi";
import "./TenantPage.css";
import { formatCurrency } from "../../utils/currency";

export default function TenantPage() {
  const navigate = useNavigate();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterHouse, setFilterHouse] = useState("all");

  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    tenantApi.fetchAllTenants().then(res => {
      if (!active) return;
      if (res.success) { setTenants(res.data); setError(""); }
      else { setError(res.message); toast.error(res.message); }
      setLoading(false);
    });
    return () => { active = false; };
  }, [attempt]);

  const handleTrackRent = (tenant) => {
    navigate(`/properties/${tenant.houseId._id}/rent`, {
      state: { tenantId: tenant._id },
    });
  };

  const filteredTenants =
    filterHouse === "all"
      ? tenants
      : tenants.filter((tenant) => tenant.houseId._id === filterHouse);

  const uniqueHouses = [
    ...new Map(
      tenants.map((tenant) => [tenant.houseId._id, tenant.houseId]),
    ).values(),
  ];

  if (loading) {
    return (
      <div className="tenantsPageContainer">
        <PageHeader title="Tenants" />
        <p className="page-state tour-tenant-view" role="status">Loading tenants…</p>
      </div>
    );
  }
  if (error) return <><PageHeader title="Tenants" /><div className="page-state" role="alert">{error} <button onClick={() => { setLoading(true); setAttempt(a => a + 1); }}>Retry</button></div></>;
  return (
    <div className="tenantsPageContainer">
      <PageHeader title="Tenants">
        <div className="filterSection">
          <label htmlFor="houseFilter">Property</label>
          <select
            id="houseFilter"
            value={filterHouse}
            onChange={(e) => setFilterHouse(e.target.value)}
            className="houseFilter"
          >
            <option value="all">All properties</option>
            {uniqueHouses.map((house) => (
              <option key={house._id} value={house._id}>
                {house.name}
              </option>
            ))}
          </select>
        </div>
      </PageHeader>

      {filteredTenants.length === 0 ? (
        <div className="emptyState tour-tenant-view">
          <p>No tenants found</p>
        </div>
      ) : (
        <div className="tenantsTableContainer tour-tenant-view">
          <table className="tenantsTable">
            <thead>
              <tr>
                <th>Tenant</th><th>Home</th><th>Move-in</th><th>Monthly rent</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTenants.map(tenant => (
                <tr key={tenant._id}>
                  <td>
                    <div className="contact">
                      <span className="initials">{tenant.firstName?.[0]}{tenant.lastName?.[0]}</span>
                      <div><strong>{tenant.firstName} {tenant.lastName}</strong>
                        <small>{tenant.email}</small><small>{tenant.phoneNumber}</small>
                      </div>
                    </div>
                  </td>
                  <td>{tenant.houseId.name}<small>Room {tenant.roomId.roomNumber}</small>
                    {tenant.livingWith.length > 0 && <small>Living with {tenant.livingWith.join(", ")}</small>}
                  </td>
                  <td>{new Date(tenant.moveInDate).toLocaleDateString()}</td>
                  <td>{formatCurrency(tenant.roomId.roomRent)}</td>
                  <td><Action className="trackBtn text-link" onClick={() => handleTrackRent(tenant)} title="Track rent payments">Track</Action></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
