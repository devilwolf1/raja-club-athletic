import React, { useEffect, useState } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import API, { getPositions, getTeams } from "../api";
import { getJwtRole } from "../auth";

const AddPlayer = () => {
  const navigate = useNavigate();
  const isCoach = getJwtRole() === "coach";
  const [teams, setTeams] = useState([]);
  const [positions, setPositions] = useState([]);
  const [form, setForm] = useState({
    name: "",
    age: "",
    position: "",
    team: "",
  });
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (isCoach) return;
    Promise.all([getTeams(), getPositions()])
      .then(([tRes, pRes]) => {
        setTeams(tRes.data || []);
        setPositions(pRes.data || []);
        const defaultTeam = (tRes.data || [])[0];
        if (defaultTeam) {
          setForm((f) => ({ ...f, team: String(defaultTeam.id) }));
        }
      })
      .catch(() => {});
  }, [isCoach]);

  if (isCoach) {
    return <Navigate to="/players" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus(null);

    const payload = {
      name: form.name,
      age: Number(form.age) || 20,
      position: form.position ? Number(form.position) : null,
      team: Number(form.team),
    };

    API.post("players/", payload)
      .then(() => {
        setStatus({ type: "ok", message: "Player created successfully." });
        setTimeout(() => navigate("/players"), 800);
      })
      .catch((err) => {
        console.log(err);
        const msg =
          err.response?.status === 403
            ? "Your role cannot register players."
            : "Could not create player. Check required fields.";
        setStatus({ type: "err", message: msg });
      });
  };

  return (
    <div className="dashboard-page">
      <div className="page-toolbar">
        <div>
          <h1 className="page-title-main">Register player</h1>
          <p className="page-subtitle">Add a player to the Raja CA first-team roster.</p>
        </div>
        <Link to="/players" className="btn-pro btn-pro--ghost">
          Back to roster
        </Link>
      </div>

      <div className="panel form-panel">
        {status && (
          <p
            className="page-subtitle"
            style={{
              marginBottom: 16,
              color: status.type === "ok" ? "var(--primary-light)" : "#fecaca",
            }}
          >
            {status.message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div>
            <label className="field-label" htmlFor="p-name">
              Full name
            </label>
            <input
              id="p-name"
              placeholder="e.g. Anas Zniti"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="field-label" htmlFor="p-age">
              Age
            </label>
            <input
              id="p-age"
              type="number"
              placeholder="e.g. 24"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="p-pos">
              Position
            </label>
            <select
              id="p-pos"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
            >
              <option value="">Select position</option>
              {positions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="p-team">
              Squad
            </label>
            <select
              id="p-team"
              value={form.team}
              onChange={(e) => setForm({ ...form, team: e.target.value })}
              required
            >
              <option value="">Select team</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-pro btn-pro--primary">
              Create player
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPlayer;
