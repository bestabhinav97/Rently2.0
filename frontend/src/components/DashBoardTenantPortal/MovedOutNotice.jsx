import { Link } from "react-router-dom";
export default function MovedOutNotice({ tenancy, showHistoryLink = false }) {
  const snapshot = tenancy?.residenceSnapshot;
  return <section className="moved-out-notice" role="status">
    <h2>You have been moved out</h2>
    <p>Your tenancy has ended. Your account, rent payment history and receipts remain available.</p>
    {snapshot?.houseName && <p>Previous residence: {snapshot.houseName}{snapshot.roomNumber ? `, Room ${snapshot.roomNumber}` : ""}.</p>}
    {tenancy?.movedOutAt && <p>Moved out on {new Date(tenancy.movedOutAt).toLocaleDateString()}.</p>}
    {showHistoryLink && <Link to="/tenantPortal/rent-history">View rent history and receipts</Link>}
  </section>;
}
