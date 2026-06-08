import React from "react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: "🏛️",
    title: "President Desk",
    desc: "AI coaching evaluation, decision queue, financials & board reports.",
  },
  {
    icon: "🤖",
    title: "AI Decision Support",
    desc: "Staff evaluation, player hire recommendations & tactical briefings.",
  },
  {
    icon: "⚽",
    title: "Squad Management",
    desc: "Players, matches, formations & live performance analytics.",
  },
  {
    icon: "🔐",
    title: "Role-Based Access",
    desc: "Secure JWT auth for president, director, staff & coach roles.",
  },
];

function Landing() {
  return (
    <div className="landing-page">
      <div className="landing-glow landing-glow--green" />
      <div className="landing-glow landing-glow--gold" />

      <header className="landing-header">
        <div className="landing-brand">
          <span className="landing-logo">RCA</span>
          <span className="landing-brand-text">Raja Club Athletic</span>
        </div>
        <Link to="/login" className="landing-nav-cta">
          Sign in
        </Link>
      </header>

      <main className="landing-hero">
        <p className="landing-eyebrow">First Team Platform</p>
        <h1>
          Command your club with
          <span className="landing-highlight"> AI-powered intelligence</span>
        </h1>
        <p className="landing-subtitle">
          Professional squad management, president governance, and AI decision
          support for coaching staff evaluation and player recruitment.
        </p>

        <div className="landing-actions">
          <Link to="/login" className="landing-btn landing-btn--primary">
            Access Platform
          </Link>
          <a
            href="https://github.com/devilwolf1/raja-club-athletic"
            target="_blank"
            rel="noopener noreferrer"
            className="landing-btn landing-btn--ghost"
          >
            View on GitHub
          </a>
        </div>

        <div className="landing-stats">
          <div className="landing-stat">
            <strong>AI</strong>
            <span>Coaching & hire insights</span>
          </div>
          <div className="landing-stat">
            <strong>RBAC</strong>
            <span>4 role levels</span>
          </div>
          <div className="landing-stat">
            <strong>Live</strong>
            <span>Dashboard analytics</span>
          </div>
        </div>
      </main>

      <section className="landing-features">
        {features.map((f) => (
          <article key={f.title} className="landing-feature-card premium-card">
            <span className="landing-feature-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </article>
        ))}
      </section>

      <footer className="landing-footer">
        <p>Built by Ayoub Elkhoms · Django + React · Raja CA</p>
      </footer>
    </div>
  );
}

export default Landing;
