import { useState } from "react";
import userApi from "../../api/userApi";
import Field from "./Field";
import SaveBar from "./SaveBar";
import Icon from "./Icon";
import { ICONS } from "./icons";

export default function ProfileSection({ userData, setUserData }) {
  const safeUser = userData ?? {};

  const original = {
    firstName: safeUser.firstName ?? "",
    lastName: safeUser.lastName ?? "",
    email: safeUser.email ?? "",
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
    if (!safeUser._id) {
      setError("User profile is not available yet.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await userApi.editUser(safeUser._id, {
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
    } catch {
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
          label="Email address" type="email"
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
