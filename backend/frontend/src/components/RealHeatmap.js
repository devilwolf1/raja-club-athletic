import React, { useEffect, useState } from "react";
import API from "../api";

const RealHeatmap = ({ playerId }) => {

  const [points, setPoints] = useState([]);

  useEffect(() => {

    API.get(
      `analytics/heatmap/${playerId}/`
    )
      .then((res) => {
        setPoints(res.data);
      })
      .catch((err) => console.log(err));

  }, [playerId]);

  return (

    <div style={styles.wrapper}>

      <h2 style={styles.title}>
        🔥 Real Activity Heatmap
      </h2>

      <div style={styles.pitch}>

        {/* CENTER LINE */}
        <div style={styles.middleLine} />

        {/* CENTER CIRCLE */}
        <div style={styles.centerCircle} />

        {points.map((point, index) => (

          <div
            key={index}

            style={{
              ...styles.point,

              left: `${point.x}%`,
              top: `${point.y}%`,
            }}
          />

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

  point: {
    position: "absolute",

    width: "22px",
    height: "22px",

    borderRadius: "50%",

    background:
      "rgba(255,80,80,0.22)",

    transform:
      "translate(-50%,-50%)",

    boxShadow:
      "0 0 25px rgba(255,0,0,0.5)",
  },
};

export default RealHeatmap;