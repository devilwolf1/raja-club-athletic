import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";

import { getDashboard } from "../api";
import useLiveRefresh from "../hooks/useLiveRefresh";

import AIInsights from "./AIInsights";
import ClubAIAdvisor from "./ClubAIAdvisor";
import Heatmap from "./Heatmap";
import PerformanceChart from "./PerformanceChart";
import PlayerComparison from "./PlayerComparison";
import TacticalBoard from "./TacticalBoard";
import TopScorers from "./TopScorers";
import { buildFirstTeamTacticalAI } from "../lib/clubAiInsights";

const Dashboard = () => {
  const [data, setData] = useState(null);

  useLiveRefresh(() => {
    getDashboard(1)
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => console.log(err));
  }, 30000, []);

  const tacticalAI = useMemo(() => {
    if (!data) return [];
    return buildFirstTeamTacticalAI(data);
  }, [data]);

  if (!data) {
    return (
      <div className="dashboard-page">
        <div className="loading-screen">Loading first team intelligence...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-page" style={styles.container}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={styles.hero}>
        <div>
          <h1 style={styles.title}>First team tactical center</h1>
          <p style={styles.subtitle}>
            Match model, tactical board, and analytics for Raja CA professional staff.
          </p>
        </div>
        <div style={styles.liveBadge}>First team live</div>
      </motion.div>

      <div style={styles.grid}>
        <StatCard title="Goals" value={data.goals} icon="G" />
        <StatCard title="xG" value={data.xg} icon="xG" />
        <StatCard title="Rating" value={data.avg_rating} icon="R" />
        <StatCard title="Pass accuracy" value={`${data.pass_accuracy}%`} icon="PA" />
        <StatCard title="Dominance" value={data.dominance_score} icon="DI" highlight />
      </div>

      <Section title="Tactical Board">
        <TacticalBoard />
      </Section>

      <ClubAIAdvisor
        title="AI tactical desk (first team)"
        subtitle="Rule-based read on dashboard KPIs; complements video, GPS, and staff judgment."
        insights={tacticalAI}
      />

      <div className="dashboard-main-grid">
        <div style={styles.leftColumn}>
          <Section title="Team Performance">
            <PerformanceChart />
          </Section>

          <Section title="Player Comparison">
            <PlayerComparison />
          </Section>

          <Section title="Heatmap">
            <Heatmap />
          </Section>
        </div>

        <div style={styles.rightColumn}>
          <Section title="Top Scorers">
            <TopScorers />
          </Section>

          <Section title="AI Insights">
            <AIInsights />
          </Section>
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, children }) => (
  <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={styles.section}>
    <div style={styles.sectionHeader}>
      <h2 style={styles.sectionTitle}>{title}</h2>
      <div style={styles.sectionLine} />
    </div>
    {children}
  </motion.section>
);

const StatCard = ({ title, value, icon, highlight }) => (
  <motion.div
    whileHover={{ y: -3 }}
    transition={{ duration: 0.18 }}
    style={{
      ...styles.card,
      ...(highlight ? styles.cardHighlight : null),
    }}
  >
    <div style={styles.cardTop}>
      <p style={styles.cardTitle}>{title}</p>
      <span style={highlight ? styles.cardIconHighlight : styles.cardIcon}>{icon}</span>
    </div>
    <h2 style={highlight ? styles.cardValueHighlight : styles.cardValue}>{value}</h2>
  </motion.div>
);

const styles = {
  container: {
    padding: 0,
    minHeight: "min-content",
    background: "transparent",
    color: "inherit",
  },

  hero: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "18px",
    marginBottom: "30px",
  },

  title: {
    fontSize: "42px",
    fontWeight: "900",
    lineHeight: 1.05,
  },

  subtitle: {
    color: "#94a3b8",
    marginTop: "10px",
    maxWidth: "680px",
    lineHeight: 1.5,
  },

  liveBadge: {
    background: "rgba(34,197,94,0.12)",
    color: "#4ade80",
    border: "1px solid rgba(34,197,94,0.28)",
    padding: "12px 18px",
    borderRadius: "14px",
    fontSize: "12px",
    fontWeight: "900",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
    gap: "14px",
    marginBottom: "24px",
  },

  card: {
    padding: "20px",
    borderRadius: "18px",
    border: "1px solid rgba(255,255,255,0.08)",
    background: "linear-gradient(145deg,rgba(15,23,42,0.92),rgba(2,6,23,0.8))",
    boxShadow: "0 12px 34px rgba(0,0,0,0.36)",
  },

  cardHighlight: {
    background: "linear-gradient(135deg,#e8c547,#22c55e)",
    color: "#022c11",
  },

  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "14px",
  },

  cardTitle: {
    color: "inherit",
    opacity: 0.74,
    fontSize: "12px",
    fontWeight: "900",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },

  cardIcon: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "38px",
    height: "38px",
    borderRadius: "12px",
    color: "#4ade80",
    background: "rgba(34,197,94,0.12)",
    fontSize: "13px",
    fontWeight: "900",
  },

  cardIconHighlight: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "38px",
    height: "38px",
    borderRadius: "12px",
    color: "#022c11",
    background: "rgba(2,44,17,0.12)",
    fontSize: "13px",
    fontWeight: "900",
  },

  cardValue: {
    color: "#f8fafc",
    fontSize: "34px",
    fontWeight: "900",
  },

  cardValueHighlight: {
    color: "#022c11",
    fontSize: "34px",
    fontWeight: "900",
  },

  leftColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },

  rightColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },

  section: {
    background: "rgba(15,23,42,0.72)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "24px",
    padding: "24px",
    marginBottom: "24px",
    boxShadow: "0 14px 44px rgba(0,0,0,0.36)",
  },

  sectionHeader: {
    marginBottom: "18px",
  },

  sectionTitle: {
    fontSize: "24px",
    fontWeight: "900",
    marginBottom: "10px",
  },

  sectionLine: {
    width: "72px",
    height: "3px",
    borderRadius: "20px",
    background: "linear-gradient(to right,#e8c547,#22c55e)",
  },
};

export default Dashboard;
