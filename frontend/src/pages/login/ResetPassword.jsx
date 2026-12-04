import { useContext, useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { CircleCheck, KeyRound, LoaderCircle } from "lucide-react";
import auth from "../../api/auth";
import AuthContext from "../../context/AuthContext/AuthContext";
import AuthLayout from "../../components/auth/AuthLayout";
import AuthField from "../../components/auth/AuthField";
import AuthSubmit from "../../components/auth/AuthSubmit";
import { passwordValid, passwordHint } from "../../components/auth/validation";
export default function ResetPassword() {
  const location = useLocation();
  const token = new URLSearchParams(location.hash.slice(1)).get("token") || "";
  const [validation, setValidation] = useState({ token: null, success: false });
  const [password, setPassword] = useState(""), [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [touched, setTouched] = useState({});
  const [completedToken, setCompletedToken] = useState(null);
  const { setUserData } = useContext(AuthContext);
  useEffect(() => {
    let active = true;
    auth.validateReset(token).then(result => { if (active) setValidation({ token, ...result }); });
    return () => { active = false; };
  }, [token]);
  const errors = { password: !passwordValid(password) ? "Use 8–72 characters, uppercase, lowercase, a number and a symbol (maximum 72 UTF-8 bytes)." : "",
    confirm: !confirm || password !== confirm ? "Passwords must match" : "" };
  async function submit(event) {
    event.preventDefault(); if (busy) return;
    setTouched({ password: true, confirm: true }); if (Object.values(errors).some(Boolean)) return;
    setBusy(true); setError("");
    const result = await auth.resetPassword(token, password);
    setBusy(false);
    if (result.success) {
      setUserData(null); setCompletedToken(token); setPassword(""); setConfirm("");
      window.history.replaceState(window.history.state, "", location.pathname);
    } else setError(result.message);
  }
  const completed = completedToken !== null && (completedToken === token || !token);
  return <AuthLayout>{completed ? <>
    <div className="auth-result-icon"><CircleCheck size={28} /></div>
    <div className="auth-form-header"><h1>Password updated</h1><p>You’re ready to get back to Rently.</p></div>
    <p className="auth-result-copy" role="status">Log in with your new password. For your security, previous sessions have been signed out.</p>
    <NavLink className="auth-submit auth-link-button" to="/login">Back to login</NavLink>
  </> : validation.token !== token ? <div className="auth-checking" role="status"><LoaderCircle className="auth-spinner" size={20} />Checking your reset link...</div> : !validation.success ? <>
    <div className="auth-result-icon"><KeyRound size={26} /></div>
    <div className="auth-form-header"><h1>Let’s get you a new link</h1><p>{validation.message}</p></div>
    <NavLink className="auth-submit auth-link-button" to="/forgot-password">Request a new reset link</NavLink>
    <NavLink className="auth-back" to="/login">Back to login</NavLink>
  </> : <>
    <div className="auth-result-icon"><KeyRound size={26} /></div>
    <div className="auth-form-header"><h1>Choose a new password</h1><p>Make it strong and unique to your Rently account.</p></div>
    <form className="auth-form" onSubmit={submit} noValidate aria-busy={busy}>
      {error && <p className="auth-notice" role="alert">{error} <NavLink to="/forgot-password">Request a new link</NavLink></p>}
      <fieldset disabled={busy}>
        <AuthField id="newPassword" label="New password" type="password" autoComplete="new-password" required value={password} hint={passwordHint} placeholder="Create a password"
          onChange={e => { setPassword(e.target.value); setError(""); }} onBlur={() => setTouched(v => ({ ...v, password: true }))} error={touched.password && errors.password} />
        <AuthField id="confirmNewPassword" label="Confirm new password" type="password" autoComplete="new-password" required value={confirm} placeholder="Repeat your password"
          onChange={e => { setConfirm(e.target.value); setError(""); }} onBlur={() => setTouched(v => ({ ...v, confirm: true }))} error={touched.confirm && errors.confirm} />
      </fieldset>
      <AuthSubmit busy={busy} loadingText="Updating password...">Reset password</AuthSubmit>
    </form><NavLink className="auth-back" to="/login">Back to login</NavLink>
  </>}</AuthLayout>;
}
