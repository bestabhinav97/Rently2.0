import React, { useEffect } from "react";
import Joyride from "react-joyride";
import { useNavigate } from "react-router-dom";

export default function AppTour({
  user,
  onTourComplete,
  run,
  setRun,
  stepIndex,
  setStepIndex,
  tourStarted,
}) {
  const navigate = useNavigate();

  const steps = [
    {
      target: ".tour-greeting",
      content:
        "Welcome to your rental manager! Let's get you familiar with your new command center.",
      placement: "bottom",
      title: "Welcome Screen",
      disableBeacon: true,
    },
    {
      target: ".stats-grid",
      content:
        "This grid calculates your active units, total tenants, and real-time occupancy percentages instantly.",
      placement: "bottom",
      title: "Portfolio Overview",
    },
    {
      target: ".rent-overview-card",
      content:
        "Track cash collection, outstanding rent balances, and partial invoices for this billing cycle right here.",
      placement: "top",
      title: "Revenue Metrics",
    },
    {
      target: ".tour-sidebar-tenants",
      content:
        "Let's check out where your lease allocations live. Moving to your Tenant Directory next...",
      placement: "right",
      title: "Navigating to Tenants",
    },
    {
      target: ".tour-tenant-view",
      content: "Here is your central directory for active occupancies.",
      placement: "bottom",
      title: "Tenant Profiles",
    },
    {
      target: ".tour-sidebar-properties",
      content:
        "Finally, let's see how you control your actual physical real estate assets. Moving to Properties...",
      placement: "right",
      title: "Navigating to Properties",
    },
    {
      target: ".add-property-btn",
      content:
        "You are ready to scale! Click this button to register a new property.",
      placement: "top",
      title: "Add Your First Property",
    },
  ];

  // Helper: poll until a DOM selector appears
  const waitForSelector = (selector, timeout = 1500, interval = 100) =>
    new Promise((resolve) => {
      const start = Date.now();
      const iv = setInterval(() => {
        if (document.querySelector(selector)) {
          clearInterval(iv);
          resolve(true);
        } else if (Date.now() - start > timeout) {
          clearInterval(iv);
          resolve(false);
        }
      }, interval);
    });

  useEffect(() => {
    if (!(user && user.needsTutorial)) return;
    if (tourStarted.current) return;
    tourStarted.current = true;

    async function startTour() {
      try {
        navigate("/");
      } catch (e) {}
      setStepIndex(0);
      const present = await waitForSelector(steps[0].target, 1600, 120);
      setRun(present);
      if (!present) setTimeout(() => setRun(true), 800);
    }

    startTour();
  }, [user]);

  const handleJoyrideCallback = async (data) => {
    const { action, status, type, step, index } = data;

    if (["finished", "skipped"].includes(status)) {
      setRun(false);
      if (onTourComplete) onTourComplete({ ...user, needsTutorial: false });
      fetch("http://localhost:3000/users/completeTutorial", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ needsTutorial: false }),
      }).catch(console.error);
      return;
    }

    if (type === "step:after" && action === "next") {
      const tgt = step?.target;
      const nextIndex = typeof index === "number" ? index + 1 : null;

      if (tgt === ".tour-sidebar-tenants" && nextIndex !== null) {
        setRun(false);
        setStepIndex(nextIndex);
        navigate("/tenants");
        const poll = setInterval(() => {
          if (document.querySelector(".tour-tenant-view")) {
            clearInterval(poll);
            setTimeout(() => setRun(true), 100);
          }
        }, 200);
        setTimeout(() => clearInterval(poll), 10000);
      } else if (tgt === ".tour-sidebar-properties" && nextIndex !== null) {
        setRun(false);
        setStepIndex(nextIndex);
        navigate("/properties");
        const poll = setInterval(() => {
          if (document.querySelector(".add-property-btn")) {
            clearInterval(poll);
            setTimeout(() => setRun(true), 100);
          }
        }, 200);
        setTimeout(() => clearInterval(poll), 10000);
      } else {
        setRun(false);
        setTimeout(() => {
          setStepIndex((i) => i + 1);
          setRun(true);
        }, 100);
      }
    }

    if (type === "step:after" && action === "prev") {
      setStepIndex((i) => i - 1);
    }
  };

  const JoyrideTarget = Joyride?.default || Joyride;

  return (
    <JoyrideTarget
      steps={steps}
      stepIndex={stepIndex}
      run={run}
      continuous={true}
      showSkipButton={true}
      disableOverlayClose={true}
      callback={handleJoyrideCallback}
      styles={{ options: { primaryColor: "#8b5cf6", zIndex: 10000 } }}
    />
  );
}
