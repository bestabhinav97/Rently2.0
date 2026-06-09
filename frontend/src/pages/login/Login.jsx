import LoginAd from "../../components/login/LoginAd";
import LoginForm from "../../components/login/LoginForm";
import "./login.css";
function Login(props) {
  const { setUserData } = props;
  return (
    <div className="login-div">
      <LoginAd />
      <LoginForm setUserData={setUserData} />
    </div>
  );
}
export default Login;
