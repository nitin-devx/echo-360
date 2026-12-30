import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { assetService, type CampaignAsset } from "../services/asset.service";
import { campaignService } from "../services/campaign.service";
import type { Campaign } from "../types/campaign.types";
import LaunchPanel from "./LaunchPanel";
import AuditPanel from "./AuditPanel";
const generationRequests = new Map<string, Promise<CampaignAsset[]>>();

// Stops StrictMode from generating duplicate drafts.
function generateOnce(campaignId: string) {
  let request = generationRequests.get(campaignId);
  if (!request) {
    request = assetService
      .generate(campaignId)
      .finally(() => generationRequests.delete(campaignId));
    generationRequests.set(campaignId, request);
  }
  return request;
}

const label = (key: string) => key.replace(/_/g, " ").replace(/([A-Z])/g, " $1");

// Shows any asset content, and makes its text editable when onChange is given.
function Content({ value, onChange }: { value: unknown; onChange?: (next: unknown) => void }) {
  if (value !== null && typeof value === "object") {
    return (
      <div className="asset-group">
        {Object.entries(value).map(([key, child]) => (
          <div key={key}>
            <span className="asset-key">{Array.isArray(value) ? `Item ${Number(key) + 1}` : label(key)}</span>
            <Content
              value={child}
              onChange={
                onChange &&
                ((next) =>
                  onChange(
                    Array.isArray(value)
                      ? value.map((old, i) => (i === Number(key) ? next : old))
                      : { ...value, [key]: next }
                  ))
              }
            />
          </div>
        ))}
      </div>
    );
  }

  if (onChange && typeof value === "string") {
    return <textarea rows={2} value={value} onChange={(e) => onChange(e.target.value)} />;
  }

  return <p>{String(value)}</p>;
}

export default function Assets() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [assets, setAssets] = useState<CampaignAsset[]>([]);
  const [draft, setDraft] = useState<CampaignAsset | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        if (!id) throw new Error("Invalid campaign ID");
        const found = await campaignService.getById(id);
        setCampaign(found);

        const saved = await assetService.getAll(id);
        setAssets(saved.length > 0 ? saved : await generateOnce(id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load assets");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function run(action: () => Promise<CampaignAsset>) {
    try {
      setBusy(true);
      setError("");
      const updated = await action();
      setAssets((current) => current.map((a) => (a.id === updated.id ? updated : a)));
      setDraft(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="page-loading">Preparing drafts...</div>;

  const launched = String(campaign?.status) === "launched";
  const approved = assets.filter((a) => a.status === "approved").length;

  return (
    
    <main className="assets-page">
      <button onClick={() => navigate("/")}>Back to dashboard</button>
      <h1>Campaign drafts</h1>
      <p>{campaign?.title} · {approved} of {assets.length} approved</p>

      {error && <div className="asset-error">{error}</div>}

      {assets.map((asset) => {
        const editing = draft?.id === asset.id;
        const content = editing ? draft.content : asset.content;

        return (
          <article className="asset-card" key={asset.id}>
            <header>
              <h2>{label(asset.type)}{asset.channel ? ` · ${label(asset.channel)}` : ""}</h2>
              <span className={`asset-status ${asset.status}`}>{asset.status}</span>
            </header>

            <Content
              value={content}
              onChange={
                editing
                  ? (next) => setDraft({ ...draft, content: next as Record<string, unknown> })
                  : undefined
              }
            />

            {asset.channel === "google_search" && (
              <small>
                Headline {String(content.headline ?? "").length}/30 · Description{" "}
                {String(content.description ?? "").length}/90
              </small>
            )}

            {!launched && (
              <footer>
                {editing ? (
                  <>
                    <button disabled={busy} onClick={() => setDraft(null)}>Cancel</button>
                    <button disabled={busy} onClick={() => run(() => assetService.update(asset.id, draft.content))}>
                      Save
                    </button>
                  </>
                ) : (
                  <>
                    <button disabled={busy} onClick={() => setDraft(asset)}>Edit</button>
                    <button disabled={busy} onClick={() => run(() => assetService.regenerate(asset.id))}>
                      Regenerate
                    </button>
                    <button disabled={busy || asset.status === "approved"} onClick={() => run(() => assetService.approve(asset.id))}>
                      Approve
                    </button>
                  </>
                )}
              </footer>
            )}
          </article>
        );
      })}
      {id && (
        <LaunchPanel
          campaignId={id}
          assets={assets}
          launched={launched}
          onLaunched={() => setCampaign((c) => c && { ...c, status: "launched" })}
        />
      )}
            {id && <AuditPanel campaignId={id} refresh={campaign?.status === "launched" ? "launched" : assets} />}
    </main>
  );
}