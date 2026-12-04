import { Link } from "react-router-dom";
import MovedOutNotice from "../../../components/DashBoardTenantPortal/MovedOutNotice";
import { useContext, useEffect, useState } from "react";
import PortalHero from "../../../components/DashBoardTenantPortal/PortalHero";
import RentSection from "../../../components/DashBoardTenantPortal/RentSection";
import InfoSection from "../../../components/DashBoardTenantPortal/InfoSection";
import AuthContext from "../../../context/AuthContext/AuthContext";
import { API_BASE, request, json } from "../../../api/client";
import "./DashBoardTenantPortal.css";
export default function DashBoardTenantPortal() {
  const { userData } = useContext(AuthContext);
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [inviteCode, setInviteCode] = useState("");
  useEffect(() => {
    let active = true;
    let sequence = 0;
    async function refresh() {
      const current = ++sequence;
      const data = await request("/portal/getTenantResidentInfo");
      if (!active || current !== sequence) return;
      if (data.success) { setInfo(data); setError(""); }
      else setError(data.message);
      setLoading(false);
    }
    const refreshVisible = () => { if (!document.hidden) refresh(); };
    refresh();
    window.addEventListener("focus", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    const timer = window.setInterval(refreshVisible, 30000);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshVisible);
      document.removeEventListener("visibilitychange", refreshVisible);
    };
  }, [userData._id, attempt]);
  async function claim(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const res = await request("/portal/claim-invite", json("POST", { inviteCode }));
    if (res.success) { setLoading(true); setAttempt(a => a + 1); }
    else setError(res.message);
    setBusy(false);
  }
  async function pay(record) {
    if (busy) return;
    setBusy(true); setError("");
    const data = await request("/payments/pay-rent", json("POST", { rentPaymentId: record._id }));
    if (data.success && data.url) window.location.assign(data.url);
    else { setError(data.message || "Checkout could not be started."); setBusy(false); }
  }
  if (loading) return <p className="page-state" role="status">Loading your tenancy...</p>;
  return <div className="tp-container">
    {error && <div className="tp-error-banner" role="alert">{error} <button onClick={() => { setLoading(true); setAttempt(a => a + 1); }}>Retry</button></div>}
    {info?.movedOut && <MovedOutNotice tenancy={info.tenant} showHistoryLink />}
    {info && !info.house && !info.movedOut && <p>No active tenancy is linked to your account. Contact your landlord for an invitation. <Link to="/tenantPortal/rent-history">View rent history</Link></p>}
    {info && !info.house && <form className="modal-form dashboard-card" onSubmit={claim}><h2>Join your next tenancy</h2><label htmlFor="claimInvite">Invite code</label><input id="claimInvite" required value={inviteCode} onChange={event => setInviteCode(event.target.value.toUpperCase())} /><button className="modal-submit-btn" disabled={busy}>Link tenancy</button></form>}
    <PortalHero userData={userData} house={info?.house} API_BASE={API_BASE} imgError={imgError} onImgError={() => setImgError(true)} />
    {info?.house && info?.room && <div style={{ margin: "0 0 20px" }}><Link className="action-secondary" to="/tenantPortal/maintenance">Report a maintenance issue</Link></div>}
    {info?.house && info?.room && <div className="tp-body"><div className="tp-property-pill"><div className="tp-property-pill-text"><span className="tp-property-name">{info.house.name}</span><span className="tp-property-address">{info.house.address}</span></div><span className="tp-type-badge">{info.house.type}</span></div><div aria-busy={busy}><RentSection rents={info.rents} onPay={pay} busy={busy} /></div><InfoSection room={info.room} tenant={info.tenant} /></div>}
  </div>;
}
