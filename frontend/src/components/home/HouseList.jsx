import HouseCard from "./HouseCard";
import "./houseList.css";
export default function HouseList({ houses, deleteHouse, editHouseField }) {
  if (!houses.length) return null;
  return <section className="property-list" aria-label="Property portfolio">
    <div className="property-list-heading" aria-hidden="true"><span>Property</span><span>Type</span><span>Rooms</span><span>Occupancy</span><span className="property-heading-actions">Actions</span></div>
    {houses.map(house => <HouseCard key={house._id} houseDetails={house} houseId={house._id} deleteHouse={deleteHouse} editHouseField={editHouseField} />)}
  </section>;
}
