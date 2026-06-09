import React, { useEffect, useState } from "react";
import API from "../api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const PerformanceChart = ({ embedded = false, teamId = 1 }) => {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    API.get("performances/", { params: { team_id: teamId } })
      .then((res) => {
        const rows = res.data || [];
        const formatted = rows.slice(0, 10).map((p, i) => ({
          name: p.player_name ? p.player_name.split(" ").slice(-1)[0] : `M${i + 1}`,
          rating: Number(p.rating) || 0,
        }));
        setData(formatted.reverse());
      })
      .catch(() => setError("Performance trend unavailable"));
  }, [teamId]);

  if (error) {
    return <p className="page-subtitle" style={{ margin: 0 }}>{error}</p>;
  }

  if (data.length === 0) {
    return (
      <p className="page-subtitle" style={{ margin: 0 }}>
        No performance records yet. Seed match data to populate this chart.
      </p>
    );
  }

  const chart = (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
        <YAxis stroke="#94a3b8" domain={[0, 10]} fontSize={11} />
        <Tooltip
          contentStyle={{
            background: "#0f172a",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8,
          }}
        />
        <Line type="monotone" dataKey="rating" stroke="#22c55e" strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );

  if (embedded) return chart;

  return (
    <div style={{ background: "#1e293b", padding: 20, borderRadius: 16 }}>
      <h2 style={{ marginTop: 0 }}>Team performance trend</h2>
      {chart}
    </div>
  );
};

export default PerformanceChart;
