import logo from "../../assets/logo.png";
import "./logout.css";
import { useNavigate } from "react-router-dom";

function Logout() {
  const navigate = useNavigate();
  function handleLogBackInBtn() {
    navigate("/login");
  }
  return (
    <div id="logoutDiv">
      <img src={logo} alt="" />
      <p>You have been logged out.</p>
      <h3>WE WILL MISS YOU</h3>
      <button id="logBackInBtn" onClick={handleLogBackInBtn}>
        LOG BACK IN
      </button>
    </div>
  );
}
export default Logout;
