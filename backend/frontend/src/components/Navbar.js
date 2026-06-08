import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { clearSession, getJwtRole } from "../auth";

const navLinkClass = ({ isActive }) =>
  isActive ? "navbar-link navbar-link--active" : "navbar-link";

const Navbar = () => {
  const navigate = useNavigate();
  const role = getJwtRole();

  const logout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="navbar-pro"
    >
      <div>
        <h1 className="navbar-brand-title">Raja CA — first team platform</h1>
        <p className="navbar-brand-sub">Tactics · staff command · president oversight</p>
      </div>

      <nav className="navbar-nav" aria-label="Primary">
        <NavLink className={navLinkClass} to="/" end>
          First team
        </NavLink>
        <NavLink className={navLinkClass} to="/staff">
          Staff
        </NavLink>
        {role === "president" && (
          <NavLink className={navLinkClass} to="/president">
            President
          </NavLink>
        )}
        <NavLink className={navLinkClass} to="/players">
          Squad
        </NavLink>
        <NavLink className={navLinkClass} to="/matches">
          Matches
        </NavLink>
        <NavLink className={navLinkClass} to="/transfers">
          Transfers
        </NavLink>
      </nav>

      <div className="navbar-actions">
        <span className="badge-pill badge-pill--gold" style={{ textTransform: "none", letterSpacing: "0.02em" }}>
          {role}
        </span>
        <input
          type="search"
          placeholder="Search players, matches…"
          className="navbar-search"
          aria-label="Search"
        />
        <button type="button" className="navbar-icon-btn" aria-label="Notifications">
          <span aria-hidden>🔔</span>
        </button>
        <button type="button" className="btn-pro btn-pro--ghost" onClick={logout} style={{ padding: "8px 12px" }}>
          Log out
        </button>
      </div>
    </motion.header>
  );
};

export default Navbar;
