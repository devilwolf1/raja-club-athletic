import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";

import API, {
  getPlayers,
  getDashboard,
  listDecisions,
  approveDecision,
  getFinancialSummary,
  ragChat,
  downloadBoardPackPdf,
  listAuditLogs,
  getCoachingStaffEvaluation,
} from "../api";
import ClubAIAdvisor from "../components/ClubAIAdvisor";
import CoachingStaffEvaluationPanel from "../components/CoachingStaffEvaluationPanel";
import { buildPresidentExecutiveBrief } from "../lib/clubAiInsights";
import { getJwtRole } from "../auth";

const PresidentDesk = () => {
  const jwt = getJwtRole();
  const [rosterSize, setRosterSize] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [nextMatch, setNextMatch] = useState(null);
  const [avgRating, setAvgRating] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [financial, setFinancial] = useState(null);
  const [ragQuery, setRagQuery] = useState("");
  const [ragOut, setRagOut] = useState(null);
  const [audit, setAudit] = useState([]);
  const [pdfMsg, setPdfMsg] = useState("");
  const [staffEvaluation, setStaffEvaluation] = useState(null);
  const [staffEvalLoading, setStaffEvalLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoadError(null);
      try {
        setStaffEvalLoading(true);
        const [plRes, mRes, dashRes, decRes, finRes, audRes, staffEvalRes] = await Promise.all([
          getPlayers().catch(() => ({ data: [] })),
          API.get("matches/").catch(() => ({ data: [] })),
          getDashboard(1).catch(() => ({ data: null })),
          listDecisions().catch(() => ({ data: [] })),
          getFinancialSummary().catch(() => ({ data: null })),
          listAuditLogs().catch(() => ({ data: [] })),
          getCoachingStaffEvaluation(1).catch(() => ({ data: null })),
        ]);
        if (!cancelled) setStaffEvalLoading(false);
        if (cancelled) return;
        const players = plRes.data || [];
        const matches = mRes.data || [];
        setRosterSize(players.length);
        setMatchCount(matches.length);
        const upcoming =
          matches.find((x) => x.status && String(x.status).toLowerCase() !== "finished") || matches[0];
        if (upcoming) {
          setNextMatch(`${upcoming.home_team_name} vs ${upcoming.away_team_name} · ${upcoming.competition || "Competition"}`);
        } else {
          setNextMatch(null);
        }
        const d = dashRes.data;
        if (d && d.avg_rating != null) setAvgRating(Number(d.avg_rating));
        else setAvgRating(null);
        setDecisions(decRes.data || []);
        setFinancial(finRes.data || null);
        setAudit(audRes.data || []);
        setStaffEvaluation(staffEvalRes.data || null);
      } catch (e) {
        if (!cancelled) {
          setLoadError("Some president-desk data could not be loaded.");
          setStaffEvalLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const sportingHealth =
    avgRating != null && !Number.isNaN(avgRating) && avgRating < 6.7 ? "underperform" : "stable";

  const brief = useMemo(
    () =>
      buildPresidentExecutiveBrief({
        rosterSize,
        matchCount,
        upcomingMatchLabel: nextMatch,
        sportingHealth,
      }),
    [rosterSize, matchCount, nextMatch, sportingHealth]
  );

  const handleApprove = async (id, status) => {
    try {
      await approveDecision(id, status);
      const { data } = await listDecisions();
      setDecisions(data || []);
    } catch (e) {
      setLoadError("Approval failed — president or sporting director JWT required.");
    }
  };

  const handleRag = async () => {
    if (!ragQuery.trim()) return;
    try {
      const { data } = await ragChat(ragQuery.trim());
      setRagOut(data);
    } catch (e) {
      setRagOut({ mode: "error", answer: "RAG request failed.", sources: [] });
    }
  };

  const handlePdf = async () => {
    setPdfMsg("");
    try {
      const res = await downloadBoardPackPdf();
      const blob = res.data;
      if (blob.type && blob.type.includes("application/json")) {
        const text = await blob.text();
        setPdfMsg(text);
        return;
      }
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "raja_ca_board_pack.pdf";
      a.click();
      window.URL.revokeObjectURL(url);
      setPdfMsg("Download started.");
    } catch (e) {
      setPdfMsg("PDF export failed — president or sporting director only.");
    }
  };

  if (jwt !== "president") {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="dashboard-page">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="page-toolbar"
      >
        <div>
          <h1 className="page-title-main">President&apos;s desk</h1>
          <p className="page-subtitle">
            AI helps you judge coaching staff performance (keep, support, or recruit) plus governance, finances, and
            board reporting.
          </p>
        </div>
        <div className="btn-row">
          <span className="badge-pill badge-pill--gold">Executive</span>
          <button type="button" className="btn-pro btn-pro--primary" onClick={handlePdf}>
            Download board pack (PDF)
          </button>
          <Link className="btn-pro btn-pro--ghost" to="/staff">
            Staff command →
          </Link>
        </div>
      </motion.div>

      {pdfMsg && (
        <div className="panel panel--tight">
          <p className="page-subtitle" style={{ margin: 0 }}>
            {pdfMsg}
          </p>
        </div>
      )}

      {loadError && (
        <div className="panel panel--tight" style={{ borderColor: "rgba(234, 179, 8, 0.35)" }}>
          <p className="page-subtitle" style={{ margin: 0 }}>
            {loadError}
          </p>
        </div>
      )}

      <div className="kpi-row">
        <div className="kpi-tile">
          <div className="k">Squad file (count)</div>
          <div className="v">{rosterSize}</div>
        </div>
        <div className="kpi-tile">
          <div className="k">Fixture records</div>
          <div className="v">{matchCount}</div>
        </div>
        <div className="kpi-tile">
          <div className="k">Form signal (avg rating)</div>
          <div className="v">{avgRating != null ? avgRating.toFixed(2) : "—"}</div>
        </div>
        <div className="kpi-tile">
          <div className="k">Staff AI score</div>
          <div className="v">{staffEvaluation ? `${staffEvaluation.overall_score}/100` : "—"}</div>
        </div>
      </div>

      <CoachingStaffEvaluationPanel evaluation={staffEvaluation} loading={staffEvalLoading} />

      <div className="panel">
        <h2 className="panel-title">Financial summary (RBAC)</h2>
        {financial?.disclaimer && (
          <p className="page-subtitle" style={{ marginBottom: 12, color: "rgba(234, 179, 8, 0.9)" }}>
            {financial.disclaimer}
          </p>
        )}
        <pre className="page-subtitle" style={{ whiteSpace: "pre-wrap", margin: 0, fontSize: 13 }}>
          {financial ? JSON.stringify(financial, null, 2) : "—"}
        </pre>
      </div>

      <div className="panel">
        <h2 className="panel-title">Decision queue (persisted)</h2>
        <div className="ai-stack">
          {decisions.length === 0 && <p className="page-subtitle">No items yet.</p>}
          {decisions.map((d) => (
            <article key={d.id} className="ai-card-pro">
              <header>
                <h3>{d.title}</h3>
                <span className="ai-tag ai-tag--warn">{d.status}</span>
              </header>
              <p className="page-subtitle" style={{ margin: 0 }}>
                {d.description}
              </p>
              {d.status === "pending" && (
                <div className="btn-row" style={{ marginTop: 12 }}>
                  <button type="button" className="btn-pro btn-pro--primary" onClick={() => handleApprove(d.id, "approved")}>
                    Approve
                  </button>
                  <button type="button" className="btn-pro btn-pro--danger" onClick={() => handleApprove(d.id, "rejected")}>
                    Reject
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">RAG + LLM (club documents)</h2>
        <p className="page-subtitle" style={{ marginBottom: 12 }}>
          Retrieval from `ClubDocument` rows; if `OPENAI_API_KEY` is set on the server, answers use OpenAI with cited
          context.
        </p>
        <div className="btn-row" style={{ marginBottom: 12 }}>
          <input
            style={{ flex: 1, minWidth: 200 }}
            placeholder="Ask about governance, budgets, or match-week SOP…"
            value={ragQuery}
            onChange={(e) => setRagQuery(e.target.value)}
          />
          <button type="button" className="btn-pro btn-pro--primary" onClick={handleRag}>
            Ask
          </button>
        </div>
        {ragOut && (
          <div className="ai-card-pro">
            <p className="ai-tag ai-tag--ok" style={{ display: "inline-block", marginBottom: 8 }}>
              {ragOut.mode}
            </p>
            <p className="page-subtitle" style={{ whiteSpace: "pre-wrap" }}>
              {ragOut.answer}
            </p>
            {ragOut.sources?.length > 0 && (
              <p className="page-subtitle" style={{ marginTop: 8 }}>
                Sources: {ragOut.sources.map((s) => s.title).join(" · ")}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="panel">
        <h2 className="panel-title">Audit log (recent)</h2>
        <div className="ai-stack" style={{ maxHeight: 320, overflow: "auto" }}>
          {audit.slice(0, 40).map((a) => (
            <div key={a.id} className="timeline-row">
              <span className="min">{new Date(a.created_at).toLocaleString()}</span>
              <span>
                {a.username || "—"} — {a.action}
              </span>
            </div>
          ))}
        </div>
      </div>

      <ClubAIAdvisor
        title="Heuristic executive brief (offline layer)"
        subtitle="Shown alongside RAG; safe default when LLM is disabled."
        insights={brief}
      />
    </div>
  );
};

export default PresidentDesk;
