import React, { useEffect, useState } from "react";
import API from "../api";
import SimulatedBadge from "./SimulatedBadge";

const AIInsights = ({ embedded = false }) => {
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
            message: "Monitor midfield compactness during high pressing phases.",
            level: "medium",
          },
        ])
      );
  }, []);

  const content = (
    <>
      {!embedded && (
        <h2 style={{ marginTop: 0 }}>
          AI insights
          <SimulatedBadge />
        </h2>
      )}
      {embedded && (
        <p className="page-subtitle" style={{ margin: "0 0 12px", fontSize: 12 }}>
          Simulated tactical prompts — connect live match model for production.
        </p>
      )}
      <ul className="dashboard-insights-list">
        {items.map((item, i) => (
          <li key={i}>
            <strong>{item.title}</strong>
            <span>{item.message}</span>
          </li>
        ))}
      </ul>
    </>
  );

  if (embedded) return content;

  return <div style={{ background: "#1e293b", padding: 20, borderRadius: 16 }}>{content}</div>;
};

export default AIInsights;
