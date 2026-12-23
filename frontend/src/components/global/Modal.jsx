import { useEffect, useRef, useId } from "react";
import { createPortal } from "react-dom";
import "./Modal.css";
const dialogs = [];
export default function Modal({ isOpen, onClose, title, subtitle, className = "", children }) {
  const panel = useRef(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!isOpen) return;
    const element = panel.current, previous = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    dialogs.push(element);
    document.body.style.overflow = "hidden";
    element.focus();
    function keyboard(event) {
      if (dialogs.at(-1) !== element) return;
      if (event.key === "Escape") { event.preventDefault(); closeRef.current(); }
      if (event.key === "Tab") {
        const controls = [...element.querySelectorAll('button, input, select, textarea, a[href], [tabindex="0"]')].filter(el => !el.disabled && el.getClientRects().length);
        const first = controls[0], last = controls.at(-1);
        if (!first) { event.preventDefault(); element.focus(); }
        else if (event.shiftKey && (document.activeElement === first || document.activeElement === element)) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || document.activeElement === element)) { event.preventDefault(); first.focus(); }
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => {
      window.removeEventListener("keydown", keyboard);
      dialogs.splice(dialogs.indexOf(element), 1);
      if (!dialogs.length) document.body.style.overflow = oldOverflow;
      previous?.focus({ preventScroll: true });
    };
  }, [isOpen]);
  if (!isOpen) return null;
  return createPortal(<div className="modal-backdrop rental" onClick={onClose}>
    <div className={`modal-content ${className}`} ref={panel} role="dialog" aria-modal="true" aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : "Dialog"} tabIndex={-1} onClick={event => event.stopPropagation()}>
      <div className="modal-header"><div><h2 id={titleId} className="modal-title">{title}</h2>{subtitle && <p className="modal-subtitle">{subtitle}</p>}</div><button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">&times;</button></div>
      <div className="modal-body">{children}</div>
    </div>
  </div>, document.body);
}
