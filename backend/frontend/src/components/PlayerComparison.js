import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

const PlayerComparison = ({ embedded = false }) => {
  const [players, setPlayers] = useState([]);
  const [p1, setP1] = useState(null);
  const [p2, setP2] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("players/")
      .then((res) => {
        const list = res.data || [];
        setPlayers(list);
        if (list.length >= 2) {
          setP1(list[0]);
          setP2(list[1]);
        }
      })
      .catch(() => setPlayers([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="page-subtitle">Loading squad…</p>;
  }

  if (players.length < 2) {
    return (
      <p className="page-subtitle" style={{ margin: 0 }}>
        Need at least 2 players for comparison.{" "}
        <Link to="/players">View squad</Link>
      </p>
    );
  }

  if (!p1 || !p2) {
    return <p className="page-subtitle">Select two players to compare.</p>;
  }

  const scaleRating = (r) => Math.min(10, Number(r) || 0);
  const scaleValue = (v) => Math.min(10, (Number(v) || 0) / 500_000);

  const chartData = [
    { stat: "Goals", A: p1.goals || 0, B: p2.goals || 0 },
    { stat: "Assists", A: p1.assists || 0, B: p2.assists || 0 },
    { stat: "xG", A: Number(p1.xg) || 0, B: Number(p2.xg) || 0 },
    { stat: "Rating", A: scaleRating(p1.rating), B: scaleRating(p2.rating) },
    { stat: "Value", A: scaleValue(p1.market_value), B: scaleValue(p2.market_value) },
  ];

  const wrapperStyle = embedded
    ? undefined
    : {
        background: "linear-gradient(145deg,#0f172a,#1e293b)",
        borderRadius: "24px",
        padding: "24px",
        color: "white",
      };

  return (
    <div style={wrapperStyle}>
      <div className="player-comparison__header">
        <div className="player-comparison__selects">
          <select
            className="player-comparison__select"
            value={p1.id}
            onChange={(e) => setP1(players.find((p) => p.id === Number(e.target.value)))}
          >
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            className="player-comparison__select"
            value={p2.id}
            onChange={(e) => setP2(players.find((p) => p.id === Number(e.target.value)))}
          >
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="player-comparison__players">
        <div className="player-comparison__chip">
          <span className="player-comparison__avatar player-comparison__avatar--a">{p1.name[0]}</span>
          <div>
            <strong>{p1.name}</strong>
            <p className="page-subtitle" style={{ margin: 0, fontSize: 12 }}>
              {p1.position_name || "—"}
            </p>
          </div>
        </div>
        <div className="player-comparison__chip">
          <span className="player-comparison__avatar player-comparison__avatar--b">{p2.name[0]}</span>
          <div>
            <strong>{p2.name}</strong>
            <p className="page-subtitle" style={{ margin: 0, fontSize: 12 }}>
              {p2.position_name || "—"}
            </p>
          </div>
        </div>
      </div>

      <div style={{ width: "100%", height: 340 }}>
        <ResponsiveContainer>
          <RadarChart data={chartData}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey="stat" stroke="#94a3b8" fontSize={11} />
            <PolarRadiusAxis stroke="#64748b" />
            <Radar name={p1.name} dataKey="A" stroke="#22c55e" fill="#22c55e" fillOpacity={0.35} />
            <Radar name={p2.name} dataKey="B" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.35} />
            <Legend />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PlayerComparison;
