import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { isAuthenticated } from "../auth";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const ProtectedShell = () => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="app-main">
        <Navbar />

        <div className="app-main-scroll">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default ProtectedShell;
