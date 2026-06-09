import React, { useEffect, useState } from "react";
import { getPlayers } from "../api";
import API from "../api";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getJwtRole } from "../auth";

const Players = () => {
  const [players, setPlayers] = useState([]);
  const navigate = useNavigate();
  const canMutate = getJwtRole() !== "coach";

  useEffect(() => {
    getPlayers()
      .then((res) => setPlayers(res.data))
      .catch((err) => console.log(err));
  }, []);

  const handleDelete = (id) => {
    if (!canMutate) return;
    if (!window.confirm("Delete this player?")) return;

    API.delete(`players/${id}/`)
      .then(() => {
        setPlayers((prev) => prev.filter((p) => p.id !== id));
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          alert("Coaches cannot delete players.");
        }
        console.log(err);
      });
  };

  return (
    <div className="dashboard-page">
      <div className="page-toolbar">
        <div>
          <h1 className="page-title-main">First team squad</h1>
          <p className="page-subtitle">
            Professional roster for Raja CA — profiles, edits, and registrations for the senior group.
          </p>
        </div>
        {canMutate && (
          <div className="btn-row">
            <Link to="/players/new" className="btn-pro btn-pro--primary">
              + Add player
            </Link>
          </div>
        )}
      </div>

      <div className="card-grid card-grid--players">
        {players.map((player, index) => (
          <motion.div
            key={player.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className="player-tile"
          >
            <h3>{player.name}</h3>
            <p className="meta">{player.position_name || "Position —"}</p>
            <div className="btn-row" style={{ justifyContent: "center" }}>
              <Link className="btn-pro btn-pro--ghost" to={`/players/${player.id}`}>
                Profile
              </Link>
              {canMutate && (
                <button
                  type="button"
                  className="btn-pro btn-pro--ghost"
                  onClick={() => navigate(`/players/edit/${player.id}`)}
                >
                  Edit
                </button>
              )}
              {canMutate && (
                <button
                  type="button"
                  className="btn-pro btn-pro--danger"
                  onClick={() => handleDelete(player.id)}
                >
                  Delete
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {players.length === 0 && (
        <div className="panel panel--tight">
          <p className="page-subtitle" style={{ margin: 0 }}>
            No players loaded yet. Confirm the API is running and try again, or add your first player.
          </p>
          {canMutate && (
            <div className="btn-row" style={{ marginTop: 14 }}>
              <Link to="/players/new" className="btn-pro btn-pro--primary">
                Add player
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Players;
