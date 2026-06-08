import React, { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import useLiveRefresh from "../hooks/useLiveRefresh";

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const navigate = useNavigate();

  useLiveRefresh(() => {
    API.get("matches/")
      .then((res) => {
        setMatches(res.data);
      })
      .catch((err) => console.log(err));
  }, 30000, []);

  return (
    <div className="dashboard-page">
      <div className="page-toolbar">
        <div>
          <h1 className="page-title-main">First team match center</h1>
          <p className="page-subtitle">
            Fixtures and post-match intelligence for the professional squad — open a match for full tactical and AI analysis.
          </p>
        </div>
        <span className="badge-pill badge-pill--live">● Live data</span>
      </div>

      <div className="match-grid-page">
        {matches.map((match) => (
          <motion.div
            key={match.id}
            whileHover={{ y: -4, scale: 1.01 }}
            transition={{ duration: 0.2 }}
            className="match-card-pro"
            role="button"
            tabIndex={0}
            onClick={() => navigate(`/matches/${match.id}`)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate(`/matches/${match.id}`);
              }
            }}
          >
            <div className="row-top">
              <span className="badge-pill badge-pill--live">{match.status}</span>
              <span style={{ color: "var(--text-secondary)", fontWeight: 700, fontSize: 13 }}>
                {match.competition}
              </span>
            </div>

            <div className="teams-row">
              <div className="team-name">{match.home_team_name}</div>
              <div className="score-big">
                {match.home_score}
                <span className="score-sep">:</span>
                {match.away_score}
              </div>
              <div className="team-name">{match.away_team_name}</div>
            </div>

            <div className="match-stats-row">
              <div className="match-stat-cell">
                <div className="lbl">Possession</div>
                <div className="val">
                  {match.possession_home}% / {match.possession_away}%
                </div>
              </div>
              <div className="match-stat-cell">
                <div className="lbl">Shots</div>
                <div className="val">
                  {match.shots_home} / {match.shots_away}
                </div>
              </div>
              <div className="match-stat-cell">
                <div className="lbl">xG</div>
                <div className="val">
                  {match.xg_home} / {match.xg_away}
                </div>
              </div>
            </div>

            <div className="match-card-footer">
              <span>🏟 {match.stadium}</span>
              <span className="cta">View analysis →</span>
            </div>
          </motion.div>
        ))}
      </div>

      {matches.length === 0 && (
        <div className="panel panel--tight">
          <p className="page-subtitle" style={{ margin: 0 }}>
            No fixtures in the database yet. Seed matches from the backend or connect your league feed.
          </p>
        </div>
      )}
    </div>
  );
};

export default Matches;
