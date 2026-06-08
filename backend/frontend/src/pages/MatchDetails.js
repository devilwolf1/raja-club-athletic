import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api";
import MomentumChart from "../components/MomentumChart";
import PlayerRatings from "../components/PlayerRatings";
import PassingNetwork from "../components/PassingNetwork";
import RealHeatmap from "../components/RealHeatmap";
import XGMap from "../components/XGMap";
import TacticalMetrics from "../components/TacticalMetrics";
import LivePlayerRatings from "../components/LivePlayerRatings";

const MatchDetails = () => {
  const { id } = useParams();

  const [match, setMatch] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState([]);
  const [liveEvents, setLiveEvents] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const load = () => {
      API.get(`matches/${id}/`)
        .then((res) => {
          if (!cancelled) {
            setMatch(res.data);
            setLoadError("");
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setMatch(null);
            setLoadError(
              err.response?.status === 404 ? "Match not found." : "Could not load match."
            );
          }
        });

      API.get(`ai/match-analysis/${id}/`)
        .then((res) => {
          if (!cancelled) setAiAnalysis(res.data);
        })
        .catch((err) => console.log(err));

      API.get(`live-events/${id}/`)
        .then((res) => {
          if (!cancelled) setLiveEvents(res.data);
        })
        .catch((err) => console.log(err));
    };

    load();
    const interval = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [id]);

  if (!match) {
    return (
      <div className="dashboard-page">
        {loadError ? (
          <div className="panel panel--tight">
            <h2 className="panel-title">{loadError}</h2>
            <p className="page-subtitle" style={{ margin: 0 }}>
              Check the match ID or return to the fixtures list.
            </p>
          </div>
        ) : (
          <div className="loading-screen">Loading match…</div>
        )}
      </div>
    );
  }

  return (
    <div className="dashboard-page" style={styles.container}>
      <div style={styles.header}>
        <div style={styles.team}>{match.home_team_name}</div>

        <div style={styles.scoreBox}>
          <div style={styles.score}>
            {match.home_score} - {match.away_score}
          </div>
          <div style={styles.competition}>{match.competition}</div>
        </div>

        <div style={styles.team}>{match.away_team_name}</div>
      </div>

      <div style={styles.statsGrid}>
        <Stat title="Possession" value={`${match.possession_home}% / ${match.possession_away}%`} />
        <Stat title="Shots" value={`${match.shots_home} / ${match.shots_away}`} />
        <Stat title="xG" value={`${match.xg_home} / ${match.xg_away}`} />
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Tactical lineup</h2>

        <div style={styles.pitch}>
          <div style={styles.pitchLines}>
            <div style={styles.middleLine} />
            <div style={styles.centerCircle} />
            <div style={styles.penaltyTop} />
            <div style={styles.penaltyBottom} />
          </div>

          <svg style={styles.attackArrows} viewBox="0 0 1000 760">
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="6" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" fill="#22c55e" />
              </marker>
            </defs>

            <line x1="500" y1="620" x2="500" y2="350" style={styles.attackLine} />
            <line x1="500" y1="420" x2="320" y2="220" style={styles.attackLine} />
            <line x1="500" y1="420" x2="680" y2="220" style={styles.attackLine} />
          </svg>

          <svg style={styles.lines} viewBox="0 0 1000 760">
            <line x1="500" y1="650" x2="500" y2="540" style={styles.passLine} />
            <line x1="500" y1="540" x2="350" y2="420" style={styles.passLine} />
            <line x1="500" y1="540" x2="650" y2="420" style={styles.passLine} />
            <line x1="350" y1="420" x2="500" y2="260" style={styles.passLine} />
            <line x1="650" y1="420" x2="500" y2="260" style={styles.passLine} />
          </svg>

          {match.lineups?.map((player) => (
            <div
              key={player.id}
              style={{
                ...styles.player,
                top: player.top,
                left: player.left,
              }}
            >
              {player.player_name}
            </div>
          ))}
        </div>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Heatmap overlay</h2>
        <RealHeatmap playerId={1} />
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Expected goals map</h2>
        <XGMap matchId={id} />
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Tactical metrics</h2>
        <TacticalMetrics matchId={id} />
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Match timeline</h2>
        {liveEvents.map((event) => (
          <div key={event.id} className="timeline-row">
            <span className="min">{event.minute}&apos;</span>
            <span>{event.player_name}</span>
            <span style={styles.badge}>{event.event_type}</span>
          </div>
        ))}
      </div>

      <div style={styles.section}>
        <MomentumChart />
      </div>

      <div style={styles.section}>
        <PassingNetwork matchId={id} />
      </div>

      <div style={styles.section}>
        <PlayerRatings matchId={id} />
      </div>

      <div style={styles.section}>
        <LivePlayerRatings matchId={id} />
      </div>

      <div style={styles.aiWrapper}>
        {aiAnalysis.map((item, index) => (
          <div key={index} style={styles.aiCard}>
            <h2 style={styles.sectionTitle}>{item.title}</h2>
            <p style={styles.aiText}>{item.message}</p>
            <div style={item.level === "high" ? styles.aiTag : styles.warningTag}>
              {item.level === "high" ? "High impact" : "Medium alert"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Stat = ({ title, value }) => (
  <div style={styles.statCard}>
    <p style={styles.statTitle}>{title}</p>
    <h2 style={styles.statValue}>{value}</h2>
  </div>
);

const styles = {
  container: {
    padding: 0,
    color: "inherit",
    minHeight: "min-content",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "40px",
    background: "rgba(15,23,42,0.75)",
    padding: "30px",
    borderRadius: "30px",
    border: "1px solid rgba(255,255,255,0.08)",
  },

  team: {
    fontSize: "clamp(18px, 2.5vw, 32px)",
    fontWeight: "800",
    width: "30%",
    textAlign: "center",
  },

  scoreBox: {
    textAlign: "center",
  },

  score: {
    fontSize: "clamp(36px, 5vw, 56px)",
    fontWeight: "900",
    color: "#22c55e",
  },

  competition: {
    color: "#94a3b8",
    marginTop: "8px",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "35px",
  },

  statCard: {
    background: "rgba(15,23,42,0.7)",
    borderRadius: "24px",
    padding: "24px",
    textAlign: "center",
    border: "1px solid rgba(255,255,255,0.06)",
  },

  statTitle: {
    color: "#94a3b8",
  },

  statValue: {
    fontSize: "32px",
    marginTop: "10px",
  },

  section: {
    background: "rgba(15,23,42,0.75)",
    borderRadius: "30px",
    padding: "30px",
    marginBottom: "35px",
    border: "1px solid rgba(255,255,255,0.06)",
  },

  sectionTitle: {
    fontSize: "clamp(20px, 2.5vw, 30px)",
    marginBottom: "25px",
    fontWeight: "800",
  },

  pitch: {
    position: "relative",
    height: "760px",
    borderRadius: "30px",
    overflow: "hidden",
    background: "linear-gradient(to bottom,#166534,#15803d)",
    boxShadow: "inset 0 0 40px rgba(0,0,0,0.35)",
  },

  pitchLines: {
    position: "absolute",
    inset: 0,
  },

  centerCircle: {
    position: "absolute",
    width: "160px",
    height: "160px",
    border: "4px solid rgba(255,255,255,0.45)",
    borderRadius: "50%",
    top: "50%",
    left: "50%",
    transform: "translate(-50%,-50%)",
  },

  middleLine: {
    position: "absolute",
    width: "4px",
    height: "100%",
    background: "rgba(255,255,255,0.4)",
    left: "50%",
    transform: "translateX(-50%)",
  },

  penaltyTop: {
    position: "absolute",
    width: "280px",
    height: "120px",
    border: "4px solid rgba(255,255,255,0.4)",
    borderTop: "none",
    top: 0,
    left: "50%",
    transform: "translateX(-50%)",
  },

  penaltyBottom: {
    position: "absolute",
    width: "280px",
    height: "120px",
    border: "4px solid rgba(255,255,255,0.4)",
    borderBottom: "none",
    bottom: 0,
    left: "50%",
    transform: "translateX(-50%)",
  },

  lines: {
    position: "absolute",
    inset: 0,
  },

  passLine: {
    stroke: "rgba(255,255,255,0.35)",
    strokeWidth: "5",
    strokeLinecap: "round",
  },

  attackArrows: {
    position: "absolute",
    inset: 0,
  },

  attackLine: {
    stroke: "#22c55e",
    strokeWidth: "7",
    opacity: 0.7,
    fill: "none",
    markerEnd: "url(#arrowhead)",
    strokeLinecap: "round",
  },

  player: {
    position: "absolute",
    transform: "translate(-50%,-50%)",
    background: "linear-gradient(135deg,#22c55e,#15803d)",
    color: "black",
    padding: "12px 20px",
    borderRadius: "30px",
    fontWeight: "800",
    fontSize: "14px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
    border: "2px solid rgba(255,255,255,0.25)",
    backdropFilter: "blur(12px)",
    transition: "0.25s ease",
  },

  badge: {
    marginLeft: "auto",
    background: "rgba(34,197,94,0.15)",
    color: "#22c55e",
    padding: "6px 14px",
    borderRadius: "20px",
    fontWeight: "700",
    fontSize: "12px",
  },

  aiWrapper: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
    gap: "25px",
    marginTop: "10px",
  },

  aiCard: {
    background: "linear-gradient(145deg,#0f172a,#111827)",
    borderRadius: "30px",
    padding: "30px",
    border: "1px solid rgba(255,255,255,0.05)",
  },

  aiText: {
    color: "#cbd5e1",
    lineHeight: 1.8,
    fontSize: "16px",
  },

  aiTag: {
    marginTop: "20px",
    background: "rgba(34,197,94,0.15)",
    color: "#22c55e",
    width: "fit-content",
    padding: "10px 18px",
    borderRadius: "20px",
    fontWeight: "700",
    border: "1px solid rgba(34,197,94,0.25)",
  },

  warningTag: {
    marginTop: "20px",
    background: "rgba(239,68,68,0.12)",
    color: "#ef4444",
    width: "fit-content",
    padding: "10px 18px",
    borderRadius: "20px",
    fontWeight: "700",
    border: "1px solid rgba(239,68,68,0.25)",
  },
};

export default MatchDetails;
