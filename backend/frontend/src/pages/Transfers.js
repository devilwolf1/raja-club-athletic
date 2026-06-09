import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

import { evaluatePlayerCandidate, listTransferTargets, updateTransferTarget } from "../api";
import { getJwtRole } from "../auth";
import ClubAIAdvisor from "../components/ClubAIAdvisor";
import CreateDecisionButton from "../components/CreateDecisionButton";
import { buildTransferScoutingHints } from "../lib/clubAiInsights";

function formatValue(mad, role) {
  if (role === "coach") return "Restricted";
  if (!mad) return "—";
  if (mad >= 1_000_000) return `MAD ${(mad / 1_000_000).toFixed(1)}M`;
  return `MAD ${mad.toLocaleString()}`;
}

const Transfers = () => {
  const [targets, setTargets] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [recommendations, setRecommendations] = useState({});
  const [aiError, setAiError] = useState("");
  const role = getJwtRole();
  const canMutate = role !== "coach";

  useEffect(() => {
    let cancelled = false;

    const loadTargets = async () => {
      try {
        const { data } = await listTransferTargets();
        if (!cancelled) setTargets(data || []);
      } catch (e) {
        if (!cancelled) {
          setLoadError(
            "Could not load scouting targets. Run migrate and: python manage.py seed_transfer_targets"
          );
          setTargets([]);
        }
      }
    };

    loadTargets();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!targets.length) return;
    let cancelled = false;

    const loadRecommendations = async () => {
      setAiError("");
      const results = await Promise.all(
        targets.map(async (player) => {
          try {
            const { data } = await evaluatePlayerCandidate({
              name: player.name,
              club: player.club,
              age: player.age,
              position: player.position,
              rating: player.rating,
              market_value: player.market_value,
              goals: player.goals,
              assists: player.assists,
              xg: player.xg,
              team_id: 1,
            });
            return [player.id, data];
          } catch (e) {
            return [player.id, null];
          }
        })
      );

      if (cancelled) return;

      const next = Object.fromEntries(results.filter(([, data]) => data));
      setRecommendations(next);
      if (Object.keys(next).length === 0) {
        setAiError("Backend AI recommendations unavailable. Showing offline scouting hints.");
      }
    };

    loadRecommendations();

    return () => {
      cancelled = true;
    };
  }, [targets]);

  const aiHints = useMemo(() => {
    const backendHints = targets
      .map((player) => recommendations[player.id])
      .filter(Boolean)
      .filter((rec) => rec.candidate)
      .map((rec) => ({
        id: rec.candidate.name,
        title: `${rec.candidate.name} - ${rec.decision.replaceAll("_", " ")}`,
        body: `${rec.recommendation} Fit score: ${rec.fit_score}/100. Role: ${rec.role_projection || "—"}.`,
        tone: rec.deserves_to_be_hired ? "ok" : rec.decision === "monitor" ? "warn" : "risk",
        confidence: rec.confidence,
        tags: ["Recruitment", rec.candidate.position || "—"],
      }));

    return backendHints.length
      ? backendHints
      : buildTransferScoutingHints(
          targets.map((t) => ({
            name: t.name,
            club: t.club,
            position: t.position,
            rating: t.rating,
          }))
        );
  }, [targets, recommendations]);

  const toggleShortlist = async (target) => {
    if (!canMutate) return;
    const next = !target.shortlisted;
    try {
      const { data } = await updateTransferTarget(target.id, {
        shortlisted: next,
        status: next ? "shortlisted" : "watching",
      });
      setTargets((prev) => prev.map((t) => (t.id === target.id ? data : t)));
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="dashboard-page">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="page-toolbar">
        <div>
          <h1 className="page-title-main">First team recruitment</h1>
          <p className="page-subtitle">
            Sporting director workspace: scouting targets from the database with AI hire recommendations.
          </p>
        </div>
        <span className="badge-pill badge-pill--gold">AI scouting layer</span>
      </motion.div>

      {loadError && (
        <motion.div className="panel panel--tight" style={{ borderColor: "rgba(239, 68, 68, 0.35)" }}>
          <p className="page-subtitle" style={{ margin: 0 }}>
            {loadError}
          </p>
        </motion.div>
      )}

      <ClubAIAdvisor
        title="Scouting desk - hire recommendations"
        subtitle="Backend scoring combines player level, age curve, production, position need, and market value."
        insights={aiHints}
      />

      {aiError && (
        <div className="panel panel--tight" style={{ borderColor: "rgba(234, 179, 8, 0.35)" }}>
          <p className="page-subtitle" style={{ margin: 0 }}>
            {aiError}
          </p>
        </div>
      )}

      <h2 className="panel-title" style={{ marginBottom: 16 }}>
        Active shortlist targets
      </h2>

      {targets.length === 0 && !loadError && (
        <div className="panel panel--tight">
          <p className="page-subtitle" style={{ margin: 0 }}>
            No targets yet. Run <code>python manage.py seed_transfer_targets</code> on the backend.
          </p>
        </div>
      )}

      <div className="match-grid-page">
        {targets.map((player, index) => {
          const recommendation = recommendations[player.id];
          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="transfer-card-pro"
            >
              <div className="transfer-head">
                <div className="transfer-avatar" aria-hidden>
                  {player.name[0]}
                </div>
                <div>
                  <h3 className="page-title-main" style={{ fontSize: 22, marginBottom: 4 }}>
                    {player.name}
                  </h3>
                  <p className="page-subtitle" style={{ margin: 0 }}>
                    {player.club}
                  </p>
                </div>
              </div>

              <div className="transfer-grid-mini">
                <div className="stat-chip">
                  <span>Position</span>
                  <strong>{player.position}</strong>
                </div>
                <div className="stat-chip">
                  <span>Age</span>
                  <strong>{player.age}</strong>
                </div>
                <div className="stat-chip">
                  <span>Value</span>
                  <strong>{formatValue(player.market_value, role)}</strong>
                </div>
                <div className="stat-chip">
                  <span>Rating</span>
                  <strong>{player.rating}</strong>
                </div>
                <div className="stat-chip">
                  <span>AI fit</span>
                  <strong>{recommendation ? `${recommendation.fit_score}/100` : "..."}</strong>
                </div>
                <div className="stat-chip">
                  <span>Hire decision</span>
                  <strong>{recommendation ? (recommendation.deserves_to_be_hired ? "Hire" : "No") : "..."}</strong>
                </div>
              </div>

              {recommendation && (
                <div style={{ marginBottom: 18 }}>
                  <p className="page-subtitle" style={{ margin: 0 }}>
                    {recommendation.recommendation}
                  </p>
                  <div className="ai-meta">
                    <span
                      className={
                        recommendation.deserves_to_be_hired ? "ai-tag ai-tag--ok" : "ai-tag ai-tag--warn"
                      }
                    >
                      {recommendation.decision.replaceAll("_", " ")}
                    </span>
                    <span className="ai-confidence">
                      Confidence: {(recommendation.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  {canMutate && (
                    <CreateDecisionButton
                      title={`Recruitment: ${player.name} — ${recommendation.decision}`}
                      description={recommendation.recommendation}
                      category="player_recruitment"
                      meta={{
                        target_id: player.id,
                        fit_score: recommendation.fit_score,
                        decision: recommendation.decision,
                      }}
                      label="Queue hire decision for president"
                    />
                  )}
                </div>
              )}

              <div className="btn-row">
                <button type="button" className="btn-pro btn-pro--primary" disabled>
                  Open scout file
                </button>
                {canMutate && (
                  <button
                    type="button"
                    className={
                      player.shortlisted ? "btn-pro btn-pro--primary" : "btn-pro btn-pro--ghost"
                    }
                    onClick={() => toggleShortlist(player)}
                  >
                    {player.shortlisted ? "Shortlisted" : "Add to shortlist"}
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default Transfers;
