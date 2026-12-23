import { PageHeader } from "../global/RentalUI";
import { getGreeting } from "../../utils/rentHelper";

export default function PortalHero({
  userData,
  house,
  API_BASE,
  imgError,
  onImgError,
}) {
  return (
    <PageHeader title={getGreeting() + ", " + userData.firstName + " " + userData.lastName}>
      {house?.images?.length > 0 && !imgError && (
        <img className="tp-hero-img" src={API_BASE + house.images[0]} alt={house.name} onError={onImgError} />
      )}
    </PageHeader>
  );
}
