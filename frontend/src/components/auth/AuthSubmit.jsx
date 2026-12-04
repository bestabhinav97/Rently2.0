import { ArrowRight, LoaderCircle } from "lucide-react";
export default function AuthSubmit({ busy, children, loadingText }) {
  return <button className="auth-submit" type="submit" disabled={busy}>{busy ? <><LoaderCircle size={18} className="auth-spinner" />{loadingText || "Please wait..."}</> : <>{children}<ArrowRight size={18} /></>}</button>;
}
