import { CalendarDays } from "lucide-react";
import { PageHeader } from "../global/RentalUI";
import TopBar from "../global/TopBar";

export default function DashboardHeader({ user, now, overdue, error }) {
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const month = now.toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <>
      <TopBar title="Dashboard" user={user} overdue={overdue} error={error} />
      <PageHeader className="tour-greeting" title={user?.firstName ? greeting + ", " + user.firstName : greeting}>
        <span><CalendarDays size={18} />{month}</span>
      </PageHeader>
    </>
  );
}
