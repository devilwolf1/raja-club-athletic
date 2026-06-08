import React, { useMemo } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";

import logo from "../assets/logo.png";
import { getJwtRole } from "../auth";

const Sidebar = () => {
  const role = getJwtRole();

  const menu = useMemo(() => {
    const all = [
      { name: "First team", path: "/", icon: "⚽", presidentOnly: false },
      { name: "Staff command", path: "/staff", icon: "🎧", presidentOnly: false },
      { name: "President", path: "/president", icon: "🏛️", presidentOnly: true },
      { name: "Squad", path: "/players", icon: "🧍", presidentOnly: false },
      { name: "Matches", path: "/matches", icon: "📅", presidentOnly: false },
      { name: "Transfers", path: "/transfers", icon: "💰", presidentOnly: false },
    ];
    return all.filter((item) => !item.presidentOnly || role === "president");
  }, [role]);

  return (
    <motion.aside
      initial={{ x: -28, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="sidebar-pro"
    >
      <div>
        <div className="sidebar-logo-wrap">
          <img src={logo} alt="Raja Club Athletic" className="sidebar-logo" />
          <div className="sidebar-header-text">
            <h2 className="sidebar-club">RAJA CA</h2>
            <p className="sidebar-tag">FIRST TEAM</p>
          </div>
        </div>

        <nav className="sidebar-menu" aria-label="Sidebar">
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `sidebar-link${isActive ? " sidebar-link--active" : ""}`
              }
            >
              <span className="sidebar-icon" aria-hidden>
                {item.icon}
              </span>
              <span className="sidebar-label">{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <footer className="sidebar-footer">Raja Club Athletic — first team platform</footer>
    </motion.aside>
  );
};

export default Sidebar;
