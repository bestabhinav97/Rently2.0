
function DashboardHeader({ firstName }) {
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const currentMonth = new Date().toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="dashboard-header">
      <div>
        <h1 className="dashboard-greeting tour-greeting">
          {greeting()}
          {firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="dashboard-date">{currentMonth}</p>
      </div>
    </div>
  );
}

export default DashboardHeader;
