import React from "react";

const data = [
  10, 20, 35, 50, 65,
  58, 70, 82, 76, 60,
  55, 72, 88, 92, 74,
];

const MomentumChart = () => {

  const max = Math.max(...data);

  return (
    <div style={styles.card}>

      <div style={styles.header}>
        📈 Match Momentum
      </div>

      <div style={styles.chart}>

        {data.map((value, index) => (

          <div
            key={index}

            style={{
              ...styles.bar,

              height:
                `${(value / max) * 100}%`,
            }}
          />

        ))}

      </div>

      <div style={styles.footer}>
        Raja dominance progression
      </div>

    </div>
  );
};

const styles = {

  card: {
    background:
      "linear-gradient(145deg,#0f172a,#111827)",

    borderRadius: "30px",

    padding: "28px",

    border:
      "1px solid rgba(255,255,255,0.05)",

    boxShadow:
      "0 20px 40px rgba(0,0,0,0.35)",
  },

  header: {
    fontSize: "28px",
    fontWeight: "800",
    marginBottom: "25px",
  },

  chart: {
    height: "260px",

    display: "flex",

    alignItems: "flex-end",

    gap: "10px",
  },

  bar: {
    flex: 1,

    borderRadius: "14px 14px 0 0",

    background:
      "linear-gradient(to top,#22c55e,#4ade80)",

    transition: "0.3s ease",

    boxShadow:
      "0 10px 20px rgba(34,197,94,0.25)",
  },

  footer: {
    marginTop: "18px",
    color: "#94a3b8",
  },
};

export default MomentumChart;