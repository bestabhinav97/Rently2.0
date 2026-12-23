import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordField({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);

  const id = useId();
  return (
    <div className="s-field">
      <label htmlFor={id} className="s-field__label">{label}</label>
      <div className="s-field__wrap">

        <input id={id}
          className="s-field__input s-field__input--icon s-field__input--pr"
          type={show ? "text" : "password"}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="new-password"
        />
        <button
          type="button"
          className="s-field__eye"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide" : "Show"}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}
