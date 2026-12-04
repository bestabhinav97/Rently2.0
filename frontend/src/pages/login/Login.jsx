import { useContext } from "react";
import AuthLayout from "../../components/auth/AuthLayout";
import LoginForm from "../../components/login/LoginForm";
import AuthContext from "../../context/AuthContext/AuthContext";
export default function Login() {
  const { setUserData } = useContext(AuthContext);
  return <AuthLayout><LoginForm setUserData={setUserData} /></AuthLayout>;
}
