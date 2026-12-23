import { API_BASE } from "../../api/client";
const steps = [
    {
      target: ".tour-greeting",
      content:
        "Here you can review rent and occupancy.",
      placement: "bottom",
      title: "Welcome",
      disableBeacon: true,
    },
    {
      target: ".stats-grid",
      content:
        "Check how many rooms are occupied and how much rent they bring in.",
      placement: "bottom",
      title: "Portfolio overview",
    },
    {
      target: ".rent-overview-card",
      content:
        "Compare this month’s payments with outstanding balances.",
      placement: "top",
      title: "Rent collection",
    },
    {
      target: ".tour-sidebar-tenants",
      content:
        "Open Tenants to find a resident or track their rent.",
      placement: "right",
      title: "Tenants",
    },
    {
      target: ".tour-tenant-view",
      content: "Filter by property to see who lives in each room.",
      placement: "bottom",
      title: "Tenant profiles",
    },
    {
      target: ".tour-sidebar-properties",
      content:
        "Manage rooms and photos from Properties.",
      placement: "right",
      title: "Properties",
    },
    {
      target: ".add-property-btn",
      content:
        "Choose Add property to register a home.",
      placement: "top",
      title: "Add your first property",
    },
  ];


import { useEffect, useRef } from "react";
import Joyride from "react-joyride";
import { useNavigate, useLocation } from "react-router-dom";

export default function AppTour({
  user,
  onTourComplete,
  run,
  setRun,
  stepIndex,
  setStepIndex,
  tourStartedRef,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const timersRef = useRef([]);
  const later = (fn, delay) => { const timer = setTimeout(fn, delay); timersRef.current.push(timer); return timer; };
  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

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
    if (!(user && user.needsTutorial) || location.pathname !== "/") return;
    if (tourStartedRef.current) return;
    tourStartedRef.current = true;

    async function startTour() {
      setStepIndex(0);
      const present = await waitForSelector(steps[0].target, 1600, 120);
      setRun(present);
      if (!present) later(() => setRun(true), 800);
    }

    startTour();
  }, [user, location.pathname, setRun, setStepIndex, tourStartedRef]);

  const handleJoyrideCallback = async (data) => {
    const { action, status, type, step, index } = data;

    if (["finished", "skipped"].includes(status)) {
      setRun(false);
      if (onTourComplete) onTourComplete({ ...user, needsTutorial: false });
      fetch(`${API_BASE}/users/completeTutorial`, {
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
        if (await waitForSelector(steps[nextIndex].target, 10000)) setRun(true);
      } else if (tgt === ".tour-sidebar-properties" && nextIndex !== null) {
        setRun(false);
        setStepIndex(nextIndex);
        navigate("/properties");
        if (await waitForSelector(steps[nextIndex].target, 10000)) setRun(true);
      } else {
        setRun(false);
        later(() => {
          setStepIndex((i) => i + 1);
          setRun(true);
        }, 100);
      }
    }

    if ((type === "step:after" && action === "prev") || type === "error:target_not_found") {
      const next = action === "prev" ? Math.max(0, index - 1) : index + 1;
      if (next >= steps.length) { setRun(false); return; }
      setRun(false); setStepIndex(next);
      navigate(next < 4 ? "/" : next < 6 ? "/tenants" : "/properties");
      if (await waitForSelector(steps[next].target, 5000)) setRun(true);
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
      styles={{ options: { primaryColor: "#1E5B45", zIndex: 10000 } }}
    />
  );
}
