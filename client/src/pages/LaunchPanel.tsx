import { useState } from "react";
import type { CampaignAsset } from "../services/asset.service";
import { campaignService } from "../services/campaign.service";

interface Props {
  campaignId: string;
  assets: CampaignAsset[];
  launched: boolean;
  onLaunched: () => void;
}

export default function LaunchPanel({ campaignId, assets, launched, onLaunched }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready = assets.length > 0 && assets.every((a) => a.status === "approved");

  async function launch() {
    try {
      setBusy(true);
      setError("");
      await campaignService.launch(campaignId);
      onLaunched();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Launch failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="asset-card">
      <h2>{launched ? "Campaign launched (simulated)" : "Launch campaign"}</h2>
      {error && <div className="asset-error">{error}</div>}

      {launched || confirming ? (
        <>
          <p>{launched ? "These are now live:" : "These will go live:"}</p>
          <ul>
            {assets.map((a) => (
              <li key={a.id}>{`${a.type} ${a.channel ?? ""}`.replace(/_/g, " ")}</li>
            ))}
          </ul>
        </>
      ) : (
        <p>Launch unlocks when every draft is approved.</p>
      )}

      {!launched && (
        <footer>
          {confirming ? (
            <>
              <button disabled={busy} onClick={() => setConfirming(false)}>Cancel</button>
              <button disabled={busy || !ready} onClick={launch}>Confirm launch</button>
            </>
          ) : (
            <button disabled={!ready} onClick={() => setConfirming(true)}>Launch</button>
          )}
        </footer>
      )}
    </section>
  );
}