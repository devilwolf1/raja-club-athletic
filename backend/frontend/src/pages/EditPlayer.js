import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link, Navigate } from "react-router-dom";
import API from "../api";
import { getJwtRole } from "../auth";

const EditPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isCoach = getJwtRole() === "coach";

  const [form, setForm] = useState({
    name: "",
    age: "",
  });

  useEffect(() => {
    if (isCoach) return;
    API.get(`players/${id}/`)
      .then((res) => setForm(res.data))
      .catch((err) => console.log(err));
  }, [id, isCoach]);

  if (isCoach) {
    return <Navigate to="/players" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    API.put(`players/${id}/`, form)
      .then(() => navigate("/players"))
      .catch((err) => console.log(err));
  };

  return (
    <div className="dashboard-page">
      <div className="page-toolbar">
        <div>
          <h1 className="page-title-main">Edit player</h1>
          <p className="page-subtitle">Update core roster fields. Extend this form when your API exposes more attributes.</p>
        </div>
        <Link to="/players" className="btn-pro btn-pro--ghost">
          Cancel
        </Link>
      </div>

      <div className="panel form-panel">
        <form onSubmit={handleSubmit} className="form-stack">
          <div>
            <label className="field-label" htmlFor="name">
              Full name
            </label>
            <input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>

          <div>
            <label className="field-label" htmlFor="age">
              Age
            </label>
            <input id="age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-pro btn-pro--primary">
              Save changes
            </button>
            <Link to={`/players/${id}`} className="btn-pro btn-pro--ghost">
              View profile
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPlayer;
