import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import auth from "../../api/auth";
import AuthField from "../auth/AuthField";
import AuthSubmit from "../auth/AuthSubmit";
import { emailValid, passwordValid, passwordHint } from "../auth/validation";
export default function RegisterForm() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "", inviteCode: "" });
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const navigate = useNavigate();
  const nameValid = value => value.trim() && /^[\p{L}\p{M} '-]+$/u.test(value);
  const errors = { firstName: !nameValid(form.firstName) ? "Enter a first name using letters" : "",
    lastName: !nameValid(form.lastName) ? "Enter a last name using letters" : "",
    email: !emailValid(form.email) ? "Enter a valid email address" : "",
    password: !passwordValid(form.password) ? "Use 8-72 characters, uppercase, lowercase, a number and a symbol (maximum 72 UTF-8 bytes)." : "",
    confirmPassword: !form.confirmPassword || form.password !== form.confirmPassword ? "Passwords must match" : "" };
  const field = id => ({ value: form[id], onChange: e => {
    setForm(v => ({ ...v, [id]: id === "inviteCode" ? e.target.value.toUpperCase() : e.target.value })); setError("");
  }, onBlur: () => setTouched(v => ({ ...v, [id]: true })), error: touched[id] && errors[id] });
  async function submit(event) {
    event.preventDefault(); if (busy) return;
    setTouched(Object.fromEntries(Object.keys(errors).map(key => [key, true])));
    if (Object.values(errors).some(Boolean)) return;
    setBusy(true); setError("");
    const result = await auth.registerNew({ firstName: form.firstName.trim(), lastName: form.lastName.trim(),
      email: form.email.trim(), password: form.password, inviteCode: form.inviteCode.trim() || null });
    if (result.success) navigate("/login", { replace: true, state: { message: "Account created. Log in to get started." } });
    else { setError(result.message); setBusy(false); }
  }
  return <>
    <div className="auth-form-header"><h1>Create your account</h1><p>A little less paperwork. A little more clarity.</p></div>
    <form className="auth-form" onSubmit={submit} noValidate aria-busy={busy}>
      {error && <p className="auth-notice" role="alert">{error}</p>}
      <fieldset disabled={busy}>
        <div className="auth-name-row">
          <AuthField id="firstName" label="First Name" autoComplete="given-name" placeholder="First name" required {...field("firstName")} />
          <AuthField id="lastName" label="Last Name" autoComplete="family-name" placeholder="Last name" required {...field("lastName")} />
        </div>
        <AuthField id="email" label="Email" type="email" autoComplete="email" placeholder="you@example.com" required {...field("email")} />
        <AuthField id="password" label="Password" type="password" autoComplete="new-password" placeholder="Create a password" hint={passwordHint} required {...field("password")} />
        <AuthField id="confirmPassword" label="Confirm Password" type="password" autoComplete="new-password" placeholder="Repeat your password" required {...field("confirmPassword")} />
        <div className="auth-divider">INVITED AS A TENANT?</div>
        <div className="auth-invite"><AuthField id="inviteCode" label="Invite Code (optional)" autoComplete="off" placeholder="Enter your invitation code"
          hint="Use the code and email your landlord shared. Leave blank to create a landlord account." {...field("inviteCode")} /></div>
      </fieldset>
      <AuthSubmit busy={busy} loadingText="Creating account...">Create account</AuthSubmit>
    </form>
    <p className="auth-footer-link">Already have an account? <NavLink to="/login">Log in</NavLink></p>
  </>;
}
