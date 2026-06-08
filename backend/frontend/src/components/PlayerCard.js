import { motion } from "framer-motion";

const PlayerCard = ({ player, onSelect }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.07 }}
      style={styles.card}
      onClick={() => onSelect(player)}
      className="card"
    >
      <div style={styles.badge}></div>

      <img
        src={player.photo || "https://via.placeholder.com/100"}
        alt="player"
        style={styles.image}
      />

      <h3>{player.name}</h3>
      <p style={{ color: "#94a3b8" }}>{player.position_name}</p>

      <div style={styles.stats}>
        <span>⚽ {player.goals || 0}</span>
        <span>⭐ {player.rating || 0}</span>
      </div>
    </motion.div>
  );
};

const styles = {
  card: {
    textAlign: "center",
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: -10,
    right: -10,
    background: "#22c55e",
    width: 20,
    height: 20,
    borderRadius: "50%",
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: "50%",
    marginBottom: 10,
    border: "2px solid #22c55e",
  },
  stats: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: 10,
  },
};

export default PlayerCard;