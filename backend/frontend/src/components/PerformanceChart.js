import React, { useEffect, useState } from "react";
import API from "../api";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";

const PerformanceChart = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    API.get("performances/")
      .then(res => {
        const formatted = res.data.slice(0, 6).map((p, i) => ({
          name: `Match ${i + 1}`,
          rating: p.rating,
        }));
        setData(formatted);
      })
      .catch(err => console.log(err));
  }, []);

  return (
    <div style={styles.card}>
      <h2>📈 Team Performance</h2>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid stroke="#1e293b" />
          <XAxis dataKey="name" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="rating"
            stroke="#22c55e"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const styles = {
  card: {
    background: "#1e293b",
    padding: "20px",
    borderRadius: "16px",
  },
};

export default PerformanceChart;