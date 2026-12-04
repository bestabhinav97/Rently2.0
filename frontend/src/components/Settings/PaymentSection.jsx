import { useState, useEffect, useContext } from "react";
import { useSearchParams } from "react-router-dom";
import userApi from "../../api/userApi";
import Icon from "./Icon";
import { ICONS } from "./icons";
import AuthContext from "../../context/AuthContext/AuthContext";

export default function PaymentSection() {
  const { userData, setUserData } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [searchParams] = useSearchParams();
  const status = searchParams.get("status");

  useEffect(() => {
    let active = true;
    userApi.getMe(status === "success" || status === "reconnected").then(data => {
      if (!active) return;
      if (data.success) setUserData(data.data);
      else setError(data.message);
    });
    return () => { active = false; };
  }, [status, setUserData]);
  async function fetchUser() {
    setRefreshing(true);
    const data = await userApi.getMe(true);
    if (data.success) setUserData(data.data);
    else setError(data.message);
    setRefreshing(false);
  }

  const isConnected = !!userData?.stripeAccountId && userData?.stripeOnboarded;

  // 🚀 Connect Stripe onboarding
  const handleConnectStripe = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await userApi.createStripeConnectLink(userData._id);

      if (res.success && res.url) {
        window.location.href = res.url;
      } else {
        setError(res.message || "Failed to initiate Stripe onboarding.");
      }
    } catch {
      setError("Network error. Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  // DISCONNECT STRIPE
  const handleDisconnectStripe = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await userApi.disconnectStripe();

      if (res.success) {
        // refresh user after disconnect
        await fetchUser();
      } else {
        setError(res.message || "Failed to disconnect Stripe.");
      }
    } catch {
      setError("Failed to disconnect Stripe.");
    } finally {
      setLoading(false);
    }
  };

  // 🚀 Open Stripe dashboard (login link)
  const handleStripeDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await userApi.getStripeLoginLink();

      if (res.success && res.url) {
        window.location.assign(res.url);
      } else {
        setError(res.message || "Failed to open Stripe dashboard.");
      }
    } catch {
      setError("Failed to connect to Stripe.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="s-section">
      <div className="s-section__head">
        <div>
          <h2 className="s-section__title">Payment Settings</h2>
          <p className="s-section__sub">
            Manage payouts and financial routing configurations
          </p>
        </div>

        {refreshing && <span className="s-spinner" />}
      </div>

      <div className="s-card s-stripe-card">
        <div className="s-stripe-card__header">
          <div className="s-stripe-card__title-group">
            <Icon d={ICONS.creditCard} size={22} />
            <h3>Stripe Connect</h3>
          </div>

          {isConnected ? (
            <span className="s-badge s-badge--success">
              <Icon d={ICONS.checkCircle} size={14} /> Connected
            </span>
          ) : (
            <span className="s-badge s-badge--neutral">{userData?.stripeAccountId ? "Setup incomplete" : "Not connected"}</span>
          )}
        </div>

        <p className="s-stripe-card__description">
          Receive direct rental transfers securely via Stripe Connect.
        </p>

        {error && (
          <div className="s-stripe-card__error">
            <Icon d={ICONS.alert} size={14} /> {error}
          </div>
        )}

        <button className="s-btn s-btn--secondary" disabled={refreshing || loading} onClick={fetchUser}>Refresh payment status</button>
        <div className="s-stripe-card__actions">
          {!isConnected ? (
            <button
              className="s-btn s-btn--primary"
              onClick={handleConnectStripe}
              disabled={loading}
            >
              {loading ? (
                <span className="s-spinner" />
              ) : (
                "Connect Stripe Account"
              )}
            </button>
          ) : (
            <div className="s-stripe-card__actions-group">
              <button
                className="s-btn s-btn--secondary"
                onClick={handleStripeDashboard}
                disabled={loading}
              >
                {loading ? (
                  <span className="s-spinner" />
                ) : (
                  <>
                    Manage Stripe Account{" "}
                    <Icon d={ICONS.externalLink} size={14} />
                  </>
                )}
              </button>

              <button
                className="s-btn s-btn--danger"
                onClick={handleDisconnectStripe}
                disabled={loading}
              >
                {loading ? <span className="s-spinner" /> : "Disconnect Stripe"}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
