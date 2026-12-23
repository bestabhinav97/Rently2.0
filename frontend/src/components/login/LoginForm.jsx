import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import auth from "../../api/auth";
import AuthField from "../auth/AuthField";
import AuthSubmit from "../auth/AuthSubmit";
import { emailValid } from "../auth/validation";
export default function LoginForm({ setUserData }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(""), [error, setError] = useState("");
  const [touched, setTouched] = useState({});
  const [demoEnabled, setDemoEnabled] = useState(false);
  const navigate = useNavigate(), location = useLocation();
  const errors = { email: !emailValid(email) ? "Enter a valid email address" : "", password: !password ? "Enter your password" : "" };

  useEffect(() => {
    let active = true;
    auth.demoAvailability().then(result => {
      if (active) setDemoEnabled(result.success && result.enabled);
    });
    return () => { active = false; };
  }, []);

  async function signIn(mode, login) {
    if (busy) return;
    setBusy(mode);
    setError("");
    const result = await login();
    if (result.success) {
      setUserData(result.data);
      navigate(result.data.role === "tenant" ? "/tenantPortal/tenant-dashboard" : "/", { replace: true });
    } else { setError(result.message); setBusy(""); }
  }

  function submit(event) {
    event.preventDefault();
    setTouched({ email: true, password: true });
    if (Object.values(errors).some(Boolean)) return;
    signIn("account", () => auth.login({ email: email.trim(), password }));
  }
  return <>
    <div className="auth-form-header"><h1>Welcome back</h1><p>Log in to Rently.</p></div>
    {location.state?.message && !error && <p className="auth-notice auth-login-notice auth-notice--success" role="status">{location.state.message}</p>}
    {error && <p className="auth-notice auth-login-notice" role="alert">{error}</p>}
    {demoEnabled && <section className="auth-demo" aria-labelledby="demo-heading">
      <h2 id="demo-heading">Recruiter demo</h2>
      <p>Explore with read-only sample data.</p>
      <div className="auth-demo-actions">
        <button type="button" className="auth-secondary" disabled={Boolean(busy)} onClick={() => signIn("landlord", () => auth.demoLogin("landlord"))}>
          {busy === "landlord" ? "Opening demo…" : "Try as landlord"}
        </button>
        <button type="button" className="auth-secondary" disabled={Boolean(busy)} onClick={() => signIn("tenant", () => auth.demoLogin("tenant"))}>
          {busy === "tenant" ? "Opening demo…" : "Try as tenant"}
        </button>
      </div>
    </section>}
    <form className="auth-form" onSubmit={submit} noValidate aria-busy={busy === "account"}>
      <fieldset disabled={Boolean(busy)}>
        <AuthField id="loginEmail" label="Email" type="email" value={email} autoComplete="email" required placeholder="you@example.com"
          onChange={e => { setEmail(e.target.value); setError(""); }} onBlur={() => setTouched(v => ({ ...v, email: true }))} error={touched.email && errors.email} />
        <AuthField id="loginPassword" label="Password" type="password" value={password} autoComplete="current-password" required placeholder="Enter your password"
          onChange={e => { setPassword(e.target.value); setError(""); }} onBlur={() => setTouched(v => ({ ...v, password: true }))} error={touched.password && errors.password} />
      </fieldset>
      <NavLink className="auth-forgot" to="/forgot-password">Forgot password?</NavLink>
      <AuthSubmit busy={busy === "account"} disabled={Boolean(busy)} loadingText="Logging in...">Login</AuthSubmit>
    </form>
    <p className="auth-footer-link">New to Rently? <NavLink to="/register">Create an account</NavLink></p>
  </>;
}
