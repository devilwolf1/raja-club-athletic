/**
 * On-device "AI" style briefings for Raja CA first team, staff, and president.
 * Swap for secured LLM / fine-tuned models backed by your data warehouse when ready.
 */

const clamp01 = (n) => Math.max(0, Math.min(1, n));

/** First team staff: logistics, medical windows, data readiness */
export function buildStaffOperationsInsights({
  rosterSize = 0,
  matchCount = 0,
  upcomingMatchLabel = null,
  financeHealth = "unknown",
} = {}) {
  const insights = [];

  if (rosterSize > 0 && rosterSize < 22) {
    insights.push({
      id: "depth",
      title: "First team squad list (Ligue / CAF)",
      body: `You have ${rosterSize} players on file. CAF and dense domestic windows typically need 22–25 senior professionals with clear “A list” travel slots. Flag gaps at FB/WB and CM before the next double week.`,
      tone: "warn",
      confidence: clamp01(0.58 + (22 - rosterSize) * 0.02),
      tags: ["First team", "Roster"],
    });
  }

  if (matchCount === 0) {
    insights.push({
      id: "fixtures",
      title: "Fixture pipeline",
      body:
        "No matches synced yet. Staff cannot build opponent set-piece books or travel manifests. Prioritise API or CSV import from the league and confederation calendars.",
      tone: "risk",
      confidence: 0.82,
      tags: ["Operations", "Data"],
    });
  } else if (upcomingMatchLabel) {
    insights.push({
      id: "prep",
      title: "Match-week SOP (staff)",
      body: `Next fixture focus: ${upcomingMatchLabel}. Standardise: MD-3 tactical video, MD-2 travel + hotel, MD-1 captain’s briefing notes, MD gameday physio triage sheet. AI can later auto-checklist each item from calendar events.`,
      tone: "ok",
      confidence: 0.74,
      tags: ["Logistics", "Medical"],
    });
  }

  insights.push({
    id: "load",
    title: "Load & availability (staff)",
    body:
      "Cross-reference minutes + GPS (when integrated) before selecting XI. Surface cumulative minutes for U23 promotions to avoid overload in cup-then-league sequences.",
    tone: "ok",
    confidence: 0.69,
    tags: ["Performance", "Medical"],
  });

  if (financeHealth === "tight") {
    insights.push({
      id: "treasury",
      title: "Budget signal",
      body:
        "Sporting spend is under pressure. Staff should align shortlist tiers with president-approved bands before advancing medicals or travel for trials.",
      tone: "risk",
      confidence: 0.8,
      tags: ["Finance", "Staff"],
    });
  }

  insights.push({
    id: "ai-staff",
    title: "AI assist for staff (roadmap)",
    body:
      "Near term: auto-generate opponent report PDFs from StatsBomb/Wyscout exports. Mid term: NLP on training-ground voice notes → structured tasks. Always with role-based access and audit logs.",
    tone: "ok",
    confidence: 0.71,
    tags: ["AI", "Staff"],
  });

  return insights;
}

/** @deprecated use buildStaffOperationsInsights */
export const buildClubOperationalInsights = buildStaffOperationsInsights;

/**
 * Tactical AI from first-team dashboard KPIs (deterministic rules).
 * @param {{ goals?: number|string, xg?: number|string, avg_rating?: number|string, pass_accuracy?: number|string, dominance_score?: number|string }} metrics
 */
export function buildFirstTeamTacticalAI(metrics = {}) {
  const insights = [];
  const pa = Number(metrics.pass_accuracy);
  const dom = Number(metrics.dominance_score);
  const xg = Number(metrics.xg);
  const goals = Number(metrics.goals);
  const rating = Number(metrics.avg_rating);

  if (!Number.isNaN(pa) && pa < 82) {
    insights.push({
      id: "pa",
      title: "Possession structure",
      body: `Pass accuracy at ${pa}% suggests pressure in build-up. Staff: rehearse third-man patterns against high press; president sees a sporting risk if this persists vs. top-3 opponents.`,
      tone: "warn",
      confidence: 0.76,
      tags: ["Tactics", "First team"],
    });
  }

  if (!Number.isNaN(dom) && dom < 52) {
    insights.push({
      id: "dom",
      title: "Game control",
      body: `Dominance index ${dom} is moderate. Emphasise rest-defence shape after set pieces and wide restarts to stabilise expected threat against transitions.`,
      tone: "warn",
      confidence: 0.72,
      tags: ["Tactics", "Staff"],
    });
  }

  if (!Number.isNaN(xg) && !Number.isNaN(goals) && goals < xg * 0.85) {
    insights.push({
      id: "fin",
      title: "Finishing variance",
      body: "Goals trail underlying xG — worth extra finishing blocks and shot-quality review in video; president summary: short-term results may lag model until regression.",
      tone: "ok",
      confidence: 0.68,
      tags: ["Analytics", "First team"],
    });
  }

  if (!Number.isNaN(rating) && rating >= 7.2) {
    insights.push({
      id: "form",
      title: "Squad momentum",
      body: `Average rating ${rating} indicates strong individual form. Maintain rotation policy to protect peak performers for CAF knockouts.`,
      tone: "ok",
      confidence: 0.7,
      tags: ["First team", "Staff"],
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "default",
      title: "Tactical baseline",
      body:
        "KPIs are within a neutral band. Staff should keep updating opponent models after each MD; president receives the same dashboard snapshot for transparency.",
      tone: "ok",
      confidence: 0.62,
      tags: ["Tactics", "First team"],
    });
  }

  return insights;
}

/** President: control, narrative, and club-level signals (not line-up micromanagement) */
export function buildPresidentExecutiveBrief({
  rosterSize = 0,
  matchCount = 0,
  upcomingMatchLabel = null,
  sportingHealth = "stable",
} = {}) {
  const out = [];

  out.push({
    id: "exec-one",
    title: "Executive one-pager (AI-style)",
    body: upcomingMatchLabel
      ? `Immediate sporting focus: ${upcomingMatchLabel}. Use this platform as the single source for staff prep status — request weekly PDF export to board when API is extended.`
      : "No upcoming fixture on record. Ask sporting director to confirm calendar sync so presidential oversight aligns with staff timelines.",
    tone: upcomingMatchLabel ? "ok" : "warn",
    confidence: 0.75,
    tags: ["President", "Governance"],
  });

  out.push({
    id: "roster",
    title: "First team list size",
    body: `Registered professionals in system: ${rosterSize}. For compliance and optics, keep an auditable trail of registrations and medical clearances before each CAF list deadline.`,
    tone: rosterSize >= 22 ? "ok" : "warn",
    confidence: 0.78,
    tags: ["President", "Compliance"],
  });

  out.push({
    id: "sporting",
    title: "Sporting health snapshot",
    body:
      sportingHealth === "underperform"
        ? "Signals suggest underperformance vs. objectives. Chair a closed session with coach + SD to align KPIs before public comment."
        : "Sporting indicators are within agreed tolerance. President view: reinforce long-term academy pipeline funding alongside first-team targets.",
    tone: sportingHealth === "underperform" ? "risk" : "ok",
    confidence: 0.73,
    tags: ["Strategy", "President"],
  });

  out.push({
    id: "club-wide",
    title: "Academy & membership (club)",
    body:
      "Separate first-team tooling from academy CRM for clarity. President dashboard can aggregate high-level academy graduation rate once those APIs exist.",
    tone: "ok",
    confidence: 0.64,
    tags: ["Club", "President"],
  });

  if (matchCount === 0) {
    out.push({
      id: "data-risk",
      title: "Data risk for board reporting",
      body:
        "Match database empty — board-level performance narratives cannot be validated numerically until feeds are live. Prioritise data contract with league/confederation.",
      tone: "risk",
      confidence: 0.85,
      tags: ["President", "Data"],
    });
  }

  return out;
}

export function buildTransferScoutingHints(players = []) {
  if (!players.length) {
    return [
      {
        id: "empty",
        title: "First team shortlist engine",
        body: "Add targets to generate fit scores vs. Raja’s tactical identity (width, rest-defence, set-piece threat).",
        tone: "warn",
        confidence: 0.5,
        tags: ["Scouting", "First team"],
      },
    ];
  }

  return players.map((p, i) => {
    const ageFactor = p.age <= 23 ? 0.08 : p.age >= 29 ? -0.05 : 0;
    const ratingFactor = (p.rating - 78) * 0.015;
    const fit = clamp01(0.62 + ageFactor + ratingFactor + i * 0.01);
    const tone = fit >= 0.75 ? "ok" : fit >= 0.62 ? "warn" : "risk";
    return {
      id: `t-${i}`,
      title: `Fit model — ${p.name}`,
      body: `${p.position} at ${p.club}: projected first-team role as ${
        p.rating >= 85 ? "immediate depth / starter push" : "rotation / development"
      }. Value ${p.value} vs. age curve: ${
        p.age <= 23 ? "asset upside for resale" : "win-now minutes profile"
      }.`,
      tone,
      confidence: fit,
      tags: ["Scouting", "SD + President"],
    };
  });
}
