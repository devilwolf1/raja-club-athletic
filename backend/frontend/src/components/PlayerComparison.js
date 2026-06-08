import React, { useEffect, useState } from "react";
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
import { motion } from "framer-motion";

const PlayerComparison = () => {
  const [players, setPlayers] = useState([]);
  const [p1, setP1] = useState(null);
  const [p2, setP2] = useState(null);

  useEffect(() => {
    API.get("players/")
      .then((res) => {
        setPlayers(res.data);

        if (res.data.length >= 2) {
          setP1(res.data[0]);
          setP2(res.data[1]);
        }
      })
      .catch((err) => console.log(err));
  }, []);

  if (players.length < 2) {
    return (
      <div style={styles.empty}>
        Add at least 2 players in admin panel
      </div>
    );
  }

  const data = [
    {
      stat: "Goals",
      A: p1?.goals || 7,
      B: p2?.goals || 5,
    },
    {
      stat: "xG",
      A: p1?.xg || 8,
      B: p2?.xg || 6,
    },
    {
      stat: "Rating",
      A: p1?.rating || 9,
      B: p2?.rating || 7,
    },
    {
      stat: "Pressing",
      A: p1?.pressures || 6,
      B: p2?.pressures || 8,
    },
    {
      stat: "Passing",
      A: p1?.passing || 8,
      B: p2?.passing || 7,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={styles.card}
    >
      <div style={styles.header}>
        <h2 style={styles.title}>🆚 Player Comparison</h2>

        <div style={styles.selects}>
          <select
            style={styles.select}
            onChange={(e) => setP1(players[e.target.value])}
          >
            {players.map((p, i) => (
              <option key={p.id} value={i}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            style={styles.select}
            onChange={(e) => setP2(players[e.target.value])}
          >
            {players.map((p, i) => (
              <option key={p.id} value={i}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={styles.playersRow}>
        <motion.div whileHover={{ scale: 1.05 }} style={styles.playerCard}>
          <div style={styles.avatar}>{p1.name[0]}</div>
          <h3>{p1.name}</h3>
          <p>{p1.position_name}</p>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05 }} style={styles.playerCard}>
          <div style={styles.avatarBlue}>{p2.name[0]}</div>
          <h3>{p2.name}</h3>
          <p>{p2.position_name}</p>
        </motion.div>
      </div>

      <div style={{ width: "100%", height: 400 }}>
        <ResponsiveContainer>
          <RadarChart data={data}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey="stat" stroke="#cbd5e1" />
            <PolarRadiusAxis stroke="#64748b" />

            <Radar
              name={p1.name}
              dataKey="A"
              stroke="#22c55e"
              fill="#22c55e"
              fillOpacity={0.4}
            />

            <Radar
              name={p2.name}
              dataKey="B"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.4}
            />

            <Legend />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

const styles = {
  card: {
    background: "linear-gradient(145deg,#0f172a,#1e293b)",
    borderRadius: "24px",
    padding: "24px",
    color: "white",
    boxShadow: "0 10px 40px rgba(0,0,0,0.4)",
  },
  title: {
    margin: 0,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
    flexWrap: "wrap",
    gap: "10px",
  },
  selects: {
    display: "flex",
    gap: "10px",
  },
  select: {
    padding: "10px 14px",
    borderRadius: "12px",
    border: "none",
    background: "#111827",
    color: "white",
    fontWeight: "bold",
  },
  playersRow: {
    display: "flex",
    justifyContent: "space-around",
    marginBottom: "20px",
    flexWrap: "wrap",
    gap: "20px",
  },
  playerCard: {
    background: "rgba(255,255,255,0.05)",
    padding: "18px",
    borderRadius: "20px",
    textAlign: "center",
    width: "200px",
    backdropFilter: "blur(10px)",
  },
  avatar: {
    width: "70px",
    height: "70px",
    borderRadius: "50%",
    background: "#22c55e",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    margin: "0 auto 10px",
    fontWeight: "bold",
    color: "black",
  },
  avatarBlue: {
    width: "70px",
    height: "70px",
    borderRadius: "50%",
    background: "#3b82f6",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "28px",
    margin: "0 auto 10px",
    fontWeight: "bold",
    color: "white",
  },
  empty: {
    color: "white",
    padding: "20px",
  },
};

export default PlayerComparison;