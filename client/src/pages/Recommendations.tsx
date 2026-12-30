import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

import { recommendationService } from "../services/recommendation.service";
import { campaignService } from "../services/campaign.service";

import type { Recommendation } from "../types/recommendation.types";
import type { Campaign } from "../types/campaign.types";

const channelNames: Record<string, string> = {
  meta: "Meta Ads",
  linkedin: "LinkedIn Ads",
  google_search: "Google Search",
  retargeting: "Retargeting",
  organic: "Organic Social Media",
  email: "Email Marketing",
};
const generationRequests = new Map<string, Promise<Recommendation[]>>();

function generateOnce(campaignId: string) {
  let request = generationRequests.get(campaignId);

  if (!request) {
    request = recommendationService.generate(campaignId).catch((error) => {
      generationRequests.delete(campaignId);
      throw error;
    });
    generationRequests.set(campaignId, request);
  }

  return request;
}

function estimate(item: Recommendation) {
  return item.costPerRegistration > 0
    ? Math.floor(item.suggestedBudget / item.costPerRegistration)
    : 0;
}

export default function Recommendations() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        if (!id) throw new Error("Invalid campaign ID");

        const [campaignData, recommendationData] = await Promise.all([
          campaignService.getById(id),
          recommendationService.getAll(id),
        ]);
                if (campaignData.status !== "draft") {
          navigate(`/campaigns/${id}/assets`, { replace: true });
          return;
        }

        setCampaign(campaignData);
                setRecommendations(
          recommendationData.length > 0 ? recommendationData : await generateOnce(id)
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load recommendations");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

  function updateRecommendation(
    channel: string,
    field: "selected" | "suggestedBudget",
    value: boolean | number
  ) {
    setRecommendations((current) =>
      current.map((recommendation) =>
        recommendation.channel === channel
          ? { ...recommendation, [field]: value }
          : recommendation
      )
    );
  }

  const selectedBudget = recommendations
    .filter((item) => item.selected)
    .reduce((total, item) => total + item.suggestedBudget, 0);

  const estimatedRegistrations = recommendations
    .filter((item) => item.selected)
    .reduce((total, item) => total + estimate(item), 0);

  async function saveRecommendations() {
    if (!id) return;

    try {
      setSaving(true);
      setError("");

      const updated = await recommendationService.update(id, {
        recommendations: recommendations.map((item) => ({
          channel: item.channel,
          suggestedBudget: item.suggestedBudget,
          selected: item.selected,
        })),
      });

      setRecommendations(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save recommendations");
    } finally {
      setSaving(false);
    }
  }

  async function approvePlan() {
    if (!id) return;

    try {
      setSaving(true);
      setError("");

      await recommendationService.update(id, {
        recommendations: recommendations.map((item) => ({
          channel: item.channel,
          suggestedBudget: item.suggestedBudget,
          selected: item.selected,
        })),
      });

      await recommendationService.approvePlan(id);

      navigate(`/campaigns/${id}/assets`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to approve plan");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="page-loading">Loading recommendations...</div>;
  }

  if (error && !campaign) {
    return <div className="page-error">{error}</div>;
  }

  if (!campaign) return null;

  return (
    <main className="recommendations-page">
      <button
        className="back-button"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={17} />
        Dashboard
      </button>

      <header className="recommendations-header">
        <div>
          <span className="eyebrow">CAMPAIGN PLANNING / STEP 2</span>
          <h1>Recommended channels</h1>
          <p>
            Choose the marketing channels that best fit your campaign.
          </p>
        </div>

        <div className="campaign-summary">
          <span>Campaign</span>
          <strong>{campaign.title}</strong>
          <span>
            Budget: ${Number(campaign.paidBudget).toLocaleString("en-US")}
          </span>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <section className="recommendation-stats">
        <div className="stat-card">
          <span>Selected budget</span>
          <strong>${selectedBudget.toLocaleString("en-US")}</strong>
          <small>
            of ${Number(campaign.paidBudget).toLocaleString("en-US")}
          </small>
        </div>

        <div className="stat-card">
          <span>Estimated registrations</span>
          <strong>{estimatedRegistrations}</strong>
          <small>Across selected channels</small>
        </div>

        <div className="stat-card">
          <span>Registration goal</span>
          <strong>{campaign.registrationGoal}</strong>
          <small>
            {estimatedRegistrations >= campaign.registrationGoal
              ? "Estimated goal reached"
              : `${campaign.registrationGoal - estimatedRegistrations} more needed`}
          </small>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <h2>Channel recommendations</h2>
          <p>Select channels and adjust their suggested budgets.</p>
        </div>
        <span>{recommendations.length} channels</span>
      </div>

      <section className="recommendation-grid">
        {recommendations.map((item) => (
          <article
            className={`recommendation-card ${item.selected ? "selected" : ""}`}
            key={item.id}
          >
            <div className="recommendation-card-top">
              <div>
                <span className="channel-label">MARKETING CHANNEL</span>
                <h3>{channelNames[item.channel] ?? item.channel}</h3>
              </div>

              <button
                className={`select-channel ${item.selected ? "active" : ""}`}
                onClick={() =>
                  updateRecommendation(item.channel, "selected", !item.selected)
                }
                aria-label={`Toggle ${item.channel}`}
              >
                {item.selected && <Check size={17} />}
              </button>
            </div>

            <p className="recommendation-reason">{item.reason}</p>

            <div className="recommendation-detail">
              <span>Target audience</span>
              <strong>{item.audience}</strong>
            </div>

            <div className="recommendation-detail">
              <span>Cost per registration (estimated)</span>
              <strong>
                {item.costPerRegistration === 0
                  ? "Free"
                  : `$${item.costPerRegistration}`}
              </strong>
            </div>

            <label className="budget-label">
              Suggested budget ($)
              <input
                type="number"
                min="0"
                value={item.suggestedBudget === 0 ? "" : item.suggestedBudget}
                placeholder="0"
                onChange={(event) =>
                  updateRecommendation(
                    item.channel,
                    "suggestedBudget",
                    Math.max(0, Number(event.target.value))
                  )
                }
              />
            </label>

            <div className="estimated-result">
              <span>Estimated registrations</span>
               <strong>{estimate(item)}</strong>
            </div>
          </article>
        ))}
      </section>

      <footer className="recommendations-footer">
        <button
          className="secondary-button"
          onClick={saveRecommendations}
          disabled={saving}
        >
          {saving ? <LoaderCircle size={17} className="spin" /> : null}
          Save changes
        </button>

        <button
          className="primary-button"
          onClick={approvePlan}
          disabled={
            saving ||
            !recommendations.some((item) => item.selected) ||
            selectedBudget > Number(campaign.paidBudget)
          }
        >
          <Sparkles size={17} />
          Approve plan
          <ArrowRight size={17} />
        </button>
      </footer>
    </main>
  );
}