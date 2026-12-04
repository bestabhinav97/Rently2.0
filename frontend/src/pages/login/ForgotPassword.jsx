import { useState } from "react";
import { NavLink } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";
import auth from "../../api/auth";
import AuthLayout from "../../components/auth/AuthLayout";
import AuthField from "../../components/auth/AuthField";
import AuthSubmit from "../../components/auth/AuthSubmit";
import { emailValid } from "../../components/auth/validation";
export default function ForgotPassword() {
  const [email, setEmail] = useState(""), [busy, setBusy] = useState(false);
  const [error, setError] = useState(""), [submitted, setSubmitted] = useState(false), [touched, setTouched] = useState(false);
  async function submit(event) {
    event.preventDefault(); if (busy) return;
    setTouched(true); if (!emailValid(email)) return;
    setBusy(true); setError("");
    const result = await auth.forgotPassword(email.trim());
    setBusy(false);
    if (result.success) setSubmitted(true); else setError(result.message);
  }
  return <AuthLayout>{submitted ? <>
    <div className="auth-result-icon"><Mail size={26} /></div>
    <div className="auth-form-header"><h1>Check your inbox</h1><p>If there’s a Rently account for <strong>{email.trim()}</strong>, you’ll receive a reset link shortly.</p></div>
    <p className="auth-result-copy" role="status">The link expires in 30 minutes. Check your spam folder too. If nothing arrives, check your email address or try again later.</p>
    <button className="auth-secondary" onClick={() => { setSubmitted(false); setTouched(false); }}>Try another email</button>
  </> : <>
    <div className="auth-result-icon"><Mail size={26} /></div>
    <div className="auth-form-header"><h1>Forgot your password?</h1><p>Enter your account email and we’ll send you a link to choose a new password.</p></div>
    <form className="auth-form" onSubmit={submit} noValidate aria-busy={busy}>
      {error && <p className="auth-notice" role="alert">{error}</p>}
      <AuthField id="recoveryEmail" label="Email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} disabled={busy}
        onChange={e => { setEmail(e.target.value); setError(""); }} onBlur={() => setTouched(true)} error={touched && !emailValid(email) && "Enter a valid email address"} />
      <AuthSubmit busy={busy} loadingText="Requesting link...">Send reset link</AuthSubmit>
    </form>
  </>}<NavLink className="auth-back" to="/login"><ArrowLeft size={15} />Back to login</NavLink></AuthLayout>;
}
