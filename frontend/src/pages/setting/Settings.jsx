import { useState, useEffect } from "react";
import userApi from "../../api/userApi";
import "./Settings.css";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import AuthContext from "../../context/AuthContext/AuthContext";
/* ── Icons ── */
const Icon = ({ d, size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

const ICONS = {
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  mail: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6",
  lock: "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  eyeOff:
    "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22",
  check: "M20 6L9 17l-5-5",
  save: "M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  alert:
    "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
};

/* ── Nav items ── */
const NAV = [
  { id: "profile", label: "Profile", iconD: ICONS.user },
  { id: "security", label: "Security", iconD: ICONS.shield },
];

/* ── Reusable field ── */
function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  icon,
  rightSlot,
}) {
  return (
    <div className="s-field">
      <label className="s-field__label">{label}</label>
      <div className="s-field__wrap">
        {icon && <span className="s-field__icon">{icon}</span>}
        <input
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

/* ── Password field with toggle ── */
function PasswordField({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="s-field">
      <label className="s-field__label">{label}</label>
      <div className="s-field__wrap">
        <span className="s-field__icon">
          <Icon d={ICONS.lock} size={16} />
        </span>
        <input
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

/* ── Save bar ── */
function SaveBar({ visible, loading, onSave, onDiscard, error, success }) {
  return (
    <div className={`s-savebar${visible ? " s-savebar--visible" : ""}`}>
      <div className="s-savebar__inner">
        {error && (
          <span className="s-savebar__msg s-savebar__msg--error">
            <Icon d={ICONS.alert} size={14} /> {error}
          </span>
        )}
        {success && (
          <span className="s-savebar__msg s-savebar__msg--success">
            <Icon d={ICONS.check} size={14} /> {success}
          </span>
        )}
        <div className="s-savebar__actions">
          <button
            className="s-btn s-btn--ghost"
            onClick={onDiscard}
            disabled={loading}
          >
            Discard
          </button>
          <button
            className="s-btn s-btn--primary"
            onClick={onSave}
            disabled={loading}
          >
            {loading ? (
              <span className="s-spinner" />
            ) : (
              <>
                <Icon d={ICONS.save} size={14} /> Save changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════
   PROFILE SECTION
══════════════════════════════ */
function ProfileSection({ userData, setUserData }) {
  const original = {
    firstName: userData.firstName ?? "",
    lastName: userData.lastName ?? "",
    email: userData.email ?? "",
  };

  const [form, setForm] = useState({ ...original });
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (field) => (val) => {
    setForm((p) => ({ ...p, [field]: val }));
    setDirty(true);
    setError("");
    setSuccess("");
  };

  const discard = () => {
    setForm({ ...original });
    setDirty(false);
    setError("");
    setSuccess("");
  };

  const save = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await userApi.editUser(userData._id, {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
      });
      if (res.success) {
        setUserData((prev) => ({
          ...prev,
          ...res.data,
        }));

        setSuccess("Profile updated");
        setDirty(false);
      } else {
        setError(res.message || "Something went wrong");
      }
    } catch (e) {
      setError("Could not connect to server");
    } finally {
      setLoading(false);
    }
  };

  const initials = (form.firstName?.[0] ?? "") + (form.lastName?.[0] ?? "");

  return (
    <section className="s-section">
      <div className="s-section__head">
        <div>
          <h2 className="s-section__title">Profile</h2>
          <p className="s-section__sub">Update your personal information</p>
        </div>
      </div>

      <div className="s-avatar-row">
        <div className="s-avatar">{initials.toUpperCase() || "?"}</div>
        <div>
          <p className="s-avatar__name">
            {form.firstName} {form.lastName}
          </p>
          <p className="s-avatar__email">{form.email}</p>
        </div>
      </div>

      <div className="s-card">
        <div className="s-grid-2">
          <Field
            label="First name"
            value={form.firstName}
            onChange={update("firstName")}
            placeholder="First name"
            icon={<Icon d={ICONS.user} size={16} />}
          />
          <Field
            label="Last name"
            value={form.lastName}
            onChange={update("lastName")}
            placeholder="Last name"
            icon={<Icon d={ICONS.user} size={16} />}
          />
        </div>
        <Field
          label="Email address"
          value={form.email}
          onChange={update("email")}
          placeholder="you@example.com"
          icon={<Icon d={ICONS.mail} size={16} />}
        />
      </div>

      <SaveBar
        visible={dirty || !!success || !!error}
        loading={loading}
        onSave={save}
        onDiscard={discard}
        error={error}
        success={success}
      />
    </section>
  );
}

/* ══════════════════════════════
   SECURITY SECTION
══════════════════════════════ */
function SecuritySection({ userData }) {
  const empty = { current: "", next: "", confirm: "" };
  const [pw, setPw] = useState({ ...empty });
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (field) => (val) => {
    setPw((p) => ({ ...p, [field]: val }));
    setDirty(true);
    setError("");
    setSuccess("");
  };

  const discard = () => {
    setPw({ ...empty });
    setDirty(false);
    setError("");
    setSuccess("");
  };

  const save = async () => {
    if (!pw.current) {
      setError("Enter your current password");
      return;
    }
    if (pw.next.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }
    if (pw.next !== pw.confirm) {
      setError("Passwords don't match");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await userApi.editUser(userData._id, {
        currentPassword: pw.current,
        password: pw.next,
      });
      if (res.success) {
        setSuccess("Password updated");
        setPw({ ...empty });
        setDirty(false);
      } else {
        setError(res.message || "Current password incorrect");
      }
    } catch (e) {
      setError("Could not connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="s-section">
      <div className="s-section__head">
        <div>
          <h2 className="s-section__title">Security</h2>
          <p className="s-section__sub">Change your password</p>
        </div>
      </div>

      <div className="s-card">
        <PasswordField
          label="Current password"
          value={pw.current}
          onChange={update("current")}
          placeholder="Enter current password"
        />
        <div className="s-divider" />
        <div className="s-grid-2">
          <PasswordField
            label="New password"
            value={pw.next}
            onChange={update("next")}
            placeholder="Min. 6 characters"
          />
          <PasswordField
            label="Confirm new password"
            value={pw.confirm}
            onChange={update("confirm")}
            placeholder="Repeat new password"
          />
        </div>

        {pw.next && pw.confirm && (
          <div
            className={`s-pw-match ${pw.next === pw.confirm ? "s-pw-match--ok" : "s-pw-match--bad"}`}
          >
            <Icon
              d={pw.next === pw.confirm ? ICONS.check : ICONS.alert}
              size={13}
            />
            {pw.next === pw.confirm
              ? "Passwords match"
              : "Passwords don't match"}
          </div>
        )}
      </div>

      <SaveBar
        visible={dirty || !!success || !!error}
        loading={loading}
        onSave={save}
        onDiscard={discard}
        error={error}
        success={success}
      />
    </section>
  );
}

/* ══════════════════════════════
   MAIN SETTINGS PAGE
══════════════════════════════ */
function Settings() {
  const { userData, setUserData } = useContext(AuthContext);
  const [active, setActive] = useState("profile");
  const navigate = useNavigate();

  return (
    <div className="settings">
      {/* Sidebar */}
      <aside className="sidebar">
        <button className="back-btn" onClick={() => navigate("/")}>
          back
        </button>
        <p className="s-sidebar__heading">Settings</p>
        <nav className="s-nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              className={`s-nav__item${active === item.id ? " s-nav__item--active" : ""}`}
              onClick={() => setActive(item.id)}
            >
              <Icon d={item.iconD} size={16} />
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Content */}
      <main className="mainContent">
        {active === "profile" && (
          <ProfileSection userData={userData} setUserData={setUserData} />
        )}
        {active === "security" && <SecuritySection userData={userData} />}
      </main>
    </div>
  );
}

export default Settings;
