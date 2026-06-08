import React, { useEffect, useState } from "react";
import API from "../api";
import PlayerCard from "./PlayerCard";
import PlayerFilter from "./PlayerFilter";
import PlayerComparison from "./PlayerComparison";

const ScoutingDashboard = () => {
  const [players, setPlayers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState("");
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    API.get("players/")
      .then((res) => {
        setPlayers(res.data);
        setFiltered(res.data);
      })
      .catch(console.log);
  }, []);

  // 🔍 filter logic
  useEffect(() => {
    let result = players;

    if (search) {
      result = result.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (position) {
      result = result.filter((p) => p.position === position);
    }

    setFiltered(result);
  }, [search, position, players]);

  const handleSelect = (player) => {
    if (selected.length < 2) {
      setSelected([...selected, player]);
    }
  };

  return (
    <div>
      <h1>🧠 Scouting Dashboard</h1>

      <PlayerFilter setSearch={setSearch} setPosition={setPosition} />

      {/* 🔥 PLAYER GRID */}
      <div style={styles.grid}>
        {filtered.map((p) => (
          <PlayerCard key={p.id} player={p} onSelect={handleSelect} />
        ))}
      </div>

      {/* ⚔️ COMPARISON */}
      {selected.length === 2 && (
        <div style={{ marginTop: 50 }}>
          <PlayerComparison playerA={selected[0]} playerB={selected[1]} />
        </div>
      )}
    </div>
  );
};

const styles = {
  grid: {
    display: "flex",
    flexWrap: "wrap",
    gap: 20,
  },
};

export default ScoutingDashboard;