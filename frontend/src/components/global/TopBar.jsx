import { useEffect, useRef } from "react";
import { Bell } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";

export default function TopBar({ user, overdue = [], error, title }) {
  const alerts = useRef(null);
  useEffect(() => toast.onChange(event => {
    if (event.status === "added" && alerts.current) alerts.current.open = true;
  }), []);

  return (
      <div className="rent-tools">
        <span>{title}</span>
        {user?.isDemo && <small>Recruiter demo · Read-only</small>}
        <details className="rent-alerts" ref={alerts}>
          <summary aria-label="Notifications">
            <Bell size={21} />
            <i hidden={!overdue.length && !error} />
          </summary>
          <div className="rent-messages">
            <ToastContainer autoClose={3000} icon={false} hideProgressBar />
            <span className="rent-alert-copy">{error || (overdue.length ? (
              <a className="text-link" href="#overdue">
                {overdue.length} overdue {overdue.length === 1 ? "bill" : "bills"}
              </a>
            ) : "No new notifications")}</span>
          </div>
        </details>
      </div>
  );
}
