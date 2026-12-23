import { formatCurrency } from "../../utils/currency";

export default function StatsGrid({ housesCount, rooms, tenantsCount }) {
  const occupied = rooms.filter(room => room.roomStatus === "occupied");
  const vacant = rooms.filter(room => room.roomStatus === "vacant").length;
  const occupancy = rooms.length ? Math.round(occupied.length / rooms.length * 100) : 0;
  const rent = list => formatCurrency(list.reduce((sum, room) => sum + (room.roomRent || 0), 0));

  return (
    <dl className="stats-grid rent-portfolio">
      <div><dt>Properties</dt><dd>{housesCount}</dd></div>
      <div><dt>Rooms</dt><dd>{rooms.length} <small>{vacant} vacant</small></dd></div>
      <div><dt>Tenants</dt><dd>{tenantsCount}</dd></div>
      <div><dt>Occupancy</dt><dd>{occupancy}% <small>{occupied.length} of {rooms.length} rooms</small></dd></div>
      <div><dt>Monthly rent</dt><dd>{rent(occupied)} <small>{rent(rooms)} potential</small></dd></div>
    </dl>
  );
}
