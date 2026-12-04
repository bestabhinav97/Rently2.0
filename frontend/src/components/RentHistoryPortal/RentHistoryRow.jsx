import { API_BASE, request, json } from "../../api/client";
import { useState } from "react";
import StatusBadge from "./StatusBadge";
import { MONTH_NAMES, formatDate } from "./formatters";
import { formatCurrency } from "../../utils/currency";

function RentHistoryRow({ entry }) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [paymentStatus] = useState(entry.status);
  const [error, setError] = useState("");
  async function reconcile(cancel = false) {
    setBusy(true);
    const res = await request(cancel ? "/payments/cancel-checkout" : `/payments/checkout-status?session_id=${encodeURIComponent(entry.stripeSessionId)}`, cancel ? json("POST", { sessionId: entry.stripeSessionId }) : {});
    if (res.success) window.location.reload();
    else setError(res.message);
    setBusy(false);
  }

  // Safe extraction of the populated rentPaymentId object
  const record =
    entry.rentPaymentId && typeof entry.rentPaymentId === "object"
      ? entry.rentPaymentId
      : {};

  // Extract nested room and house data safely
  const houseName = entry.snapshot?.houseName || record.houseId?.name || "Unknown Property";
  const roomNumber = entry.snapshot?.roomNumber || record.roomId?.roomNumber;
  const locationDetails = roomNumber ? `${houseName} - Room ${roomNumber}` : houseName;

  // Date and period formatting
  const monthLabel = record.month ? MONTH_NAMES[record.month - 1] : null;
  const period = monthLabel ? `${monthLabel} ${record.year}` : "Rent Payment";
  const monthAbbrev = monthLabel ? monthLabel.slice(0, 3).toUpperCase() : "—";

  const status = paymentStatus;

  // Stripe ID formatting
  const stripeId = entry.stripePaymentIntentId;
  const shortStripeId = stripeId
    ? `${stripeId.substring(0, 10)}...${stripeId.substring(stripeId.length - 6)}`
    : null;

  // 1. Copy to Clipboard Function
  const handleCopyId = async () => {
    if (!stripeId) return;
    try {
      await navigator.clipboard.writeText(stripeId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset "Copied!" text after 2 seconds
    } catch (err) {
      console.error("Failed to copy ID: ", err);
    }
  };

  // 2. Download Invoice Function
  const handleDownload = async () => {
    try {
      // Adjust URL to match your backend port/setup
      const response = await fetch(
        `${API_BASE}/users/downloadInvoice?paymentId=${entry._id}`,
        {
          method: "GET",
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error(
          "Network response was not ok failed to download invoice",
        );
      }

      // Convert response data into a file blob (assuming PDF format)
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      // Create a temporary anchor element to trigger the download
      const a = document.createElement("a");
      a.href = url;
      a.download = `Invoice-${period.replace(/\s+/g, "-")}.pdf`;
      document.body.appendChild(a);
      a.click();

      // Clean up the DOM and URL object
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading invoice:", error.message);
      alert("Could not download invoice. Please try again later.");
    }
  };

  return (
    <div
      className="rent-history-row"
      style={{
        display: "flex",
        alignItems: "center",
        padding: "16px",
        borderBottom: "1px solid #eee",
      }}
    >
      {/* Month Icon Indicator */}
      <div className="rent-history-period-icon">{monthAbbrev}</div>

      {/* Core Payment & Location Information */}
      <div
        className="rent-history-info"
        style={{ flex: 1, marginLeft: "16px" }}
      >
        <div
          className="rent-history-period"
          style={{ fontWeight: "600", fontSize: "1rem" }}
        >
          {period}
        </div>
        <div
          className="rent-history-meta"
          style={{ color: "#666", fontSize: "0.85rem", marginTop: "4px" }}
        >
          <div>{locationDetails}</div>
          {record.dueDate && (
            <span style={{ fontSize: "0.8rem", color: "#888" }}>
              Due: {formatDate(record.dueDate)}
            </span>
          )}
        </div>
      </div>

      {/* Transaction Details (Stripe & Receipt Info) */}
      <div
        className="rent-history-transaction"
        style={{
          flex: 1,
          textAlign: "left",
          fontSize: "0.85rem",
          color: "#666",
        }}
      >
        {shortStripeId && (
          <div
            onClick={handleCopyId}
            title="Click to copy full ID"
            style={{
              fontFamily: "monospace",
              cursor: "pointer",
              display: "inline-block",
              background: "#f5f5f5",
              padding: "2px 6px",
              borderRadius: "4px",
              border: "1px solid #e0e0e0",
            }}
          >
            <span style={{ color: "#777" }}>TXID:</span>{" "}
            {copied ? "Copied! ✅" : shortStripeId}
          </div>
        )}
        <div
          className="rent-history-amount-meta"
          style={{ fontSize: "0.8rem", color: "#888", marginTop: "4px" }}
        >
          {paymentStatus !== "succeeded" ? "Not collected" : `${entry.method === "manual" ? "Recorded by landlord" : "Paid"}: ${formatDate(entry.paidAt)}`}
        </div>
      </div>

      {/* Financial Amount */}
      <div
        className="rent-history-amount"
        style={{ textAlign: "right", marginRight: "20px" }}
      >
        <div
          className="rent-history-amount-value"
          style={{ fontWeight: "bold", fontSize: "1.1rem", color: "#111" }}
        >
          {formatCurrency(entry.amount, entry.currency)}
        </div>
      </div>

      {/* Status Badge & Download Button Action Area */}
      <div
        className="rent-history-actions"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          minWidth: "150px",
          justifyContent: "flex-end",
        }}
      >
        <StatusBadge status={status} />
        {error && <span role="alert">{error}</span>}
        {paymentStatus === "pending" && entry.stripeSessionId && <><button disabled={busy} onClick={() => reconcile()}>Refresh status</button><button disabled={busy} onClick={() => reconcile(true)}>Cancel checkout</button></>}

        <button
          disabled={paymentStatus !== "succeeded"} onClick={handleDownload}
          title={paymentStatus === "succeeded" ? "Download receipt" : "Receipt available after payment completes"}
          style={{
            background: "#ffffff",
            border: "1px solid #ccc",
            borderRadius: "4px",
            padding: "6px 10px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.85rem",
            color: "#333",
            transition: "all 0.2s",
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.backgroundColor = "#f0f0f0")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.backgroundColor = "#ffffff")
          }
        >
          {/* Simple Inline Download Icon (SVG) */}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ marginRight: "4px" }}
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Invoice
        </button>
      </div>
    </div>
  );
}

export default RentHistoryRow;
