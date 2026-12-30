
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Target,
  Wallet,
  Users,
  Sparkles,
} from "lucide-react";

import { campaignService } from "../services/campaign.service";
import type { CreateCampaignInput } from "../types/campaign.types";

export default function CreateCampaign() {
  const navigate = useNavigate();

  const [form, setForm] = useState<CreateCampaignInput>({
    eventType: "webinar",
    program: "",
    title: "",
    eventDate: "",
    audience: "",
    registrationGoal: 100,
    paidBudget: 5000,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField(
    field: keyof CreateCampaignInput,
    value: string | number
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const campaign = await campaignService.create(form);
      navigate(`/campaigns/${campaign.id}/recommendations`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create campaign"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="create-page">
      <div className="create-container">
        <button
          className="create-back"
          type="button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </button>

        <header className="create-heading">
          <span className="create-eyebrow">
            <Sparkles size={14} />
            CAMPAIGN SETUP · STEP 1 OF 4
          </span>
          <h1>Create a campaign</h1>
          <p>
            Tell us about your admissions event. We'll use these details
            to recommend the right marketing channels.
          </p>
        </header>

        <div className="create-progress">
          <div className="create-progress-active" />
        </div>

        <form className="create-form" onSubmit={handleSubmit}>
          <section className="create-form-section">
            <div className="create-section-heading">
              <div className="create-section-icon">
                <CalendarDays size={20} />
              </div>
              <div>
                <h2>Event information</h2>
                <p>Tell us about the event you're promoting.</p>
              </div>
            </div>

            <div className="create-fields-grid">
              <div className="create-field">
                <label htmlFor="eventType">Event type</label>
                <select
                  id="eventType"
                  value={form.eventType}
                  onChange={(event) =>
                    updateField("eventType", event.target.value)
                  }
                >
                  <option value="webinar">Webinar</option>
                  <option value="workshop">Workshop</option>
                  <option value="open_day">Open Day</option>
                  <option value="seminar">Seminar</option>
                  <option value="admission_fair">Admission Fair</option>
                </select>
              </div>

              <div className="create-field">
                <label htmlFor="program">Academic program</label>
                <input
                  id="program"
                  type="text"
                  placeholder="e.g. Information Technology"
                  value={form.program}
                  onChange={(event) =>
                    updateField("program", event.target.value)
                  }
                  required
                />
              </div>

              <div className="create-field create-field-full">
                <label htmlFor="title">Campaign / event title</label>
                <input
                  id="title"
                  type="text"
                  placeholder="e.g. Discover the Future of Technology"
                  value={form.title}
                  onChange={(event) =>
                    updateField("title", event.target.value)
                  }
                  required
                />
              </div>

              <div className="create-field create-field-full">
                <label htmlFor="eventDate">Event date and time</label>
                <input
                  id="eventDate"
                  type="datetime-local"
                  value={form.eventDate}
                  onChange={(event) =>
                    updateField("eventDate", event.target.value)
                  }
                  required
                />
              </div>
            </div>
          </section>

          <section className="create-form-section">
            <div className="create-section-heading">
              <div className="create-section-icon">
                <Target size={20} />
              </div>
              <div>
                <h2>Audience and goals</h2>
                <p>Define who you want to reach and your targets.</p>
              </div>
            </div>

            <div className="create-fields-grid">
              <div className="create-field create-field-full">
                <label htmlFor="audience">
                  <Users size={14} />
                  Target audience
                </label>
                <textarea
                  id="audience"
                  placeholder="e.g. High school seniors interested in technology and computer science."
                  value={form.audience}
                  onChange={(event) =>
                    updateField("audience", event.target.value)
                  }
                  rows={4}
                  required
                />
              </div>

              <div className="create-field">
                <label htmlFor="registrationGoal">
                  Registration goal
                </label>
                <input
                  id="registrationGoal"
                  type="number"
                  min="1"
                  value={form.registrationGoal || ""}
                  onChange={(event) =>
                    updateField(
                      "registrationGoal",
                      Number(event.target.value)
                    )
                  }
                  required
                />
                <small>Target number of registrations</small>
              </div>

              <div className="create-field">
                <label htmlFor="paidBudget">
                  <Wallet size={14} />
                  Paid marketing budget ($)
                </label>
                <input
                  id="paidBudget"
                  type="number"
                  min="0"
                  step="100"
                  value={form.paidBudget || ""}
                  placeholder="0"
                  onChange={(event) =>
                    updateField("paidBudget", Number(event.target.value))
                  }
                  required
                />
                <small>Total available paid advertising budget</small>
              </div>
            </div>
          </section>

          {error && <div className="create-error">{error}</div>}

          <footer className="create-form-footer">
            <button
              type="button"
              className="create-cancel"
              onClick={() => navigate("/")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="create-submit"
              disabled={loading}
            >
              {loading ? "Creating campaign..." : "Create & get recommendations"}
              {!loading && <Sparkles size={17} />}
            </button>
          </footer>
        </form>
      </div>
    </main>
  );
}
