import React, { useEffect } from "react";
import "./Modal.css";

const Modal = ({ isOpen, onClose, title, children }) => {
  // Guard clause: If the modal isn't open, render nothing
  if (!isOpen) return null;

  // Accessibility: Close modal when user presses the Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);
    // Cleanup event listener when modal unmounts
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      {/* onClick={e => e.stopPropagation()} prevents the modal from closing when clicking inside the content box */}
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          {title && <h2 className="modal-title">{title}</h2>}
          <button
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <div className="modal-body">
          {children}{" "}
          {/* This is where your HouseForm or any other component will render */}
        </div>
      </div>
    </div>
  );
};

export default Modal;
