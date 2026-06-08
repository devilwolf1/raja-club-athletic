import React, { useEffect, useState } from "react";
import API from "../api";

const TacticalMetrics = ({ matchId }) => {

  const [metrics, setMetrics] =
    useState(null);

  useEffect(() => {

    API.get(
      `analytics/tactical-metrics/${matchId}/`
    )
      .then((res) => {
        setMetrics(res.data);
      })
      .catch((err) => console.log(err));

  }, [matchId]);

  if (!metrics) return null;

  const cards = [

    {
      label: "Total Passes",
      value: metrics.total_passes,
    },

    {
      label: "Progressive Passes",
      value: metrics.progressive_passes,
    },

    {
      label: "Key Passes",
      value: metrics.key_passes,
    },

    {
      label: "PPDA",
      value: metrics.ppda,
    },

    {
      label: "Field Tilt",
      value: metrics.field_tilt,
    },

    {
      label: "Possession %",
      value: metrics.possession_score,
    },

    {
      label: "Total xG",
      value: metrics.total_xg,
    },
  ];

  return (

    <div style={styles.wrapper}>

      <h2 style={styles.title}>
        📊 Tactical Metrics
      </h2>

      <div style={styles.grid}>

        {cards.map((card, index) => (

          <div
            key={index}
            style={styles.card}
          >

            <div style={styles.label}>
              {card.label}
            </div>

            <div style={styles.value}>
              {card.value}
            </div>

          </div>

        ))}

      </div>

    </div>
  );
};

const styles = {

  wrapper: {
    background:
      "linear-gradient(145deg,#0f172a,#111827)",

    borderRadius: "30px",

    padding: "30px",

    border:
      "1px solid rgba(255,255,255,0.05)",
  },

  title: {
    fontSize: "30px",
    fontWeight: "800",

    marginBottom: "25px",
  },

  grid: {
    display: "grid",

    gridTemplateColumns:
      "repeat(auto-fit,minmax(220px,1fr))",

    gap: "20px",
  },

  card: {
    background:
      "rgba(255,255,255,0.04)",

    borderRadius: "22px",

    padding: "25px",

    textAlign: "center",
  },

  label: {
    color: "#94a3b8",

    marginBottom: "12px",
  },

  value: {
    fontSize: "34px",
    fontWeight: "900",

    color: "#22c55e",
  },
};

export default TacticalMetrics;