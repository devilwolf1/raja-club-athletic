import React, { useEffect, useState } from "react";
import API from "../api";

const positions = {

  "GK": { x: 500, y: 680 },

  "RB": { x: 780, y: 540 },
  "CB": { x: 600, y: 560 },
  "LB": { x: 220, y: 540 },

  "CDM": { x: 500, y: 470 },

  "CM": { x: 380, y: 390 },
  "CAM": { x: 620, y: 390 },

  "RW": { x: 820, y: 230 },
  "LW": { x: 180, y: 230 },

  "ST": { x: 500, y: 180 },
};

const PassingNetwork = ({ matchId }) => {

  const [data, setData] = useState([]);

  useEffect(() => {

    API.get(
      `analytics/passing-network/${matchId}/`
    )
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => console.log(err));

  }, [matchId]);

  return (

    <div style={styles.wrapper}>

      <h2 style={styles.title}>
        ⚽ Passing Network
      </h2>

      <div style={styles.pitch}>

        {/* CENTER LINE */}
        <div style={styles.middleLine} />

        {/* CENTER CIRCLE */}
        <div style={styles.centerCircle} />

        <svg
          style={styles.svg}
          viewBox="0 0 1000 760"
        >

          {/* CONNECTIONS */}
          {data.map((player, index) => {

            const pos =
              positions[player.position];

            if (!pos) return null;

            return (

              <g key={index}>

                {/* PLAYER NODE */}
                <circle
                  cx={pos.x}
                  cy={pos.y}

                  r={
                    18 +
                    player.passes * 0.15
                  }

                  fill="#22c55e"

                  opacity="0.9"
                />

                {/* LABEL */}
                <text
                  x={pos.x}
                  y={pos.y + 45}

                  fill="white"

                  fontSize="16"

                  textAnchor="middle"
                >
                  {player.player}
                </text>

              </g>
            );
          })}

        </svg>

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

  svg: {
    position: "absolute",
    inset: 0,
  },

  middleLine: {
    position: "absolute",

    width: "4px",
    height: "100%",

    background:
      "rgba(255,255,255,0.4)",

    left: "50%",

    transform:
      "translateX(-50%)",
  },

  centerCircle: {
    position: "absolute",

    width: "160px",
    height: "160px",

    border:
      "4px solid rgba(255,255,255,0.45)",

    borderRadius: "50%",

    top: "50%",
    left: "50%",

    transform:
      "translate(-50%,-50%)",
  },
};

export default PassingNetwork;