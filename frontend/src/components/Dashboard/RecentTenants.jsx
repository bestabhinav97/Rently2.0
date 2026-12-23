import { ListRow } from "../global/RentalUI";
export default function RecentTenants({ tenants }) {
  const recent = [...tenants]
    .sort((a, b) => new Date(b.moveInDate) - new Date(a.moveInDate))
    .slice(0, 5);

  return (
    <section className="rent-recent">
      <h2>Recent tenants</h2>
      {!recent.length ? <p>No tenants yet</p> : (
        <ul>
          {recent.map(tenant => (
            <ListRow key={tenant._id}>
              <span className="initials" aria-hidden="true">{tenant.firstName?.[0]}{tenant.lastName?.[0]}</span>
              <strong>{tenant.firstName} {tenant.lastName}</strong>
              <span>{tenant.houseId?.name} · Room {tenant.roomId?.roomNumber}</span>
              <time dateTime={tenant.moveInDate}>
                Moved in {new Date(tenant.moveInDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
              </time>
            </ListRow>
          ))}
        </ul>
      )}
    </section>
  );
}
