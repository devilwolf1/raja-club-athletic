import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { evaluatePlayerCandidate, getPlayerHireRecommendation } from "../api";
import ClubAIAdvisor from "./ClubAIAdvisor";
import CreateDecisionButton from "./CreateDecisionButton";
import { mapPlayerHireToInsights, playerHireSummary } from "../lib/decisionInsights";

const emptyForm = {
  name: "",
  club: "",
  age: "",
  position: "",
  rating: "",
  market_value: "",
  goals: "",
  assists: "",
  xg: "",
};

const PlayerHireAdvisor = ({ playerId, initialCandidate, teamId = 1, showForm = true }) => {
  const [form, setForm] = useState(emptyForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runEvaluation = async (payload) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await evaluatePlayerCandidate({ ...payload, team_id: teamId });
      setResult(data);
    } catch (e) {
      setError("Could not load hire recommendation. Check API login and backend.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (playerId) {
      setLoading(true);
      getPlayerHireRecommendation(playerId, teamId)
        .then((res) => setResult(res.data))
        .catch(() => setError("Hire analysis unavailable for this player."))
        .finally(() => setLoading(false));
    } else if (initialCandidate?.name) {
      runEvaluation(initialCandidate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerId, teamId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runEvaluation({
      name: form.name,
      club: form.club,
      age: Number(form.age) || undefined,
      position: form.position,
      rating: Number(form.rating) || undefined,
      market_value: Number(form.market_value) || undefined,
      goals: Number(form.goals) || 0,
      assists: Number(form.assists) || 0,
      xg: Number(form.xg) || 0,
    });
  };

  const summary = playerHireSummary(result);
  const insights = mapPlayerHireToInsights(result);

  return (
    <div className="player-hire-advisor">
      {showForm && !playerId && (
        <motion.div className="panel" style={{ maxWidth: "100%" }}>
          <h2 className="panel-title">Evaluate recruitment target</h2>
          <p className="page-subtitle" style={{ marginBottom: 16 }}>
            Enter scouting data — AI scores fit vs. squad need, age, production, and value.
          </p>
          <form className="recruit-form-grid" onSubmit={handleSubmit}>
            <input placeholder="Player name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input placeholder="Current club" value={form.club} onChange={(e) => setForm({ ...form, club: e.target.value })} />
            <input type="number" placeholder="Age" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            <input placeholder="Position (e.g. CM, RW)" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
            <input type="number" step="0.1" placeholder="Rating (e.g. 7.2)" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
            <input type="number" placeholder="Market value (MAD)" value={form.market_value} onChange={(e) => setForm({ ...form, market_value: e.target.value })} />
            <input type="number" placeholder="Goals" value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} />
            <input type="number" placeholder="Assists" value={form.assists} onChange={(e) => setForm({ ...form, assists: e.target.value })} />
            <input type="number" step="0.1" placeholder="xG" value={form.xg} onChange={(e) => setForm({ ...form, xg: e.target.value })} />
            <button type="submit" className="btn-pro btn-pro--primary recruit-form-submit" disabled={loading}>
              {loading ? "Analyzing…" : "Run hire analysis"}
            </button>
          </form>
        </motion.div>
      )}

      {error && (
        <div className="panel panel--tight" style={{ borderColor: "rgba(239, 68, 68, 0.35)" }}>
          <p className="page-subtitle" style={{ margin: 0 }}>{error}</p>
        </div>
      )}

      {loading && !result && (
        <div className="loading-screen" style={{ minHeight: 100 }}>
          Analyzing player fit…
        </div>
      )}

      {result && summary && (
        <>
          <motion.div className={summary.className} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="decision-banner__score">{result.fit_score}/100</div>
            <h2 className="decision-banner__title">{summary.label}</h2>
            <p className="decision-banner__sub">{summary.sub}</p>
            <p className="decision-banner__rec">{result.recommendation}</p>
            <CreateDecisionButton
              title={`Player hire: ${result.candidate?.name || "Target"} — ${result.decision}`}
              description={result.recommendation}
              category="player_recruitment"
              meta={{
                decision: result.decision,
                fit_score: result.fit_score,
                deserves_to_be_hired: result.deserves_to_be_hired,
              }}
              label="Queue hire decision for president"
            />
            {result.score_breakdown && (
              <motion.div className="score-breakdown" style={{ marginTop: 20 }}>
                {Object.entries(result.score_breakdown).map(([key, val]) => (
                  <div key={key} className="score-breakdown__row">
                    <span className="score-breakdown__label">{key.replace(/_/g, " ")}</span>
                    <div className="score-breakdown__bar">
                      <div className="score-breakdown__fill" style={{ width: `${val}%` }} />
                    </div>
                    <span className="score-breakdown__val">{val}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </motion.div>

          <ClubAIAdvisor
            title="Staff recruitment brief"
            subtitle="Use with video scouting and medical — model flags value, position depth, and performance level."
            insights={insights}
          />
        </>
      )}
    </div>
  );
};

export default PlayerHireAdvisor;
