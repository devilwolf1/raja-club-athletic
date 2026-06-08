import React from "react";

const toneClass = (tone) => {
  if (tone === "risk") return "ai-tag ai-tag--risk";
  if (tone === "warn") return "ai-tag ai-tag--warn";
  return "ai-tag ai-tag--ok";
};

const toneLabel = (tone) => {
  if (tone === "risk") return "Priority";
  if (tone === "warn") return "Review";
  return "Insight";
};

/**
 * @param {{ id?: string, title: string, body: string, tone?: string, confidence?: number, tags?: string[] }[]} insights
 */
const ClubAIAdvisor = ({
  title = "AI operations advisor",
  subtitle = "On-device rules + confidence — swap for your model API when ready.",
  insights = [],
}) => {
  return (
    <section className="panel">
      <div className="page-toolbar" style={{ marginBottom: 16 }}>
        <div>
          <h2 className="panel-title" style={{ marginBottom: 6 }}>
            {title}
          </h2>
          <p className="page-subtitle" style={{ marginTop: 0 }}>
            {subtitle}
          </p>
        </div>
      </div>

      <div className="ai-stack">
        {insights.map((item) => (
          <article key={item.id || item.title} className="ai-card-pro">
            <header>
              <h3>{item.title}</h3>
              <span className={toneClass(item.tone)}>{toneLabel(item.tone)}</span>
            </header>
            <p>{item.body}</p>
            <div className="ai-meta">
              {(item.tags || []).map((t) => (
                <span key={t} className="ai-tag ai-tag--ok">
                  {t}
                </span>
              ))}
              {typeof item.confidence === "number" && (
                <span className="ai-confidence">
                  Model confidence: {(item.confidence * 100).toFixed(0)}%
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default ClubAIAdvisor;
