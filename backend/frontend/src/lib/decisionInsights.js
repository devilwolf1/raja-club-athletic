/** Map backend AI decision payloads → ClubAIAdvisor insight cards */

export function mapStaffEvaluationToInsights(evaluation) {
  if (!evaluation) return [];

  const decisionTone =
    evaluation.decision === "retain_staff"
      ? "ok"
      : evaluation.decision === "open_staff_recruitment"
      ? "risk"
      : evaluation.decision === "monitor_first"
      ? "warn"
      : "warn";

  const decisionLabel = {
    retain_staff: "Keep current coaching staff",
    retain_with_support: "Keep staff + add support",
    probation_and_recruit: "KPI review + recruit help",
    open_staff_recruitment: "Open staff recruitment",
    monitor_first: "Wait — need more data",
  }[evaluation.decision] || evaluation.decision;

  const recruitLabel = {
    none: "No recruitment needed",
    targeted_support: "Targeted specialist hire",
    specialist_support: "Specialist support required",
    senior_staff_review: "Senior staff review / hire",
    insufficient_data: "Collect data before deciding",
  }[evaluation.recruitment_need] || evaluation.recruitment_need;

  const items = [
    {
      id: "staff-verdict",
      title: `President verdict: ${decisionLabel}`,
      body: `${evaluation.recommendation} Overall staff score: ${evaluation.overall_score}/100 (${evaluation.grade}). Recruitment: ${recruitLabel}.`,
      tone: decisionTone,
      confidence: evaluation.confidence,
      tags: ["President", "Coaching staff"],
    },
  ];

  (evaluation.signals || []).forEach((signal, i) => {
    items.push({
      id: `signal-${i}`,
      title: signal.title,
      body: `${signal.detail}${signal.score != null ? ` Score: ${signal.score}/100 (${signal.status}).` : ""}`,
      tone: signal.tone || "warn",
      confidence: evaluation.confidence,
      tags: [signal.status, "Staff KPI"],
    });
  });

  if (evaluation.actions?.length) {
    items.push({
      id: "staff-actions",
      title: "Recommended next steps",
      body: evaluation.actions.join(" "),
      tone: decisionTone,
      confidence: evaluation.confidence,
      tags: ["Actions"],
    });
  }

  return items;
}

export function mapPlayerHireToInsights(rec) {
  if (!rec) return [];

  const tone = rec.deserves_to_be_hired ? "ok" : rec.decision === "monitor" || rec.decision === "scout_more" ? "warn" : "risk";

  const decisionLabel = {
    hire: "Hire — strong fit",
    hire_if_terms_good: "Hire if terms are right",
    monitor: "Monitor — not ready yet",
    scout_more: "Scout more — incomplete file",
    do_not_hire: "Do not hire",
  }[rec.decision] || rec.decision;

  const items = [
    {
      id: "hire-verdict",
      title: decisionLabel,
      body: `${rec.recommendation} Fit score: ${rec.fit_score}/100. Projected role: ${rec.role_projection}.`,
      tone,
      confidence: rec.confidence,
      tags: ["Recruitment", rec.candidate?.position || "Player"],
    },
  ];

  (rec.evidence || []).forEach((line, i) => {
    items.push({
      id: `ev-${i}`,
      title: "Evidence",
      body: line,
      tone: "ok",
      confidence: rec.confidence,
      tags: ["Analytics"],
    });
  });

  (rec.risks || []).forEach((line, i) => {
    items.push({
      id: `risk-${i}`,
      title: "Risk flag",
      body: line,
      tone: "warn",
      confidence: rec.confidence,
      tags: ["Risk"],
    });
  });

  if (rec.next_steps?.length) {
    items.push({
      id: "next-steps",
      title: "Staff next steps",
      body: rec.next_steps.join(" "),
      tone,
      confidence: rec.confidence,
      tags: ["Workflow"],
    });
  }

  return items;
}

export function staffDecisionSummary(evaluation) {
  if (!evaluation) return null;
  const labels = {
    retain_staff: { label: "Staff performing well", sub: "No recruitment required", className: "decision-banner decision-banner--ok" },
    retain_with_support: { label: "Retain with support", sub: "Add targeted specialist", className: "decision-banner decision-banner--warn" },
    probation_and_recruit: { label: "Under review", sub: "Recruit specialist help now", className: "decision-banner decision-banner--warn" },
    open_staff_recruitment: { label: "Recruit new staff", sub: "Open recruitment process", className: "decision-banner decision-banner--risk" },
    monitor_first: { label: "Insufficient data", sub: "Wait before major changes", className: "decision-banner decision-banner--warn" },
  };
  return labels[evaluation.decision] || {
    label: evaluation.decision,
    sub: evaluation.recommendation,
    className: "decision-banner",
  };
}

export function playerHireSummary(rec) {
  if (!rec) return null;
  if (rec.deserves_to_be_hired) {
    return {
      label: rec.decision === "hire" ? "Recommended hire" : "Hire if terms OK",
      sub: `Fit ${rec.fit_score}/100`,
      className: "decision-banner decision-banner--ok",
    };
  }
  if (rec.decision === "monitor" || rec.decision === "scout_more") {
    return {
      label: "Not ready to hire",
      sub: `Fit ${rec.fit_score}/100 — keep scouting`,
      className: "decision-banner decision-banner--warn",
    };
  }
  return {
    label: "Do not hire",
    sub: `Fit ${rec.fit_score}/100`,
    className: "decision-banner decision-banner--risk",
  };
}
