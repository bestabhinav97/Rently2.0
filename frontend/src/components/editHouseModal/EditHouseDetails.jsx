import { useState } from "react";
import "./EditHouseDetails.css";
import houseApi from "../../api/houseApi";

const FIELD_ICONS = {
  name: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  ),
  address: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  ),
  type: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
};

const PENCIL_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const TYPE_OPTIONS = [
  {
    value: "apartment",
    label: "Apartment",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
      </svg>
    ),
  },
  {
    value: "house",
    label: "House",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
        <path d="M9 21V12h6v9" />
      </svg>
    ),
  },
];

function EditHouseDetails({ houseDetails, editHouseField }) {
  const [editingField, setEditingField] = useState(null);
  const [values, setValues] = useState({
    name: houseDetails.name,
    address: houseDetails.address,
    type: houseDetails.type,
  });

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleTypeChange = async (type) => {
    handleChange("type", type);
    await handleSave("type", type);
  };

  const handleSave = async (field, value) => {
    try {
      const valueToSend = value ?? values[field];
      const res = await houseApi.updateHouse(houseDetails._id, {
        [field]: valueToSend,
      });
      if (res.success) {
        editHouseField(houseDetails._id, field, res.data[field]);
      }
      setEditingField(null);
    } catch (error) {
      console.error(error);
      setEditingField(null);
    }
  };

  const FIELD_LABELS = { name: "Property name", address: "Address", type: "Property type" };

  const renderField = (field) => {
    const isEditing = editingField === field;

    if (field === "type") {
      return (
        <div key={field} className="type-selector">
          <div className="type-selector__label-row">
            <div className="field-row__icon">{FIELD_ICONS[field]}</div>
            <span className="type-selector__hint">{FIELD_LABELS[field]}</span>
          </div>
          <div className="optionButtons">
            {TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                className={values.type === opt.value ? "active" : ""}
                onClick={() => handleTypeChange(opt.value)}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div key={field}>
        <div className="field-row">
          <div className="field-row__icon">{FIELD_ICONS[field]}</div>
          <div className="field-row__body">
            <div className="field-row__label">{FIELD_LABELS[field]}</div>
            <div className="field-row__value">{values[field] || "—"}</div>
          </div>
          <button
            className="field-row__edit-btn"
            onClick={() => setEditingField(isEditing ? null : field)}
            aria-label={`Edit ${FIELD_LABELS[field]}`}
          >
            {PENCIL_ICON}
          </button>
        </div>
        {isEditing && (
          <div className="field-row__expand">
            <input
              className="inlineInput"
              value={values[field]}
              autoFocus
              onChange={(e) => handleChange(field, e.target.value)}
              onBlur={() => handleSave(field)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave(field);
                if (e.key === "Escape") setEditingField(null);
              }}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="edit-house-details">
      <p className="edit-house-details__label">Property details</p>
      {["name", "address", "type"].map(renderField)}
    </div>
  );
}

export default EditHouseDetails;
