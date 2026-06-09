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

  useEffect(() => {
    fetchAllTenants();
  }, []);
  useEffect(() => {
    console.log("TenantPage MOUNTED");
    return () => console.log("TenantPage UNMOUNTED");
  }, []);

  const fetchAllTenants = async () => {
    try {
      setLoading(true);
      const res = await tenantApi.fetchAllTenants();
      if (res.success) {
        setTenants(res.data);
      } else {
        toast.error(res.data || "Failed to fetch tenants");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error fetching tenants");
    } finally {
      setLoading(false);
    }
  };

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
        <div className="tour-tenant-view">Loading...</div>
      </div>
    );
  }
  return (
    <div className="tenantsPageContainer">
      <div className="tenantsPageHeader">
        <h1>All Tenants</h1>
        <div className="filterSection">
          <label htmlFor="houseFilter">Filter by House: </label>
          <select
            id="houseFilter"
            value={filterHouse}
            onChange={(e) => setFilterHouse(e.target.value)}
            className="houseFilter"
          >
            <option value="all">All Houses</option>
            {uniqueHouses.map((house) => (
              <option key={house._id} value={house._id}>
                {house.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredTenants.length === 0 ? (
        <div className="emptyState tour-tenant-view">
          <p>No tenants found</p>
        </div>
      ) : (
        /* UPDATED: Added tour-tenant-view class right here 👇 */
        <div className="tenantsTableContainer tour-tenant-view">
          <table className="tenantsTable">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>DOB</th>
                <th>Move-In Date</th>
                <th>House</th>
                <th>Room</th>
                <th>Room Rent</th>
                <th>Living With</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTenants.map((tenant) => (
                <tr key={tenant._id} className="tenantRow">
                  <td className="nameCell">
                    {tenant.firstName} {tenant.lastName}
                  </td>
                  <td>{tenant.email}</td>
                  <td>{tenant.phoneNumber}</td>
                  <td>{new Date(tenant.dob).toLocaleDateString()}</td>
                  <td>{new Date(tenant.moveInDate).toLocaleDateString()}</td>
                  <td className="houseCell">{tenant.houseId.name}</td>
                  <td>{tenant.roomId.roomNumber}</td>
                  <td className="rentCell">
                    {formatCurrency(tenant.roomId.roomRent)}
                  </td>
                  <td className="livingWithCell">
                    {tenant.livingWith.length > 0
                      ? tenant.livingWith.join(", ")
                      : "-"}
                  </td>
                  <td className="actionsCell">
                    <button
                      className="trackBtn"
                      onClick={() => handleTrackRent(tenant)}
                      title="Track rent payments"
                    >
                      Track
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
