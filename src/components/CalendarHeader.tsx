"use client";
import { ChevronLeft, ChevronRight, Sun, Moon, Monitor, CalendarDays, List } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { MONTH_NAMES } from "@/lib/calendarUtils";
import { sound } from "@/lib/soundEngine";

interface Props {
  year: number;
  month: number;
  theme: "light" | "dark" | "auto";
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onTheme: () => void;
  direction: number;
  onTitleClick?: () => void;
  onAgendaToggle?: () => void;
}

export default function CalendarHeader({
  year, month, theme, onPrev, onNext, onToday, onTheme, direction, onTitleClick, onAgendaToggle
}: Props) {
  const themeIcon = theme === "light" ? <Sun size={16} /> : theme === "dark" ? <Moon size={16} /> : <Monitor size={16} />;
  const themeTitle = theme === "light" ? "Switch to dark" : theme === "dark" ? "Switch to auto" : "Switch to light";

  return (
    <header className="cal-header">
      <div className="cal-header__nav">
        <button className="icon-btn" onClick={onPrev} title="Previous month" aria-label="Previous month" onMouseEnter={() => sound.playTick()}>
          <ChevronLeft size={18} />
        </button>

        <div className="cal-header__month-title" aria-live="polite">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "4px" }}>
             <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.9 }}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                <span style={{ fontSize: "0.65rem", fontWeight: 800, letterSpacing: "0.15em", color: "var(--ink-muted)", textTransform: "uppercase" }}>Chrona</span>
             </div>
          </div>
          <AnimatePresence mode="wait" custom={direction}>
            <motion.button
              key={`${year}-${month}`}
              custom={direction}
              onClick={onTitleClick}
              onMouseEnter={() => sound.playTick()}
              initial={{ y: direction > 0 ? 10 : -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: direction > 0 ? -10 : 10, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{ display: "block", background: "transparent", border: "none", cursor: "pointer", color: "inherit", fontFamily: "inherit", fontSize: "inherit", fontWeight: "inherit" }}
            >
              {MONTH_NAMES[month]}
              <span className="cal-header__year">{year}</span>
            </motion.button>
          </AnimatePresence>
        </div>

        <button className="icon-btn" onClick={onNext} title="Next month" aria-label="Next month" onMouseEnter={() => sound.playTick()}>
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="cal-header__actions">
        <button className="icon-btn" onClick={onAgendaToggle} title="Agenda" aria-label="Open Agenda" onMouseEnter={() => sound.playTick()}>
          <List size={16} />
        </button>
        <button className="icon-btn today-btn" onClick={onToday} title="Go to today" aria-label="Go to today" onMouseEnter={() => sound.playTick()}>
          <CalendarDays size={14} />
          Today
        </button>
        <button className="icon-btn" onClick={onTheme} title={themeTitle} aria-label={themeTitle} onMouseEnter={() => sound.playTick()}>
          {themeIcon}
        </button>
      </div>
    </header>
  );
}
