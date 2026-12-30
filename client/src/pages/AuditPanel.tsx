import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

interface Log {
  id: string;
  action: string;
  details: { type?: string; channel?: string | null };
  createdAt: string;
  userEmail: string | null;
}

export default function AuditPanel({ campaignId, refresh }: { campaignId: string; refresh: unknown }) {
  const [logs, setLogs] = useState<Log[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<{ data: Log[] }>(`/campaigns/${campaignId}/audit-logs`)
      .then((response) => {
        setLogs(response.data);
        setError("");
      })
      .catch(() => setError("Could not load the audit log"));
  }, [campaignId, refresh]);

  return (
    <section className="asset-card">
      <h2>Audit log</h2>
      {error && <div className="asset-error">{error}</div>}
      {!error && logs.length === 0 && <p>No activity yet.</p>}
      {logs.map((log) => (
        <p key={log.id}>
          <strong>{log.action.replace(/_/g, " ")}</strong>{" "}
          {`${log.details?.type ?? ""} ${log.details?.channel ?? ""}`.replace(/_/g, " ")}
          <br />
          <small>{log.userEmail} · {new Date(log.createdAt).toLocaleString("en-US")}</small>
        </p>
      ))}
    </section>
  );
}