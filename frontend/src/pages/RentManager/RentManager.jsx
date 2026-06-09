import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./RentManager.css";
import rentApi from "../../api/rentApi";
import { toast } from "react-toastify";
import { formatCurrency } from "../../utils/currency";

function RentManager() {
  const { houseId } = useParams();
  const [tenants, setTenants] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [rentRecords, setRentRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Get all tenants in the house
  useEffect(() => {
    const fetchTenants = async () => {
      try {
        setLoading(true);
        const response = await rentApi.getTenantsByHouseId(houseId);
        if (response.success) {
          setTenants(response.data);
        } else {
          toast.error("Error loading tenants");
        }
      } catch (error) {
        console.log(error);
        toast.error("Error loading tenants");
      } finally {
        setLoading(false);
      }
    };

    if (houseId) {
      fetchTenants();
    }
  }, [houseId]);

  const handleSelectTenant = async (tenant) => {
    setSelectedTenant(tenant);
    setLoading(true);

    try {
      const response = await rentApi.getTenantRentRecords(tenant._id);
      if (response.success) {
        setRentRecords(response.data);
      } else {
        setRentRecords([]);
        toast.info("No rent records found. Generate them first.");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error loading rent records");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRent = async () => {
    if (!selectedTenant) {
      toast.error("Please select a tenant first");
      return;
    }

    setGenerating(true);
    try {
      const response = await rentApi.generateRentRecords(selectedTenant._id);
      if (response.success) {
        toast.success(response.message);
        // Refresh rent records
        const recordResponse = await rentApi.getTenantRentRecords(
          selectedTenant._id,
        );
        if (recordResponse.success) {
          setRentRecords(recordResponse.data);
        }
      } else {
        toast.info(response.data);
      }
    } catch (error) {
      console.log(error);
      toast.error("Error generating rent records");
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdatePaymentStatus = async (rentPaymentId, status) => {
    try {
      const paidDate = status === "paid" ? new Date().toISOString() : null;
      const amountPaid =
        status === "paid"
          ? rentRecords.find((r) => r._id === rentPaymentId)?.rentAmount
          : 0;

      const response = await rentApi.updateRentPaymentStatus(
        rentPaymentId,
        status,
        amountPaid,
        paidDate,
      );

      if (response.success) {
        toast.success("Payment status updated");
        // Update local state
        setRentRecords(
          rentRecords.map((record) =>
            record._id === rentPaymentId
              ? { ...record, status, amountPaid, paidDate }
              : record,
          ),
        );
      } else {
        toast.error("Error updating payment status");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error updating payment status");
    }
  };

  const handleSendReminder = async (rentPaymentId, method) => {
    try {
      const response = await rentApi.sendReminder(rentPaymentId, method);
      if (response.success) {
        toast.success(`Reminder sent via ${method}`);
      } else {
        toast.error("Error sending reminder");
      }
    } catch (error) {
      console.log(error);
      toast.error("Error sending reminder");
    }
  };

  const getMonthYear = (month, year) => {
    const date = new Date(year, month - 1);
    return date.toLocaleString("default", { month: "long", year: "numeric" });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return "green";
      case "pending":
        return "red";
      case "partial":
        return "orange";
      case "overdue":
        return "darkred";
      default:
        return "gray";
    }
  };

  return (
    <div className="rent-manager-container">
      <h1>Rent Management</h1>

      <div className="rent-manager-content">
        {/* Tenant Selection Section */}
        <div className="tenant-selection-section">
          <h2>Select Tenant</h2>
          {tenants.length === 0 ? (
            <p className="no-tenants">No tenants available</p>
          ) : (
            <div className="tenant-list">
              {tenants.map((tenant) => (
                <div
                  key={tenant._id}
                  className={`tenant-card ${
                    selectedTenant?._id === tenant._id ? "active" : ""
                  }`}
                  onClick={() => handleSelectTenant(tenant)}
                >
                  <p className="tenant-name">
                    {tenant.firstName} {tenant.lastName}
                  </p>
                  <p className="tenant-email">{tenant.email}</p>
                  {tenant.roomId && (
                    <p className="tenant-room">
                      <strong>Room: {tenant.roomId.roomNumber}</strong>
                    </p>
                  )}
                  <p className="tenant-move-in">
                    Move-in: {new Date(tenant.moveInDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rent Records Section */}
        {selectedTenant && (
          <div className="rent-records-section">
            <div className="rent-header">
              <div>
                <h2>
                  Rent Records - {selectedTenant.firstName}{" "}
                  {selectedTenant.lastName}
                </h2>
                <p className="move-in-date">
                  Move-in Date:{" "}
                  {new Date(selectedTenant.moveInDate).toLocaleDateString()}
                </p>
              </div>
              <button
                className="generate-btn"
                onClick={handleGenerateRent}
                disabled={generating}
              >
                {generating ? "Generating..." : "Generate 12 Months Rent"}
              </button>
            </div>

            {loading ? (
              <p className="loading">Loading rent records...</p>
            ) : rentRecords.length === 0 ? (
              <p className="no-records">
                No rent records. Generate them first.
              </p>
            ) : (
              <div className="rent-records-table">
                <table>
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Year</th>
                      <th>Rent Amount</th>
                      <th>Due Date</th>
                      <th>Amount Paid</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rentRecords.map((record) => (
                      <tr key={record._id}>
                        <td>
                          {
                            getMonthYear(record.month, record.year).split(
                              " ",
                            )[0]
                          }
                        </td>
                        <td>{record.year}</td>
                        <td>{formatCurrency(record.rentAmount)}</td>
                        <td>{new Date(record.dueDate).toLocaleDateString()}</td>
                        <td>{formatCurrency(record.amountPaid)}</td>
                        <td>
                          <span
                            className="status-badge"
                            style={{ color: getStatusColor(record.status) }}
                          >
                            {record.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="actions-cell">
                          <button
                            className="action-btn paid-btn"
                            onClick={() =>
                              handleUpdatePaymentStatus(record._id, "paid")
                            }
                            title="Mark as Paid"
                          >
                            ✓ Paid
                          </button>
                          <button
                            className="action-btn pending-btn"
                            onClick={() =>
                              handleUpdatePaymentStatus(record._id, "pending")
                            }
                            title="Mark as Pending"
                          >
                            ✗ Pending
                          </button>
                          <button
                            className="action-btn email-btn"
                            onClick={() =>
                              handleSendReminder(record._id, "email")
                            }
                            title="Send Email Reminder"
                          >
                            📧 Email
                          </button>
                          <button
                            className="action-btn phone-btn"
                            onClick={() =>
                              handleSendReminder(record._id, "phone")
                            }
                            title="Send Phone Reminder"
                          >
                            📱 Phone
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default RentManager;
