import React, { useEffect, useState } from "react";
import API from "../api";

function TopScorers({ embedded = false, teamId = 1 }) {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("top-scorers/", { params: { team_id: teamId } })
      .then((res) => setData(res.data || []))
      .catch(() => setError("Top scorers unavailable"));
  }, [teamId]);

  if (error) {
    return <p className="page-subtitle" style={{ margin: 0 }}>{error}</p>;
  }

  if (data.length === 0) {
    return (
      <p className="page-subtitle" style={{ margin: 0 }}>
        No goal data yet.
      </p>
    );
  }

  const table = (
    <table className="dashboard-table">
      <thead>
        <tr>
          <th>Player</th>
          <th>Goals</th>
          <th>Assists</th>
        </tr>
      </thead>
      <tbody>
        {data.map((player) => (
          <tr key={player.player_id}>
            <td>{player.performance__player__name}</td>
            <td>{player.total_goals}</td>
            <td>{player.assists ?? "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  if (embedded) return table;

  return (
    <div>
      <h2>Top scorers</h2>
      {table}
    </div>
  );
}

export default TopScorers;
