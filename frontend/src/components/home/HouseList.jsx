import HouseCard from "./HouseCard";
import "./houseList.css";
export default function HouseList({ houses, deleteHouse, editHouseField }) {
  if (!houses.length) return null;
  return <section className="property-list" aria-label="Property portfolio">
    {houses.map(house => <HouseCard key={house._id} houseDetails={house} houseId={house._id} deleteHouse={deleteHouse} editHouseField={editHouseField} />)}
  </section>;
}
