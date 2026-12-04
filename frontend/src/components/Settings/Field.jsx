import { useId } from "react";

export default function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  icon,
  rightSlot,
}) {
  const id = useId();
  return (
    <div className="s-field">
      <label htmlFor={id} className="s-field__label">{label}</label>
      <div className="s-field__wrap">
        {icon && <span className="s-field__icon">{icon}</span>}
        <input id={id}
          className={`s-field__input${icon ? " s-field__input--icon" : ""}`}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
        />
        {rightSlot && <span className="s-field__right">{rightSlot}</span>}
      </div>
    </div>
  );
}
