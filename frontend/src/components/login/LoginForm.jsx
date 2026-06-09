import { NavLink, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { toast } from "react-toastify";
import "./LoginForm.css";
import Button from "../global/Button.jsx";
import auth from "../../api/auth.js";
import AuthContext from "../../context/AuthContext/AuthContext.jsx";

function LoginForm(props) {
  const { message, setUserData } = props;

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const { setUser } = useContext(AuthContext);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccessMessage("");
    let loginDetailes = {
      email: username,
      password: password,
    };
    try {
      const res = await auth.login(loginDetailes);
      if (res.success) {
        toast.success("LOGGED IN SUCCESSFULLY");
        console.log(res.data);
        setUserData(res.data);
        setUser(res.data);
        navigate("/");
      } else {
        console.log("Form Error:", res.message);
        setError(res.message);

        toast.error(res.message);
      }
    } catch (error) {
      console.log("caught error:", error);
      setError(res.data);
    }
  }

  return (
    <div id="loginFormDiv">
      <h2>LOGIN</h2>
      <form id="loginForm" action="" onSubmit={handleSubmit}>
        <label htmlFor="loginUsername">Username</label>
        <input
          type="text"
          id="loginUsername"
          onChange={(e) => {
            let value = e.target.value;
            setUsername(value);
          }}
        />
        <p id="loginUsernameError"></p>

        <label htmlFor="loginPassword">Password</label>
        <input
          type="password"
          id="loginPassword"
          onChange={(e) => {
            let value = e.target.value;
            setPassword(value);
          }}
        />
        <p id="passwordLoginError"></p>

        <Button type="submit" variant="primary" onClick={handleSubmit}>
          Login
        </Button>
        <NavLink to="/register" style={{ textDecoration: "none" }}>
          <p style={{ color: "#666", marginTop: "20px" }}>
            Don't have an account? Register
          </p>
        </NavLink>
      </form>
      {message && <h3 id="authError">{message}</h3>}
    </div>
  );
}

export default LoginForm;
