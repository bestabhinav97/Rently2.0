import Icon from "./Icon";
import { ICONS } from "./icons";

export default function SaveBar({
  visible,
  loading,
  onSave,
  onDiscard,
  error,
  success,
}) {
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
