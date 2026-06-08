import React, {
  useEffect,
  useState
} from "react";

import API from "../api";

const AIPlayerRating = ({
  playerId
}) => {

  const [data, setData] =
    useState(null);

  useEffect(() => {

    API.get(
      `ai/player-rating/${playerId}/`
    )
      .then((res) => {
        setData(res.data);
      })
      .catch((err) =>
        console.log(err)
      );

  }, [playerId]);

  if (!data) return null;

  return (

    <div style={styles.card}>

      <h2 style={styles.title}>
        🧠 AI Player Rating
      </h2>

      <div style={styles.rating}>
        {data.rating}
      </div>

      <div style={styles.player}>
        {data.player}
      </div>

    </div>
  );
};

const styles = {

  card: {

    background:
      "linear-gradient(145deg,#0f172a,#111827)",

    borderRadius: "30px",

    padding: "30px",

    textAlign: "center",

    border:
      "1px solid rgba(255,255,255,0.05)",
  },

  title: {

    fontSize: "28px",

    marginBottom: "25px",
  },

  rating: {

    fontSize: "82px",

    fontWeight: "900",

    color: "#22c55e",
  },

  player: {

    marginTop: "15px",

    color: "#94a3b8",

    fontSize: "20px",
  },
};

export default AIPlayerRating;