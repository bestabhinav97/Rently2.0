import { useContext } from "react";
import { useSearchParams } from "react-router-dom";
import AuthContext from "../../context/AuthContext/AuthContext";
import ProfileSection from "../../components/Settings/ProfileSection";
import SecuritySection from "../../components/Settings/SecuritySection";
import PaymentSection from "../../components/Settings/PaymentSection";
import { PageHeader } from "../../components/global/RentalUI";
import { NAV } from "../../components/Settings/icons";
import "./Settings.css";
export default function Settings() {
  const { userData, setUserData } = useContext(AuthContext);
  const [params, setParams] = useSearchParams();
  const items = NAV.filter(item => item.id !== "payment" || userData.role === "landlord");
  const active = items.some(item => item.id === params.get("tab")) ? params.get("tab") : "profile";
  return <div className="settings"><PageHeader title="Settings" /><nav className="s-nav" aria-label="Settings navigation">{items.map(item => <button key={item.id} className={`s-nav__item${active === item.id ? " s-nav__item--active" : ""}`} aria-pressed={active === item.id} onClick={() => setParams({ tab: item.id })}>{item.label}</button>)}</nav><div className="s-main">
    {active === "profile" && <ProfileSection userData={userData} setUserData={setUserData} />}
    {active === "security" && <SecuritySection userData={userData} />}
    {active === "payment" && <PaymentSection />}
  </div></div>;
}
