"use client";
import { motion } from "framer-motion";
import { MONTH_NAMES } from "@/lib/calendarUtils";
import { sound } from "@/lib/soundEngine";

interface Props {
  year: number;
  onSelectMonth: (month: number) => void;
}

export default function YearView({ year, onSelectMonth }: Props) {
  return (
    <section className="cal-grid-panel" aria-label="Year view">
      <motion.div
        className="year-view-grid"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.3 }}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "12px",
          height: "100%",
          padding: "20px 0"
        }}
      >
        {MONTH_NAMES.map((m, i) => (
          <div
            key={m}
            role="button"
            tabIndex={0}
            className="year-view-month"
            onClick={() => {
              sound.playPop();
              onSelectMonth(i);
            }}
            onMouseEnter={() => sound.playTick()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                sound.playPop();
                onSelectMonth(i);
              }
            }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "var(--paper-surface)",
              border: "1.5px solid var(--paper-border)",
              borderRadius: "var(--radius-md)",
              cursor: "pointer",
              fontWeight: 500,
              fontSize: "0.9rem",
              transition: "all var(--transition)",
            }}
            onMouseOver={(e) => {
               e.currentTarget.style.borderColor = "var(--accent)";
               e.currentTarget.style.color = "var(--accent)";
               e.currentTarget.style.background = "var(--accent-faint)";
            }}
            onMouseOut={(e) => {
               e.currentTarget.style.borderColor = "var(--paper-border)";
               e.currentTarget.style.color = "var(--ink-primary)";
               e.currentTarget.style.background = "var(--paper-surface)";
            }}
          >
            {m.slice(0, 3)}
          </div>
        ))}
      </motion.div>
    </section>
  );
}
