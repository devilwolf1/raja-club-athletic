import React from "react";
import { motion } from "framer-motion";
import ClubAIAdvisor from "./ClubAIAdvisor";
import CreateDecisionButton from "./CreateDecisionButton";
import { mapStaffEvaluationToInsights, staffDecisionSummary } from "../lib/decisionInsights";

const CoachingStaffEvaluationPanel = ({ evaluation, loading }) => {
  if (loading) {
    return (
      <div className="panel">
        <motion.div className="loading-screen" style={{ minHeight: 120 }}>
          Evaluating coaching staff...
        </motion.div>
      </div>
    );
  }

  if (!evaluation) {
    return (
      <div className="panel panel--tight">
        <p className="page-subtitle" style={{ margin: 0 }}>
          Staff evaluation unavailable. Start the Django API and ensure match data exists for team 1.
        </p>
      </div>
    );
  }

  const summary = staffDecisionSummary(evaluation);
  const insights = mapStaffEvaluationToInsights(evaluation);

  return (
    <>
      <motion.div className={summary.className} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="decision-banner__score">{evaluation.overall_score}/100</div>
        <h2 className="decision-banner__title">{summary.label}</h2>
        <p className="decision-banner__sub">{summary.sub}</p>
        <p className="decision-banner__rec">{evaluation.recommendation}</p>
        <CreateDecisionButton
          title={`Coaching staff: ${summary.label}`}
          description={evaluation.recommendation}
          category="coaching_staff"
          meta={{
            decision: evaluation.decision,
            overall_score: evaluation.overall_score,
            recruitment_need: evaluation.recruitment_need,
          }}
          label="Queue staff decision for president"
          className="btn-pro btn-pro--primary"
        />
      </motion.div>

      {evaluation.kpis && (
        <motion.div className="panel" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="panel-title">Staff performance KPIs</h2>
          <div className="kpi-row">
            <div className="kpi-tile">
              <div className="k">Record (W-D-L)</div>
              <div className="v" style={{ fontSize: 18 }}>
                {evaluation.kpis.record?.wins ?? 0}-{evaluation.kpis.record?.draws ?? 0}-
                {evaluation.kpis.record?.losses ?? 0}
              </div>
            </div>
            <div className="kpi-tile">
              <div className="k">Points / match</div>
              <div className="v">{evaluation.kpis.points_per_match ?? "-"}</div>
            </div>
            <div className="kpi-tile">
              <div className="k">xG difference</div>
              <div className="v">{evaluation.kpis.avg_xg_difference ?? "-"}</div>
            </div>
            <div className="kpi-tile">
              <div className="k">Data quality</div>
              <div className="v">{evaluation.kpis.data_quality ?? "-"}</div>
            </div>
          </div>

          {evaluation.score_breakdown && (
            <div className="score-breakdown">
              {Object.entries(evaluation.score_breakdown).map(([key, val]) =>
                val != null ? (
                  <div key={key} className="score-breakdown__row">
                    <span className="score-breakdown__label">{key.replace(/_/g, " ")}</span>
                    <div className="score-breakdown__bar">
                      <motion.div
                        className="score-breakdown__fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${val}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <span className="score-breakdown__val">{val}</span>
                  </div>
                ) : null
              )}
            </div>
          )}
        </motion.div>
      )}

      <ClubAIAdvisor
        title="Detailed staff signals"
        subtitle="Helps the president decide: keep staff, add specialists, or open recruitment."
        insights={insights}
      />
    </>
  );
};

export default CoachingStaffEvaluationPanel;
