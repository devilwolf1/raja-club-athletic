import React, { useEffect, useState } from "react";
import API from "../api";
import SimulatedBadge from "./SimulatedBadge";

const PlayerRatings = ({ matchId }) => {

  const [ratings, setRatings] = useState([]);

  useEffect(() => {

    API.get(`ai/player-ratings/${matchId}/`)
      .then((res) => {
        const payload = res.data;
        setRatings(payload.ratings || payload);
      })
      .catch((err) => console.log(err));

  }, [matchId]);

  return (
    <div style={styles.card}>

      <h2 style={styles.title}>
        AI player ratings
        <SimulatedBadge label="Partially simulated" />
      </h2>

      {ratings.map((player, index) => (

        <div
          key={index}
          style={styles.row}
        >

          <div>

            <div style={styles.player}>
              {player.player}
            </div>

            <div style={styles.position}>
              {player.position}
            </div>

          </div>

          <div style={styles.rating}>
            {player.rating}
          </div>

        </div>

      ))}

    </div>
  );
};

const styles = {

  card: {
    background:
      "linear-gradient(145deg,#0f172a,#111827)",

    borderRadius: "30px",

    padding: "30px",

    border:
      "1px solid rgba(255,255,255,0.05)",
  },

  title: {
    fontSize: "28px",
    fontWeight: "800",

    marginBottom: "25px",
  },

  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",

    padding: "18px",

    marginBottom: "15px",

    borderRadius: "18px",

    background:
      "rgba(255,255,255,0.04)",
  },

  player: {
    fontWeight: "700",
    fontSize: "18px",
  },

  position: {
    color: "#94a3b8",
    marginTop: "4px",
  },

  rating: {
    width: "65px",
    height: "65px",

    borderRadius: "50%",

    background:
      "linear-gradient(135deg,#22c55e,#15803d)",

    display: "flex",
    alignItems: "center",
    justifyContent: "center",

    color: "black",

    fontWeight: "900",
    fontSize: "22px",
  },
};

export default PlayerRatings;