import React from "react";

const SimulatedBadge = ({ label = "Simulated data" }) => (
  <span className="badge-pill badge-pill--warn" style={{ marginLeft: 8, fontSize: 11 }}>
    {label}
  </span>
);

export default SimulatedBadge;
