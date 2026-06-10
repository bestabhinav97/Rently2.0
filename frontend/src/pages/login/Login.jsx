import LoginAd from "../../components/login/LoginAd";
import LoginForm from "../../components/login/LoginForm";
import AuthContext from "../../context/AuthContext/AuthContext";
import { useContext } from "react";
import "./login.css";
function Login(props) {
  const { setUserData } = useContext(AuthContext);
  return (
    <div className="login-div">
      <LoginAd />
      <LoginForm setUserData={setUserData} />
    </div>
  );
}
export default Login;
