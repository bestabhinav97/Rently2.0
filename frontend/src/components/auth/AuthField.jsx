import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
export default function AuthField({ id, label, type = "text", hint, error, ...props }) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const descriptions = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return <div className="auth-field"><label htmlFor={id}>{label}</label>
    <div className={password ? "auth-password" : undefined}>
      <input {...props} id={id} type={password && visible ? "text" : type} aria-invalid={error ? true : undefined} aria-describedby={descriptions || undefined} />
      {password && <button className="auth-password-toggle" type="button" disabled={props.disabled} onClick={() => setVisible(v => !v)} aria-label={`${visible ? "Hide" : "Show"} ${label}`} aria-pressed={visible}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
    </div>
    {hint && <p className="auth-hint" id={`${id}-hint`}>{hint}</p>}
    {error && <p className="auth-field-error" id={`${id}-error`}>{error}</p>}
  </div>;
}
