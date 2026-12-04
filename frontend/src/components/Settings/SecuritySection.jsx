import { useState } from "react";
import userApi from "../../api/userApi";
import PasswordField from "./PasswordField";
import SaveBar from "./SaveBar";
import Icon from "./Icon";
import { ICONS } from "./icons";

export default function SecuritySection({ userData }) {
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
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/.test(pw.next)) {
      setError("Password needs 8-72 characters, uppercase, lowercase, a number and a symbol");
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
    } catch {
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
            placeholder="8-72 characters, uppercase, lowercase, number, symbol"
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
