import React, { useState } from "react";
import { createDecision } from "../api";

/**
 * Queues an AI verdict for president / sporting director approval.
 */
const CreateDecisionButton = ({
  title,
  description,
  category = "ai_recommendation",
  meta = {},
  className = "btn-pro btn-pro--ghost",
  label = "Send to decision queue",
}) => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (!title?.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      await createDecision({
        title: title.trim(),
        description: description || "",
        category,
        status: "pending",
        meta,
      });
      setStatus("Queued for president approval.");
    } catch (e) {
      const detail = e.response?.data?.detail;
      setStatus(detail || "Could not create decision — staff or president login required.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="decision-queue-actions">
      <button type="button" className={className} onClick={handleClick} disabled={loading}>
        {loading ? "Queuing…" : label}
      </button>
      {status && (
        <p className="page-subtitle" style={{ margin: "8px 0 0", fontSize: 12 }}>
          {status}
        </p>
      )}
    </div>
  );
};

export default CreateDecisionButton;
