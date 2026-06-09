import HouseCard from "./HouseCard";
import "./houseList.css";

function HouseList(props) {
  const { houses, deleteHouse, editHouseField } = props;
  return (
    <div className="house-container">
      {houses.map((house) => {
        return (
          <HouseCard
            houseDetails={house}
            houseId={house._id}
            key={house._id}
            deleteHouse={deleteHouse}
            editHouseField={editHouseField}
          />
        );
      })}
    </div>
  );
}
export default HouseList;
