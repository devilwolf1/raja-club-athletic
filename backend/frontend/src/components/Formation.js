import React, { useEffect, useRef, useState } from "react";
import API from "../api";
import Draggable from "react-draggable";
import { motion } from "framer-motion";

const Formation = () => {
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    API.get("formation/1/")
      .then((res) => setPlayers(res.data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={styles.wrapper}
    >
      <div style={styles.topBar}>
        <h2>⚽ Tactical Board</h2>

        <button style={styles.saveBtn}>
          Save Tactics
        </button>
      </div>

      <div style={styles.pitch}>
        <div style={styles.centerCircle}></div>
        <div style={styles.centerLine}></div>

        {players.map((p) => (
          <PlayerItem key={p.id} player={p} />
        ))}
      </div>
    </motion.div>
  );
};

const PlayerItem = ({ player }) => {
  const nodeRef = useRef(null);

  return (
    <Draggable nodeRef={nodeRef} bounds="parent">
      <div
        ref={nodeRef}
        style={{
          ...styles.player,
          top: player.top,
          left: player.left,
        }}
      >
        <motion.div
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          style={styles.playerInner}
        >
          <div style={styles.playerAvatar}>
            {player.name[0]}
          </div>

          <div style={styles.playerInfo}>
            <strong>{player.name}</strong>
            <span>OVR 84</span>
          </div>
        </motion.div>
      </div>
    </Draggable>
  );
};

const styles = {
  wrapper: {
    background: "linear-gradient(145deg,#0f172a,#1e293b)",
    padding: "24px",
    borderRadius: "24px",
    color: "white",
    boxShadow: "0 10px 40px rgba(0,0,0,0.4)",
  },

  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  saveBtn: {
    background: "#22c55e",
    border: "none",
    borderRadius: "12px",
    padding: "10px 18px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  pitch: {
    position: "relative",
    width: "100%",
    height: "700px",
    borderRadius: "24px",
    overflow: "hidden",
    background: "linear-gradient(to bottom,#15803d,#166534)",
    border: "4px solid rgba(255,255,255,0.1)",
  },

  centerCircle: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "140px",
    height: "140px",
    border: "3px solid rgba(255,255,255,0.5)",
    borderRadius: "50%",
  },

  centerLine: {
    position: "absolute",
    left: "50%",
    top: 0,
    width: "3px",
    height: "100%",
    background: "rgba(255,255,255,0.4)",
  },

  player: {
    position: "absolute",
    transform: "translate(-50%, -50%)",
  },

  playerInner: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "rgba(15,23,42,0.95)",
    border: "2px solid rgba(255,255,255,0.1)",
    borderRadius: "18px",
    padding: "10px 14px",
    cursor: "grab",
    backdropFilter: "blur(12px)",
    boxShadow: "0 6px 25px rgba(0,0,0,0.35)",
  },

  playerAvatar: {
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    background: "#22c55e",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    color: "black",
  },

  playerInfo: {
    display: "flex",
    flexDirection: "column",
    fontSize: "13px",
  },
};

export default Formation;