"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  getDaysInMonth,
  getFirstDayOfWeek,
  isSameDay,
  isInRange,
  isRangeStart,
  isRangeEnd,
  formatDateKey,
  formatRangeKey,
  DAY_NAMES,
  MONTH_NAMES,
  NotePayload,
  CATEGORY_COLORS,
  parseTimeFromText
} from "@/lib/calendarUtils";
import { HOLIDAYS } from "@/lib/holidays";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { sound } from "@/lib/soundEngine";
import { useWeather, getWeatherEmoji } from "@/lib/useWeather";

interface Props {
  year: number;
  month: number;
  rangeStart: Date | null;
  rangeEnd: Date | null;
  hovered: Date | null;
  selectionStep: "idle" | "selecting";
  onDayClick: (date: Date) => void;
  onDayHover: (date: Date | null) => void;
  direction: number;
}

export default function CalendarGrid({
  year, month, rangeStart, rangeEnd, hovered, selectionStep, onDayClick, onDayHover, direction,
}: Props) {
  const [today, setToday] = useState<Date | null>(null);
  const daysInMonth = getDaysInMonth(year, month);
  const firstDow = getFirstDayOfWeek(year, month);
  const [notes] = useLocalStorage<Record<string, NotePayload[]>>("cal-notes-v3", {});
  const weatherMap = useWeather();

  useEffect(() => {
    setToday(new Date());
  }, []);

  // Effective end for preview
  const effectiveEnd = selectionStep === "selecting" && !rangeEnd && hovered
    ? hovered
    : rangeEnd;

  const cells: Array<{ date: Date | null; isOtherMonth: boolean }> = [];

  // Prefix blanks
  for (let i = 0; i < firstDow; i++) {
    const d = new Date(year, month, -firstDow + i + 1);
    cells.push({ date: d, isOtherMonth: true });
  }
  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), isOtherMonth: false });
  }
  // Suffix blanks
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) {
    cells.push({ date: new Date(year, month + 1, i), isOtherMonth: true });
  }

  return (
    <section className="cal-grid-panel" aria-label="Calendar grid" style={{ perspective: "1500px" }}>
      {/* Day-of-week header */}
      <div className="cal-grid__header" role="row">
        {DAY_NAMES.map((d) => (
          <div key={d} className="cal-grid__header-day" role="columnheader" aria-label={d}>
            {d}
          </div>
        ))}
      </div>

      {/* Days */}
      <motion.div
        key={`${year}-${month}`}
        className="cal-grid__days"
        role="grid"
        initial={{ opacity: 0, rotateY: direction * 90 }}
        animate={{ opacity: 1, rotateY: 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      >
        {cells.map((cell, idx) => {
          if (!cell.date) {
            return <div key={`empty-${idx}`} className="day-cell day-cell--empty" />;
          }

          const date = cell.date;
          const key = formatDateKey(date);
          const holiday = HOLIDAYS[key];
          
          // Checks if notes exist exclusively for this single day OR spanning this day via range
          const singleDayKey = formatRangeKey(date, date);
          const dayNotes: NotePayload[] = [];
          
          Object.entries(notes || {}).forEach(([key, noteArr]) => {
             if (key === singleDayKey) {
                dayNotes.push(...noteArr.filter(n => n.text?.trim().length > 0));
             } else if (key.includes("~")) {
                const [startStr, endStr] = key.split("~");
                const [sy, sm, sd] = startStr.split("-").map(Number);
                const [ey, em, ed] = endStr.split("-").map(Number);
                const startDate = new Date(sy, sm - 1, sd);
                const endDate = new Date(ey, em - 1, ed);
                if (date >= startDate && date <= endDate) {
                   dayNotes.push(...noteArr.filter(n => n.text?.trim().length > 0));
                }
             }
          });

          const isToday = today ? isSameDay(date, today) : false;
          const isStart = isRangeStart(date, rangeStart, effectiveEnd);
          const isEnd = rangeStart && effectiveEnd
            ? isRangeEnd(date, rangeStart, effectiveEnd)
            : false;
          const inRange = isInRange(date, rangeStart, effectiveEnd);
          
          let dayWeather = null;
          if (weatherMap) {
             const localIso = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
             if (weatherMap[localIso]) dayWeather = weatherMap[localIso];
          }

          let bridgeClass = "";
          if (inRange) {
            const prevCell = idx > 0 ? cells[idx - 1] : null;
            const nextCell = idx < cells.length - 1 ? cells[idx + 1] : null;
            const prevInRange = prevCell?.date
              ? (isInRange(prevCell.date, rangeStart, effectiveEnd) ||
                 isRangeStart(prevCell.date, rangeStart, effectiveEnd))
              : false;
            const nextInRange = nextCell?.date
              ? (isInRange(nextCell.date, rangeStart, effectiveEnd) ||
                 isRangeEnd(nextCell.date, rangeStart, effectiveEnd))
              : false;

            if (prevInRange && nextInRange) bridgeClass = "day-cell--bridge-both";
            else if (prevInRange) bridgeClass = "day-cell--bridge-left";
            else if (nextInRange) bridgeClass = "day-cell--bridge-right";
          }

          const classNames = [
            "day-cell",
            cell.isOtherMonth ? "day-cell--other-month" : "",
            isToday ? "day-cell--today" : "",
            isStart ? "day-cell--range-start" : "",
            isEnd ? "day-cell--range-end" : "",
            inRange && !isStart && !isEnd ? "day-cell--in-range" : "",
            bridgeClass,
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div
              key={key}
              className={classNames}
              role="gridcell"
              aria-label={`${MONTH_NAMES[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}${holiday ? `, ${holiday.name}` : ""}${isToday ? ", today" : ""}`}
              aria-selected={isStart || isEnd}
              tabIndex={cell.isOtherMonth ? -1 : 0}
              onClick={() => {
                if (!cell.isOtherMonth) {
                  onDayClick(date);
                }
              }}
              onMouseEnter={() => {
                sound.playTick();
                onDayHover(date);
              }}
              onMouseLeave={() => onDayHover(null)}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !cell.isOtherMonth) {
                  e.preventDefault();
                  onDayClick(date);
                }
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", position: "relative", width: "100%", height: "100%", justifyContent: "center" }}>
                {dayWeather && !cell.isOtherMonth && (
                   <div style={{ position: "absolute", top: "2px", left: "4px", fontSize: "10px", opacity: 0.6, pointerEvents: "none" }}>
                      {getWeatherEmoji(dayWeather.code)}
                   </div>
                )}
                <span className="cal-grid-day-number">{date.getDate()}</span>
                {dayNotes.length > 0 && (
                  <div style={{ position: "absolute", top: "2px", right: "2px", display: "flex", flexDirection: "column", gap: "2px", alignItems: "flex-end" }}>
                    {dayNotes.slice(0, 3).map((note, i) => (
                       <div 
                         key={note.id || i}
                         style={{ 
                           width: "6px", height: "6px", borderRadius: "50%", 
                           backgroundColor: CATEGORY_COLORS[note.category] || "var(--accent)",
                           boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
                           opacity: note.completed ? 0.3 : 1
                         }}
                       />
                    ))}
                    {dayNotes.length > 3 && (
                       <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "var(--ink-muted)", fontSize: "4px", display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>+</div>
                    )}
                  </div>
                )}
              </div>

              {(holiday || dayNotes.length > 0) && !cell.isOtherMonth && (
                <div className="day-cell__tooltip">
                  {holiday && (
                    <div style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: "4px" }}>
                       {holiday.emoji} {holiday.name}
                    </div>
                  )}
                  {dayWeather && (
                     <div style={{ display: "flex", alignItems: "center", gap: "4px", opacity: 0.8, fontSize: "0.85em", marginBottom: "4px" }}>
                       {getWeatherEmoji(dayWeather.code)} High: {Math.round(dayWeather.max)}°
                     </div>
                  )}
                  {[...dayNotes].sort((a, b) => parseTimeFromText(a.text) - parseTimeFromText(b.text)).map((note) => (
                    <div key={note.id} style={{ display: "flex", alignItems: "center", gap: "4px", width: "100%", opacity: note.completed ? 0.5 : 1, textDecoration: note.completed ? "line-through" : "none" }}>
                       <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: CATEGORY_COLORS[note.category], flexShrink: 0 }}></span>
                       <span style={{ overflow: "hidden", textOverflow: "ellipsis", maxWidth: "120px" }}>{note.text}</span>
                    </div>
                  ))}
                </div>
              )}
              {holiday && !cell.isOtherMonth && (
                 <motion.span
                    className="day-cell__holiday-dot"
                    style={{ background: holiday.color }}
                    animate={{ scale: [1, 1.4, 1] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  />
              )}
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}
