import { useCallback, useEffect, useState } from "react";
import { request } from "../api/client";
export default function useLedger(path, params) {
  const [result, setResult] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== "" && value !== undefined)).toString();
  const refresh = useCallback(() => setRevision(n => n + 1), []);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true); setError("");
      const response = await request(`${path}?${query}`, { signal: controller.signal });
      if (!active) return;
      if (response.success) setResult(response);
      else setError(response.message);
      setLoading(false);
    }, params.search ? 250 : 0);
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [path, query, revision, params.search]);
  useEffect(() => { window.addEventListener("focus", refresh); return () => window.removeEventListener("focus", refresh); }, [refresh]);
  return { result, loading, error, refresh };
}
