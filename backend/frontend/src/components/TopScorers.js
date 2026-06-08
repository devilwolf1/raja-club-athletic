import React, { useEffect, useState } from "react";
import axios from "axios";

function TopScorers() {
  const [data, setData] = useState([]); // ✅ DEFINE data

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get("http://127.0.0.1:8000/api/core/top-scorers/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => setData(res.data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div>
      <h2>🔥 Top Scorers</h2>

      <table style={{ width: "100%", marginTop: 10 }}>
        <thead>
          <tr style={{ textAlign: "left", color: "#9ca3af" }}>
            <th>Player</th>
            <th>Goals</th>
          </tr>
        </thead>

        <tbody>
          {data.map((player, index) => (
            <tr key={index} style={{ borderTop: "1px solid #334155" }}>
              <td>{player.performance__player__name}</td>
              <td>{player.total_goals}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TopScorers;