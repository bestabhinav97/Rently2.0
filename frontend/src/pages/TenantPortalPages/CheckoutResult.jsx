import { PageHeader } from "../../components/global/RentalUI";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { request, json } from "../../api/client";
import { formatCurrency } from "../../utils/currency";
export default function CheckoutResult({ cancelled = false }) {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true, timer;
    async function check() {
      const data = sessionId ? await request(cancelled ? "/payments/cancel-checkout" : `/payments/checkout-status?session_id=${encodeURIComponent(sessionId)}`, cancelled ? json("POST", { sessionId }) : {}) : { success: false, message: "No checkout session was supplied." };
      if (!active) return;
      setResult(data);
      if (data.success && data.data.status === "pending") timer = setTimeout(check, 3000);
    }
    check();
    return () => { active = false; clearTimeout(timer); };
  }, [sessionId, cancelled, attempt]);
  const paid = result?.success && result.data.status === "succeeded";
  return <div className="dashboard-container"><div className="dashboard-card">
    <PageHeader title={paid ? "Payment complete" : cancelled ? "Checkout cancelled" : "Payment status"} />
    <p role="status">{!result ? "Checking your payment..." : !result.success ? result.message : paid ? `Your rent payment${result.data.amount ? ` of ${formatCurrency(result.data.amount, result.data.currency)}` : ""} has been recorded.` : result.data.status === "pending" ? "Your payment is processing. This page updates automatically." : "No payment was collected. You can try again from your dashboard."}</p>
    {result && !result.success && <button className="btn primary" onClick={() => { setResult(null); setAttempt(a => a + 1); }}>Retry</button>}
    <div className="room-manager-actions"><Link to="/tenantPortal/tenant-dashboard">Return to dashboard</Link><Link to="/tenantPortal/rent-history">Payment history and receipts</Link></div>
  </div></div>;
}
