import React, { useEffect, useState } from "react";
import API from "../api";
import SimulatedBadge from "./SimulatedBadge";

const AIInsights = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    API.get("ai/recommendation/")
      .then((res) => {
        const payload = res.data;
        const list = payload.items || payload;
        setItems(Array.isArray(list) ? list : []);
      })
      .catch(() =>
        setItems([
          {
            title: "Pressing intensity",
            message: "Pressing intensity is high. Consider rotation.",
            level: "medium",
          },
        ])
      );
  }, []);

  return (
    <div style={styles.card}>
      <h2>
        AI insights
        <SimulatedBadge />
      </h2>
      {items.map((item, i) => (
        <p key={i} style={{ marginBottom: 8 }}>
          <strong>{item.title}:</strong> {item.message}
        </p>
      ))}
    </div>
  );
};

const styles = {
  card: {
    background: "#1e293b",
    padding: "20px",
    borderRadius: "16px",
    marginTop: "30px",
  },
};

export default AIInsights;
