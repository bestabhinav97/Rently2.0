import { Outlet } from "react-router-dom";
import Header from "../header/header";
import "./ProtectedLayout.css";
import AppTour from "./AppTour";
import ErrorBoundary from "./ErrorBoundary";
import { useState, useRef } from "react";

function ProtectedLayout({ userData, setUserData }) {
  const [tourRun, setTourRun] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);
  const tourStarted = useRef(false); // 👈 prevents restart on remount

  const handleTourComplete = (updatedUser) => {
    setUserData(updatedUser);
  };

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
            tourStarted={tourStarted}
          />
        </ErrorBoundary>
      )}
      <Header userData={userData} setUserData={setUserData} />
      <main className="mainContent">
        <Outlet />
      </main>
    </div>
  );
}

export default ProtectedLayout;
