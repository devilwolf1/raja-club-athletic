import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import { getDashboard, getPlayers } from "../api";
import useLiveRefresh from "../hooks/useLiveRefresh";

import AIInsights from "./AIInsights";
import ClubAIAdvisor from "./ClubAIAdvisor";
import Heatmap from "./Heatmap";
import PerformanceChart from "./PerformanceChart";
import PlayerComparison from "./PlayerComparison";
import TacticalBoard from "./TacticalBoard";
import TopScorers from "./TopScorers";
import { buildFirstTeamTacticalAI } from "../lib/clubAiInsights";

const fmt = (value, digits = 1) => {
  const n = Number(value);
  if (value == null || Number.isNaN(n)) return "—";
  return n.toFixed(digits);
};

const EMPTY_KPIS = {
  goals: 0,
  xg: 0,
  avg_rating: 0,
  pass_accuracy: 0,
  dominance_score: 0,
  pressures: 0,
};

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [rosterSize, setRosterSize] = useState(null);

  useLiveRefresh(() => {
    getDashboard(1)
      .then((res) => {
        setData(res.data || EMPTY_KPIS);
        setLoadError("");
      })
      .catch(() => {
        setLoadError("Dashboard KPIs unavailable — check that the API is running and you are logged in.");
        setData(EMPTY_KPIS);
      });

    getPlayers()
      .then((res) => setRosterSize((res.data || []).length))
      .catch(() => setRosterSize(null));
  }, 30000, []);

  const tacticalAI = useMemo(() => {
    if (!data) return [];
    return buildFirstTeamTacticalAI(data);
  }, [data]);

  const hasData =
    data &&
    (Number(data.goals) > 0 ||
      Number(data.xg) > 0 ||
      Number(data.avg_rating) > 0 ||
      Number(data.pass_accuracy) > 0);

  if (!data) {
    return (
      <div className="dashboard-page">
        <div className="loading-screen">Loading first team intelligence…</div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="page-toolbar"
      >
        <div>
          <h1 className="page-title-main">First team tactical center</h1>
          <p className="page-subtitle">
            Match model, squad KPIs, and analytics for Raja CA professional staff.
            {rosterSize != null && ` · ${rosterSize} players on file`}
          </p>
        </div>
        <div className="btn-row">
          <span className="badge-pill badge-pill--gold">Live refresh · 30s</span>
          <Link to="/matches" className="btn-pro btn-pro--ghost">
            Fixtures
          </Link>
          <Link to="/players" className="btn-pro btn-pro--ghost">
            Squad
          </Link>
        </div>
      </motion.div>

      {loadError && (
        <div className="panel panel--tight" style={{ borderColor: "rgba(234, 179, 8, 0.35)", marginBottom: 20 }}>
          <p className="page-subtitle" style={{ margin: 0 }}>
            {loadError}
          </p>
        </div>
      )}

      {!hasData && !loadError && (
        <div className="panel panel--tight" style={{ marginBottom: 20 }}>
          <p className="page-subtitle" style={{ margin: 0 }}>
            No match performance data yet. Run{" "}
            <code>python manage.py seed_raja</code> on the backend to populate KPIs.
          </p>
        </div>
      )}

      <div className="kpi-row">
        <div className="kpi-tile">
          <div className="k">Goals</div>
          <div className="v">{fmt(data.goals, 0)}</div>
        </div>
        <div className="kpi-tile">
          <div className="k">xG</div>
          <div className="v">{fmt(data.xg, 2)}</div>
        </div>
        <div className="kpi-tile">
          <div className="k">Avg rating</div>
          <div className="v">{fmt(data.avg_rating, 2)}</div>
        </div>
        <div className="kpi-tile">
          <div className="k">Pass accuracy</div>
          <div className="v">{data.pass_accuracy ? `${fmt(data.pass_accuracy, 1)}%` : "—"}</div>
        </div>
        <div className="kpi-tile kpi-tile--highlight">
          <div className="k">Dominance</div>
          <div className="v">{fmt(data.dominance_score, 1)}</div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 24 }}>
        <h2 className="panel-title">Tactical board</h2>
        <TacticalBoard />
      </div>

      <ClubAIAdvisor
        title="AI tactical desk"
        subtitle="Rule-based read on dashboard KPIs — complements video, GPS, and staff judgment."
        insights={tacticalAI}
      />

      <div className="dashboard-main-grid">
        <div className="dashboard-main-grid__col">
          <div className="panel">
            <h2 className="panel-title">Performance trend</h2>
            <PerformanceChart embedded />
          </div>

          <div className="panel">
            <h2 className="panel-title">Player comparison</h2>
            <PlayerComparison embedded />
          </div>

          <div className="panel">
            <h2 className="panel-title">Activity heatmap</h2>
            <Heatmap embedded />
          </div>
        </div>

        <div className="dashboard-main-grid__col">
          <div className="panel">
            <h2 className="panel-title">Top scorers</h2>
            <TopScorers embedded />
          </div>

          <div className="panel">
            <h2 className="panel-title">AI insights</h2>
            <AIInsights embedded />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
