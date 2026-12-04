import { Outlet } from "react-router-dom";
import Header from "../header/header";
import "./ProtectedLayout.css";
import AppTour from "./AppTour";
import ErrorBoundary from "./ErrorBoundary";
import { useState, useRef, useContext } from "react";
import AuthContext from "../../context/AuthContext/AuthContext";
import TenantPortalSidebar from "../../components/TenantPortalSidebar/TenantPortalSidebar";

function ProtectedLayout() {
  const [tourRun, setTourRun] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);
  const tourStartedRef = useRef(false);
  const { userData, setUserData } = useContext(AuthContext);

  const handleTourComplete = (updatedUser) => {
    setUserData(updatedUser);
  };

  // 📱 IF THE USER IS A CLIENT/TENANT
  if (userData?.role === "tenant") {
    return (
      <div className="client-layout">
        {/* If you want a completely separate navbar for clients, import and place it here instead of <Header /> */}
        <TenantPortalSidebar userData={userData} setUserData={setUserData} />
        <main className="clientMainContent">
          <Outlet /> {/* Client dashboard / rent pages render here */}
        </main>
      </div>
    );
  }

  // 🛠️ IF THE USER IS A MANAGER (Your original code)
  return (
    <div className="layout">
      {userData?.needsTutorial && (
        <ErrorBoundary fallback={null}>
          <AppTour
            user={userData}
            onTourComplete={handleTourComplete}
            run={tourRun}
            setRun={setTourRun}
            stepIndex={tourStepIndex}
            setStepIndex={setTourStepIndex}
            tourStartedRef={tourStartedRef}
          />
        </ErrorBoundary>
      )}
      <Header userData={userData} setUserData={setUserData} />
      <main className="mainContent">
        <Outlet /> {/* Manager pages render here */}
      </main>
    </div>
  );
}

export default ProtectedLayout;
