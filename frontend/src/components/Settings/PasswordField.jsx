import { useId, useState } from "react";
import Icon from "./Icon";
import { ICONS } from "./icons";

export default function PasswordField({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);

  const id = useId();
  return (
    <div className="s-field">
      <label htmlFor={id} className="s-field__label">{label}</label>
      <div className="s-field__wrap">
        <span className="s-field__icon">
          <Icon d={ICONS.lock} size={16} />
        </span>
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
          <Icon d={show ? ICONS.eyeOff : ICONS.eye} size={15} />
        </button>
      </div>
    </div>
  );
}
