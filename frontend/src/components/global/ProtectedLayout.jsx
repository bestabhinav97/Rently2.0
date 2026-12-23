import { Outlet, useMatch } from "react-router-dom";
import Header from "../header/header";
import "./ProtectedLayout.css";
import AppTour from "./AppTour";
import ErrorBoundary from "./ErrorBoundary";
import { useState, useRef, useContext } from "react";
import AuthContext from "../../context/AuthContext/AuthContext";
import TopBar from "./TopBar";

function ProtectedLayout() {
  const [tourRun, setTourRun] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);
  const tourStartedRef = useRef(false);
  const { userData, setUserData } = useContext(AuthContext);
  const dashboard = useMatch("/");
  const tenant = userData?.role === "tenant";

  return (
    <div className="layout rental rent-home">
      {!tenant && userData?.needsTutorial && (
        <ErrorBoundary fallback={null}>
          <AppTour
            user={userData}
            onTourComplete={setUserData}
            run={tourRun}
            setRun={setTourRun}
            stepIndex={tourStepIndex}
            setStepIndex={setTourStepIndex}
            tourStartedRef={tourStartedRef}
          />
        </ErrorBoundary>
      )}
      <Header userData={userData} />
      <main className="mainContent">
        {dashboard ? <Outlet /> : (
          <div className="rent-page">
            <TopBar user={userData} title={tenant ? "Tenant portal" : "Property management"} />
            <Outlet />
          </div>
        )}
      </main>
    </div>
  );
}

export default ProtectedLayout;
