"use client";
import { useState, useEffect, useCallback } from "react";
import CalendarHeader from "./CalendarHeader";
import CalendarHero from "./CalendarHero";
import CalendarGrid from "./CalendarGrid";
import NotesPanel from "./NotesPanel";
import RangeHintBar from "./RangeHintBar";
import YearView from "./YearView";
import AgendaDrawer from "./AgendaDrawer";
import { sound } from "@/lib/soundEngine";
import { AnimatePresence } from "framer-motion";

type Theme = "light" | "dark" | "auto";
type Step = "idle" | "selecting";
type ViewState = "month" | "year";

export default function CalendarApp() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  
  // Ensure the current date is truly current on the client (hydration safety)
  useEffect(() => {
    const d = new Date();
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }, []);

  const [direction, setDirection] = useState(1);
  const [viewState, setViewState] = useState<ViewState>("month");
  const [isAgendaOpen, setIsAgendaOpen] = useState(false);

  const [rangeStart, setRangeStart] = useState<Date | null>(null);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
  const [hovered, setHovered] = useState<Date | null>(null);
  const [step, setStep] = useState<Step>("idle");

  const [theme, setTheme] = useState<Theme>("light");
  const [accentColor, setAccentColor] = useState<string>("#c47c2b");

  useEffect(() => {
    // Attempt init on mount if possible, but real init is on click
    sound.init();
    
    document.documentElement.style.setProperty("--accent", accentColor);
    let r = 196, g = 124, b = 43; 
    if (accentColor.startsWith('#') && accentColor.length === 7) {
      r = parseInt(accentColor.slice(1, 3), 16);
      g = parseInt(accentColor.slice(3, 5), 16);
      b = parseInt(accentColor.slice(5, 7), 16);
    }
    
    document.documentElement.style.setProperty("--accent-light", `rgba(${r},${g},${b},0.2)`);
    document.documentElement.style.setProperty("--accent-faint", `rgba(${r},${g},${b},0.08)`);
  }, [accentColor]);

  useEffect(() => {
    if (theme === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const cycleTheme = useCallback(() => {
    sound.init(); sound.playPop();
    setTheme((t) => (t === "light" ? "dark" : t === "dark" ? "auto" : "light"));
  }, []);

  const goToMonth = useCallback((newYear: number, newMonth: number, dir: number) => {
    setDirection(dir);
    setYear(newYear);
    setMonth(newMonth);
  }, [setDirection, setYear, setMonth]);

  const prevMonth = useCallback(() => {
    sound.init(); sound.playSwoosh();
    setDirection(-1);
    setMonth((m) => {
      if (m === 0) {
        setYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  }, []);

  const nextMonth = useCallback(() => {
    sound.init(); sound.playSwoosh();
    setDirection(1);
    setMonth((m) => {
      if (m === 11) {
        setYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  }, []);

  const goToday = useCallback(() => {
    sound.init(); sound.playSwoosh();
    const n = new Date();
    setYear((currentYear) => {
      setMonth((currentMonth) => {
        const dir = new Date(currentYear, currentMonth) > n ? -1 : 1;
        setDirection(dir);
        return n.getMonth();
      });
      return n.getFullYear();
    });
  }, [setDirection, setMonth, setYear]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input or textarea
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsAgendaOpen((prev) => !prev);
      } else if (e.key === "ArrowLeft") {
        prevMonth();
      } else if (e.key === "ArrowRight") {
        nextMonth();
      } else if (e.key.toLowerCase() === "t") {
        goToday();
      } else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        const textarea = document.getElementById("notes-textarea");
        if (textarea) textarea.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevMonth, nextMonth, goToday]);

  const handleDayClick = (date: Date) => {
    sound.init(); sound.playPop();
    if (step === "idle") {
      setRangeStart(date);
      setRangeEnd(null);
      setStep("selecting");
    } else {
      if (rangeStart && date < rangeStart) {
        setRangeEnd(rangeStart);
        setRangeStart(date);
      } else {
        setRangeEnd(date);
      }
      setStep("idle");
    }
  };

  const clearRange = () => {
    sound.init(); sound.playPop();
    setRangeStart(null);
    setRangeEnd(null);
    setStep("idle");
  };

  const handleSelectEvent = (key: string) => {
    let targetDateStr = key;
    if (key.includes("~")) {
      targetDateStr = key.split("~")[0];
    }
    const parts = targetDateStr.split("-");
    if (parts.length >= 2) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1; 
      
      setYear((currentYear) => {
         setMonth((currentMonth) => {
            const dir = (y > currentYear || (y === currentYear && m > currentMonth)) ? 1 : -1;
            setDirection(dir);
            return m;
         });
         return y;
      });
      
      if (parts.length === 3) {
         const day = parseInt(parts[2], 10);
         const targetDate = new Date(y, m, day);
         setRangeStart(targetDate);
         setRangeEnd(targetDate);
         setStep("idle");
      }
    }
  };

  return (
    <div className="cal-app" onClick={() => sound.init()}>
      <AgendaDrawer 
        isOpen={isAgendaOpen} 
        onClose={() => setIsAgendaOpen(false)} 
        onSelectEvent={handleSelectEvent}
      />
      
      <div className="cal-card" role="main" aria-label="CHRONA Intuitive Wall Calendar">
        <div className="binder-holes" aria-hidden="true">
          {Array.from({ length: 7 }).map((_, i) => <div key={i} className="binder-hole" />)}
        </div>

        <div className="cal-body">
          <CalendarHeader
            year={year}
            month={month}
            theme={theme}
            onPrev={prevMonth}
            onNext={nextMonth}
            onToday={goToday}
            onTheme={cycleTheme}
            direction={direction}
            onTitleClick={() => setViewState(v => v === "month" ? "year" : "month")}
            onAgendaToggle={() => setIsAgendaOpen(prev => !prev)}
          />

          <RangeHintBar
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            selectionStep={step}
            onClear={clearRange}
          />

          <CalendarHero 
            year={year} 
            month={month} 
            direction={direction} 
            onColorExtracted={setAccentColor} 
          />

          <AnimatePresence mode="wait">
            {viewState === "year" ? (
              <YearView 
                key="year-view"
                year={year}
                onSelectMonth={(m) => {
                  sound.init(); sound.playSwoosh();
                  goToMonth(year, m, m > month ? 1 : -1);
                  setViewState("month");
                }}
              />
            ) : (
              <CalendarGrid
                key="month-view"
                year={year}
                month={month}
                rangeStart={rangeStart}
                rangeEnd={rangeEnd}
                hovered={hovered}
                selectionStep={step}
                onDayClick={handleDayClick}
                onDayHover={setHovered}
                direction={direction}
              />
            )}
          </AnimatePresence>

          <NotesPanel
            year={year}
            month={month}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
          />
        </div>
      </div>
    </div>
  );
}
