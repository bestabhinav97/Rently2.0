import { API_BASE, request, json } from "../../api/client";
import { useState } from "react";
import { ListRow, Status, Action } from "../global/RentalUI";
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
  const houseName = entry.snapshot?.houseName || record.houseId?.name || "Unknown property";
  const roomNumber = entry.snapshot?.roomNumber || record.roomId?.roomNumber;
  const locationDetails = roomNumber ? `${houseName} - Room ${roomNumber}` : houseName;

  // Date and period formatting
  const monthLabel = record.month ? MONTH_NAMES[record.month - 1] : null;
  const period = monthLabel ? `${monthLabel} ${record.year}` : "Rent payment";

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
    <ListRow as="article" className="rent-ledger-row">
      <div>
        <h2>{locationDetails}</h2><p>Rent for {period}</p>
        {record.dueDate && <small>Due {formatDate(record.dueDate)}</small>}
      </div>
      <div>
        {shortStripeId && <Action onClick={handleCopyId} title="Copy transaction ID">{copied ? "Copied" : shortStripeId}</Action>}
        <small>{status !== "succeeded" ? "Not collected" : (entry.method === "manual" ? "Recorded by landlord " : "Paid ") + formatDate(entry.paidAt)}</small>
      </div>
      <div className="rent-ledger-amount">
        <strong>{formatCurrency(entry.amount, entry.currency)}</strong>
        <Status value={status}>{status === "succeeded" ? "Paid" : undefined}</Status>
      </div>
      <div className="row-actions">
        {error && <span role="alert">{error}</span>}
        {status === "pending" && entry.stripeSessionId && <>
          <Action disabled={busy} onClick={() => reconcile()}>Refresh status</Action>
          <Action disabled={busy} onClick={() => reconcile(true)}>Cancel checkout</Action>
        </>}
        <Action disabled={status !== "succeeded"} onClick={handleDownload}
          title={status === "succeeded" ? "Download receipt" : "Receipt available after payment completes"}>
          Invoice
        </Action>
      </div>
    </ListRow>
  );
}

export default RentHistoryRow;
