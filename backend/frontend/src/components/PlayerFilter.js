import React from "react";

const PlayerFilter = ({ setSearch, setPosition }) => {
  return (
    <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
      <input
        placeholder="Search player..."
        onChange={(e) => setSearch(e.target.value)}
        style={styles.input}
      />

      <select onChange={(e) => setPosition(e.target.value)} style={styles.input}>
        <option value="">All</option>
        <option value="Attacker">Attacker</option>
        <option value="Midfielder">Midfielder</option>
        <option value="Defender">Defender</option>
      </select>
    </div>
  );
};

const styles = {
  input: {
    padding: 10,
    borderRadius: 8,
    border: "none",
    background: "#0f172a",
    color: "white",
  },
};

export default PlayerFilter;