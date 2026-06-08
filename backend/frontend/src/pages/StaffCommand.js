import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import API, { getPlayers, getDashboard, getIntegrationsStatus, getIntegrationsCalendar, getFinancialSummary, ragChat } from "../api";
import ClubAIAdvisor from "../components/ClubAIAdvisor";
import PlayerHireAdvisor from "../components/PlayerHireAdvisor";
import { getJwtRole } from "../auth";
import {
  buildStaffOperationsInsights,
  buildFirstTeamTacticalAI,
} from "../lib/clubAiInsights";

const StaffCommand = () => {
  const [rosterSize, setRosterSize] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [nextMatch, setNextMatch] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [integrations, setIntegrations] = useState(null);
  const [calendar, setCalendar] = useState(null);
  const [financial, setFinancial] = useState(null);
  const [ragQuery, setRagQuery] = useState("");
  const [ragOut, setRagOut] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoadError(null);
      try {
        const [plRes, mRes, dashRes, intRes, calRes, finRes] = await Promise.all([
          getPlayers().catch(() => ({ data: [] })),
          API.get("matches/").catch(() => ({ data: [] })),
          getDashboard(1).catch(() => ({ data: null })),
          getIntegrationsStatus().catch(() => ({ data: null })),
          getIntegrationsCalendar().catch(() => ({ data: null })),
          getFinancialSummary().catch(() => ({ data: null })),
        ]);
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
        setMetrics(dashRes.data || null);
        setIntegrations(intRes.data || null);
        setCalendar(calRes.data || null);
        setFinancial(finRes.data || null);
      } catch (e) {
        if (!cancelled) setLoadError("Some data could not be loaded. Showing offline guidance.");
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const staffInsights = useMemo(
    () =>
      buildStaffOperationsInsights({
        rosterSize,
        matchCount,
        upcomingMatchLabel: nextMatch,
        financeHealth: "ok",
      }),
    [rosterSize, matchCount, nextMatch]
  );

  const tacticalInsights = useMemo(() => buildFirstTeamTacticalAI(metrics || {}), [metrics]);

  return (
    <div className="dashboard-page">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="page-toolbar"
      >
        <div>
          <h1 className="page-title-main">First team — staff command</h1>
          <p className="page-subtitle">
            Evaluate whether to hire a player (scouting form below) and monitor first-team operations. AI uses rating,
            age, production, position need, and market value.
          </p>
        </div>
        <div className="btn-row">
          <span className="badge-pill badge-pill--live">Staff &amp; technical</span>
          {getJwtRole() === "president" && (
            <Link className="btn-pro btn-pro--ghost" to="/president">
              President view →
            </Link>
          )}
        </div>
      </motion.div>

      {loadError && (
        <div className="panel panel--tight" style={{ borderColor: "rgba(234, 179, 8, 0.35)" }}>
          <p className="page-subtitle" style={{ margin: 0 }}>
            {loadError}
          </p>
        </div>
      )}

      <div className="kpi-row">
        <div className="kpi-tile">
          <div className="k">First team players (file)</div>
          <div className="v">{rosterSize}</div>
        </div>
        <div className="kpi-tile">
          <div className="k">Matches tracked</div>
          <div className="v">{matchCount}</div>
        </div>
        <div className="kpi-tile">
          <div className="k">Next fixture</div>
          <div className="v" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.35 }}>
            {nextMatch || "—"}
          </div>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Staff shortcuts</h2>
        <div className="btn-row">
          <Link className="btn-pro btn-pro--primary" to="/">
            Tactical board (dashboard)
          </Link>
          <Link className="btn-pro btn-pro--primary" to="/players/new">
            Register player
          </Link>
          <Link className="btn-pro btn-pro--ghost" to="/players">
            Squad list
          </Link>
          <Link className="btn-pro btn-pro--ghost" to="/matches">
            Match center
          </Link>
          <Link className="btn-pro btn-pro--ghost" to="/transfers">
            Scouting &amp; transfers
          </Link>
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Integrations (calendar &amp; GPS registry)</h2>
        <pre className="page-subtitle" style={{ whiteSpace: "pre-wrap", fontSize: 12, margin: 0 }}>
          {JSON.stringify({ integrations, calendar }, null, 2)}
        </pre>
      </div>

      <div className="panel">
        <h2 className="panel-title">Financial signal (RBAC — coach redacted)</h2>
        <pre className="page-subtitle" style={{ whiteSpace: "pre-wrap", fontSize: 12, margin: 0 }}>
          {JSON.stringify(financial, null, 2)}
        </pre>
      </div>

      <div className="panel">
        <h2 className="panel-title">RAG assistant (documents + optional LLM)</h2>
        <div className="btn-row" style={{ marginBottom: 10 }}>
          <input
            style={{ flex: 1, minWidth: 200 }}
            placeholder="Ask about SOP, governance, or medical/GPS ingest…"
            value={ragQuery}
            onChange={(e) => setRagQuery(e.target.value)}
          />
          <button
            type="button"
            className="btn-pro btn-pro--primary"
            onClick={async () => {
              if (!ragQuery.trim()) return;
              try {
                const { data } = await ragChat(ragQuery.trim());
                setRagOut(data);
              } catch (e) {
                setRagOut({ mode: "error", answer: "Request failed" });
              }
            }}
          >
            Ask
          </button>
        </div>
        {ragOut && (
          <p className="page-subtitle" style={{ whiteSpace: "pre-wrap", margin: 0 }}>
            {ragOut.answer}
          </p>
        )}
      </div>

      <PlayerHireAdvisor showForm teamId={1} />

      <ClubAIAdvisor
        title="AI — tactical signals (first team)"
        subtitle="Derived from live dashboard KPIs when the API is available."
        insights={tacticalInsights}
      />

      <ClubAIAdvisor
        title="AI — operations &amp; match week"
        subtitle="Checklists and risk flags for staff; not a substitute for medical or legal advice."
        insights={staffInsights}
      />
    </div>
  );
};

export default StaffCommand;
