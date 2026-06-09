import React from "react";
import { motion } from "framer-motion";

const Heatmap = ({ embedded = false }) => {
  const points = [
    { x: "20%", y: "30%", size: 120, color: "#22c55e" },
    { x: "35%", y: "50%", size: 140, color: "#16a34a" },
    { x: "55%", y: "40%", size: 110, color: "#84cc16" },
    { x: "70%", y: "60%", size: 160, color: "#22c55e" },
    { x: "80%", y: "30%", size: 100, color: "#4ade80" },
    { x: "45%", y: "70%", size: 150, color: "#16a34a" },
  ];

  return (
    <div style={embedded ? undefined : styles.wrapper}>
      {!embedded && (
        <div style={styles.header}>
          <h2 style={styles.title}>Match heatmap</h2>
          <div style={styles.live}>Simulated</div>
        </div>
      )}
      {embedded && (
        <p className="page-subtitle" style={{ margin: "0 0 12px", fontSize: 12 }}>
          Simulated activity zones — replace with GPS / tracking data when integrated.
        </p>
      )}

      <div style={{ ...styles.pitch, height: embedded ? 320 : 500 }}>
        {/* FIELD LINES */}
        <div style={styles.centerLine}></div>
        <div style={styles.centerCircle}></div>

        <div style={styles.goalTop}></div>
        <div style={styles.goalBottom}></div>

        {/* HEAT ZONES */}
        {points.map((p, index) => (
          <motion.div
            key={index}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.9, 0.5],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: index * 0.3,
            }}
            style={{
              ...styles.heat,
              left: p.x,
              top: p.y,
              width: p.size,
              height: p.size,
              background: p.color,
            }}
          />
        ))}
      </div>

      <div style={styles.legend}>
        <div style={styles.legendItem}>
          <div
            style={{
              ...styles.legendColor,
              background: "#4ade80",
            }}
          ></div>
          Low Activity
        </div>

        <div style={styles.legendItem}>
          <div
            style={{
              ...styles.legendColor,
              background: "#22c55e",
            }}
          ></div>
          Medium Activity
        </div>

        <div style={styles.legendItem}>
          <div
            style={{
              ...styles.legendColor,
              background: "#16a34a",
            }}
          ></div>
          High Activity
        </div>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    background: "linear-gradient(145deg,#0f172a,#1e293b)",
    borderRadius: "28px",
    padding: "24px",
    color: "white",
    boxShadow: "0 15px 40px rgba(0,0,0,0.4)",
    overflow: "hidden",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  title: {
    fontSize: "28px",
    fontWeight: "bold",
  },

  live: {
    background: "#22c55e",
    color: "black",
    padding: "8px 14px",
    borderRadius: "12px",
    fontWeight: "bold",
    fontSize: "13px",
  },

  pitch: {
    position: "relative",
    width: "100%",
    height: "500px",
    borderRadius: "24px",
    overflow: "hidden",
    background:
      "linear-gradient(to bottom,#15803d,#166534)",
    border: "4px solid rgba(255,255,255,0.1)",
  },

  centerLine: {
    position: "absolute",
    left: "50%",
    top: 0,
    width: "3px",
    height: "100%",
    background: "rgba(255,255,255,0.3)",
    transform: "translateX(-50%)",
  },

  centerCircle: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: "150px",
    height: "150px",
    borderRadius: "50%",
    border: "3px solid rgba(255,255,255,0.4)",
    transform: "translate(-50%, -50%)",
  },

  goalTop: {
    position: "absolute",
    top: 0,
    left: "35%",
    width: "30%",
    height: "70px",
    border: "3px solid rgba(255,255,255,0.3)",
    borderTop: "none",
  },

  goalBottom: {
    position: "absolute",
    bottom: 0,
    left: "35%",
    width: "30%",
    height: "70px",
    border: "3px solid rgba(255,255,255,0.3)",
    borderBottom: "none",
  },

  heat: {
    position: "absolute",
    borderRadius: "50%",
    filter: "blur(35px)",
    opacity: 0.7,
    transform: "translate(-50%, -50%)",
  },

  legend: {
    display: "flex",
    justifyContent: "center",
    gap: "30px",
    marginTop: "20px",
    flexWrap: "wrap",
  },

  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#cbd5e1",
  },

  legendColor: {
    width: "20px",
    height: "20px",
    borderRadius: "50%",
  },
};

export default Heatmap;