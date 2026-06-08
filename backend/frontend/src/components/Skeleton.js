import React from "react";

const Skeleton = ({ height = 20, width = "100%" }) => {
  return (
    <div
      style={{
        height,
        width,
        background: "linear-gradient(90deg, #0f172a, #1e293b, #0f172a)",
        backgroundSize: "200% 100%",
        animation: "loading 1.5s infinite",
        borderRadius: 8,
      }}
    />
  );
};

export default Skeleton;