import React, { useEffect, useState } from "react";
import API from "../api";

const XGMap = ({ matchId }) => {

  const [data, setData] = useState(null);

  useEffect(() => {

    API.get(
      `analytics/xg/${matchId}/`
    )
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => console.log(err));

  }, [matchId]);

  if (!data) return null;

  return (

    <div style={styles.wrapper}>

      <div style={styles.header}>

        <h2 style={styles.title}>
          📈 xG Shot Map
        </h2>

        <div style={styles.totalXg}>
          Total xG: {data.total_xg}
        </div>

      </div>

      <div style={styles.pitch}>

        {/* CENTER LINE */}
        <div style={styles.middleLine} />

        {/* CENTER CIRCLE */}
        <div style={styles.centerCircle} />

        {/* SHOTS */}
        {data.shots.map((shot, index) => (

          <div
            key={index}

            title={`${shot.player} | xG ${shot.xg}`}

            style={{
              ...styles.shot,

              left: `${shot.x}%`,
              top: `${shot.y}%`,

              width:
                `${18 + shot.xg * 45}px`,

              height:
                `${18 + shot.xg * 45}px`,

              background:
                shot.goal
                  ? "#22c55e"
                  : "#ef4444",
            }}
          >

            <span style={styles.xgText}>
              {shot.xg}
            </span>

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

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",

    marginBottom: "25px",
  },

  title: {
    fontSize: "30px",
    fontWeight: "800",
  },

  totalXg: {
    background:
      "rgba(34,197,94,0.12)",

    color: "#22c55e",

    padding: "12px 20px",

    borderRadius: "18px",

    fontWeight: "700",
  },

  pitch: {
    position: "relative",

    height: "760px",

    borderRadius: "30px",

    overflow: "hidden",

    background:
      "linear-gradient(to bottom,#166534,#15803d)",
  },

  middleLine: {
    position: "absolute",

    width: "4px",
    height: "100%",

    background:
      "rgba(255,255,255,0.35)",

    left: "50%",
  },

  centerCircle: {
    position: "absolute",

    width: "160px",
    height: "160px",

    border:
      "4px solid rgba(255,255,255,0.35)",

    borderRadius: "50%",

    top: "50%",
    left: "50%",

    transform:
      "translate(-50%,-50%)",
  },

  shot: {
    position: "absolute",

    transform:
      "translate(-50%,-50%)",

    borderRadius: "50%",

    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    color: "white",

    fontWeight: "800",

    opacity: 0.9,

    boxShadow:
      "0 0 25px rgba(0,0,0,0.4)",
  },

  xgText: {
    fontSize: "12px",
  },
};

export default XGMap;