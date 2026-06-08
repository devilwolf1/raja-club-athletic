import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="dashboard-page">
    <div className="panel panel--tight" style={{ textAlign: "center", padding: 48 }}>
      <h1 className="page-title-main">Page not found</h1>
      <p className="page-subtitle">This route does not exist in Raja CA platform.</p>
      <Link to="/" className="btn-pro btn-pro--primary" style={{ marginTop: 24, display: "inline-block" }}>
        Back to dashboard
      </Link>
    </div>
  </div>
);

export default NotFound;
