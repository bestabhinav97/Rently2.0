import { NavLink } from "react-router-dom";
import "./auth.css";
import Brand from "../global/Brand";
export default function AuthLayout({ children }) {
  return <main className="auth-page rental">
    <header className="auth-header">
      <Brand />
      <nav aria-label="Account navigation"><NavLink to="/login">Log in</NavLink><NavLink to="/register">Sign up</NavLink></nav>
    </header>
    <div className="auth-shell">
      <img className="auth-photo" src="/home-0.jpg" alt="" />
      <section className="auth-content">{children}</section>
    </div>
  </main>;
}
