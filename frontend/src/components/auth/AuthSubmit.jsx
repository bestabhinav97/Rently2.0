import { LoaderCircle } from "lucide-react";
export default function AuthSubmit({ busy, disabled, children, loadingText }) {
  return <button className="auth-submit" type="submit" disabled={busy || disabled}>{busy ? <><LoaderCircle size={18} className="auth-spinner" />{loadingText || "Please wait..."}</> : children}</button>;
}
