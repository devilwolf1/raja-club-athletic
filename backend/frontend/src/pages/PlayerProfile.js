import React, { useEffect, useState } from "react";
import API from "../api";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import PlayerHireAdvisor from "../components/PlayerHireAdvisor";
import { getJwtRole } from "../auth";

const PlayerProfile = () => {
  const { id } = useParams();
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    API.get(`players/${id}/`)
      .then((res) => setPlayer(res.data))
      .catch((err) => console.log(err));
  }, [id]);

  if (!player) {
    return (
      <div className="dashboard-page">
        <div className="loading-screen">Loading player…</div>
      </div>
    );
  }

  return (
    <motion.div className="dashboard-page">
      <div className="page-toolbar">
        <div>
          <h1 className="page-title-main">{player.name}</h1>
          <p className="page-subtitle">
            {player.position_name || "Position"} — AI hire/retention analysis for staff (sign, renew, or release).
          </p>
        </div>
        <div className="btn-row">
          {getJwtRole() !== "coach" && (
            <Link to={`/players/edit/${id}`} className="btn-pro btn-pro--primary">
              Edit profile
            </Link>
          )}
          <Link to="/players" className="btn-pro btn-pro--ghost">
            Back to roster
          </Link>
        </div>
      </div>

      <motion.div className="panel">
        <h2 className="panel-title">Key data</h2>
        <div className="stat-grid-inline">
          <div className="stat-chip">
            <span>Age</span>
            <strong>{player.age}</strong>
          </div>
          <div className="stat-chip">
            <span>Position</span>
            <strong>{player.position_name || "—"}</strong>
          </div>
          <div className="stat-chip">
            <span>Market value</span>
            <strong>{player.market_value}</strong>
          </div>
          <div className="stat-chip">
            <span>Rating</span>
            <strong>{player.rating}</strong>
          </div>
        </div>
      </motion.div>

      <PlayerHireAdvisor playerId={Number(id)} showForm={false} teamId={1} />
    </motion.div>
  );
};

export default PlayerProfile;
