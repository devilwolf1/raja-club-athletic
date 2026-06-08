import React, {
  useState
} from "react";

import API from "../api";
import SimulatedBadge from "./SimulatedBadge";
import useLiveRefresh from "../hooks/useLiveRefresh";

const LivePlayerRatings = ({
  matchId
}) => {

  const [players, setPlayers] =
    useState([]);

  useLiveRefresh(() => {

    API.get(
      `live-player-ratings/${matchId}/`
    )
      .then((res) => {
        const payload = res.data;
        setPlayers(payload.players || payload);
      })
      .catch((err) =>
        console.log(err)
      );

  }, 30000, [matchId]);

  return (

    <div style={styles.container}>

      <h2 style={styles.title}>
        Live player ratings
        <SimulatedBadge />
      </h2>

      <div style={styles.grid}>

        {players.map((player) => (

          <div
            key={player.id}
            style={styles.card}
          >

            <div style={styles.header}>

              <h3>
                {player.name}
              </h3>

              <div style={{
                ...styles.rating,

                background:
                  player.rating >= 8
                    ? "#22c55e"
                    : player.rating >= 7
                    ? "#eab308"
                    : "#ef4444"
              }}>

                {player.rating}

              </div>

            </div>

            <p>
              {player.position}
            </p>

            <div style={styles.stats}>

              <span>
                🎯 {player.passes}
              </span>

              <span>
                ⚽ {player.shots}
              </span>

              <span>
                xG {player.xg}
              </span>

              <span>
                🔥 {player.pressures}
              </span>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
};

const styles = {

  container: {

    background:
      "linear-gradient(145deg,#0f172a,#111827)",

    borderRadius: "30px",

    padding: "30px",

    marginTop: "30px",
  },

  title: {

    fontSize: "30px",

    fontWeight: "800",

    marginBottom: "25px",
  },

  grid: {

    display: "grid",

    gridTemplateColumns:
      "repeat(auto-fit,minmax(240px,1fr))",

    gap: "20px",
  },

  card: {

    background:
      "rgba(255,255,255,0.03)",

    borderRadius: "20px",

    padding: "20px",

    border:
      "1px solid rgba(255,255,255,0.05)",
  },

  header: {

    display: "flex",

    justifyContent:
      "space-between",

    alignItems: "center",
  },

  rating: {

    color: "black",

    fontWeight: "800",

    padding: "8px 14px",

    borderRadius: "14px",
  },

  stats: {

    marginTop: "15px",

    display: "flex",

    flexDirection: "column",

    gap: "8px",

    color: "#cbd5e1",
  },
};

export default LivePlayerRatings;