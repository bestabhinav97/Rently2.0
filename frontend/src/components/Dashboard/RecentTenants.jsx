
function RecentTenants({ tenants }) {
  const recentTenants = [...tenants]
    .sort((a, b) => new Date(b.moveInDate) - new Date(a.moveInDate))
    .slice(0, 5);

  return (
    <div className="dashboard-card">
      <h2 className="section-title">Recent Tenants</h2>
      {recentTenants.length === 0 ? (
        <p className="empty-state-text">No tenants yet</p>
      ) : (
        <div className="recent-tenants-list">
          {recentTenants.map((tenant) => (
            <div key={tenant._id} className="recent-tenant-row">
              <div className="tenant-avatar">
                {tenant.firstName?.[0]}
                {tenant.lastName?.[0]}
              </div>
              <div className="tenant-info">
                <div className="tenant-full-name">
                  {tenant.firstName} {tenant.lastName}
                </div>
                <div className="tenant-meta">
                  {tenant.houseId?.name} · Room {tenant.roomId?.roomNumber}
                </div>
              </div>
              <div className="tenant-move-in-date">
                {new Date(tenant.moveInDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RecentTenants;
