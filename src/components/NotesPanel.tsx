"use client";
import { useState, useEffect } from "react";
import { Notebook, CalendarRange, Plus, Trash2, CheckCircle, Tag, Download } from "lucide-react";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { formatMonthKey, formatRangeKey, MONTH_NAMES, NotePayload, NoteCategory, CATEGORY_COLORS } from "@/lib/calendarUtils";
import { AnimatePresence, motion } from "framer-motion";
import { sound } from "@/lib/soundEngine";

interface Props {
  year: number;
  month: number;
  rangeStart: Date | null;
  rangeEnd: Date | null;
}

type Tab = "month" | "range";

export default function NotesPanel({ year, month, rangeStart, rangeEnd }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("month");
  const [notes, setNotes] = useLocalStorage<Record<string, NotePayload[]>>("cal-notes-v3", {});
  const [toast, setToast] = useState(false);

  const [inputText, setInputText] = useState("");
  const [inputCategory, setInputCategory] = useState<NoteCategory>("default");

  const monthKey = formatMonthKey(year, month);
  const rangeKey = formatRangeKey(rangeStart, rangeEnd);

  const currentKey = activeTab === "month" ? monthKey : rangeKey;
  const existingNotes = notes[currentKey] || [];

  // Switch to range tab automatically when both dates selected
  useEffect(() => {
    if (rangeStart && rangeEnd) setActiveTab("range");
  }, [rangeStart, rangeEnd]);

  // Clear inputs when switching keys
  useEffect(() => {
    setInputText("");
    setInputCategory("default");
  }, [currentKey]);

  const handleAddNote = () => {
    if (!inputText.trim()) return;
    
    sound.playPop();
    const newNote: NotePayload = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      text: inputText.trim(),
      category: inputCategory,
    };

    setNotes((prev) => ({
      ...prev,
      [currentKey]: [...(prev[currentKey] || []), newNote],
    }));

    setInputText("");
    setInputCategory("default");
    
    setToast(true);
    setTimeout(() => setToast(false), 2200);
  };

  const handleDeleteNote = (id: string) => {
    sound.playSwoosh();
    setNotes((prev) => {
      const nextArray = (prev[currentKey] || []).filter(n => n.id !== id);
      const nextState = { ...prev };
      if (nextArray.length === 0) {
        delete nextState[currentKey];
      } else {
        nextState[currentKey] = nextArray;
      }
      return nextState;
    });
  };

  const toggleNoteCompletion = (id: string) => {
    sound.playTick();
    setNotes((prev) => {
      const nextArray = (prev[currentKey] || []).map(n => 
         n.id === id ? { ...n, completed: !n.completed } : n
      );
      return { ...prev, [currentKey]: nextArray };
    });
  };

  const handleClearAll = () => {
    sound.playSwoosh();
    setNotes((prev) => {
      const nextState = { ...prev };
      delete nextState[currentKey];
      return nextState;
    });
  };

  const processICS = () => {
    let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Interactive Calendar//EN\n";
    for (const [key, noteArray] of Object.entries(notes)) {
      for (const note of noteArray) {
        if (!note.text) continue;
        icsContent += "BEGIN:VEVENT\n";
        if (key.includes("~")) {
           const [start, end] = key.split("~");
           const formattedStart = start.replace(/-/g, "");
           const formattedEnd = end.replace(/-/g, "");
           icsContent += `DTSTART;VALUE=DATE:${formattedStart}\n`;
           icsContent += `DTEND;VALUE=DATE:${formattedEnd}\n`; 
        } else if (key.split("-").length === 3) {
           const formattedStart = key.replace(/-/g, "");
           icsContent += `DTSTART;VALUE=DATE:${formattedStart}\n`;
        } else {
           const formattedStart = key.replace(/-/g, "") + "01";
           icsContent += `DTSTART;VALUE=DATE:${formattedStart}\n`;
        }
        
        const safeText = note.text.replace(/\n/g, "\\n");
        const extraStatus = note.completed ? "COMPLETED:YES\\n" : "";
        icsContent += `SUMMARY:${note.category.toUpperCase()} EVENT\n`;
        icsContent += `DESCRIPTION:${extraStatus}${safeText}\n`;
        icsContent += `UID:${note.id}\n`;
        icsContent += "END:VEVENT\n";
      }
    }
    icsContent += "END:VCALENDAR";

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "calendar_export.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const rangeLabel = rangeStart && rangeEnd
    ? (() => {
        const s = rangeStart < rangeEnd ? rangeStart : rangeEnd;
        const e = rangeStart < rangeEnd ? rangeEnd : rangeStart;
        const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const sStr = `${shortMonths[s.getMonth()]} ${s.getDate()}`;
        const eStr = `${shortMonths[e.getMonth()]} ${e.getDate()}, ${e.getFullYear()}`;
        return `${sStr} – ${eStr}`;
      })()
    : rangeStart
      ? (() => {
          const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
          return `${shortMonths[rangeStart.getMonth()]} ${rangeStart.getDate()}, ${rangeStart.getFullYear()}`;
        })()
      : "No range selected";

  return (
    <>
      <section className="notes-panel" aria-label="Notes panel">
        <div className="notes-panel__tabs" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === "month"}
            className={`notes-tab ${activeTab === "month" ? "notes-tab--active" : ""}`}
            onClick={() => setActiveTab("month")}
            id="tab-month"
            onMouseEnter={() => sound.playTick()}
          >
            <Notebook size={14} />
            Month Notes — {MONTH_NAMES[month]}
          </button>
          <button
            role="tab"
            aria-selected={activeTab === "range"}
            className={`notes-tab ${activeTab === "range" ? "notes-tab--active" : ""}`}
            onClick={() => setActiveTab("range")}
            id="tab-range"
            onMouseEnter={() => sound.playTick()}
          >
            <CalendarRange size={14} />
            Range Notes
          </button>
        </div>

        <div className="notes-panel__body" role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
             <label className="notes-label">
                {activeTab === "range" ? `📅 ${rangeLabel}` : `📓 ${MONTH_NAMES[month]} ${year} — General notes`}
             </label>
             {existingNotes.length > 0 && (
               <button className="range-hint__clear" onClick={handleClearAll} style={{ fontSize: "0.7rem", padding: "2px 6px" }}>
                 Clear All
               </button>
             )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "180px", overflowY: "auto", paddingRight: "4px" }}>
             {existingNotes.map((note) => (
               <div key={note.id} style={{ 
                 display: "flex", 
                 justifyContent: "space-between", 
                 alignItems: "flex-start",
                 padding: "10px", 
                 background: "var(--paper-surface)", 
                 border: "1px solid var(--paper-border)", 
                 borderRadius: "var(--radius-sm)",
                 borderLeft: `4px solid ${CATEGORY_COLORS[note.category]}`,
                 opacity: note.completed ? 0.6 : 1,
                 transition: "all var(--transition)"
               }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", flex: 1 }}>
                     <button
                       onClick={() => toggleNoteCompletion(note.id)}
                       className="icon-btn"
                       style={{ 
                          width: "20px", height: "20px", flexShrink: 0, padding: 0, borderRadius: "50%", 
                          background: note.completed ? CATEGORY_COLORS[note.category] : "transparent", 
                          border: `1.5px solid ${CATEGORY_COLORS[note.category]}`, 
                          color: "var(--paper-surface)",
                          marginTop: "2px"
                       }}
                       title={note.completed ? "Mark incomplete" : "Mark complete"}
                     >
                       {note.completed && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ width: "12px", height: "12px", display: "block", margin: "0 auto" }}><polyline points="20 6 9 17 4 12" /></svg>}
                     </button>
                     <span style={{ fontSize: "0.85rem", whiteSpace: "pre-wrap", color: "var(--ink-primary)", lineHeight: 1.4, textDecoration: note.completed ? "line-through" : "none" }}>{note.text}</span>
                  </div>
                  <button 
                     onClick={() => handleDeleteNote(note.id)} 
                     style={{ background: "transparent", border: "none", color: "var(--ink-muted)", cursor: "pointer", marginLeft: "10px", padding: "4px" }}
                     title="Delete Note"
                  >
                     <Trash2 size={14} />
                  </button>
               </div>
             ))}
          </div>

          <div style={{ background: "var(--paper-surface)", border: "1.5px solid var(--paper-border)", borderRadius: "var(--radius-md)", padding: "12px", display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
            <textarea
              id="notes-textarea"
              style={{ width: "100%", minHeight: "60px", background: "transparent", border: "none", resize: "none", outline: "none", fontSize: "0.85rem", color: "var(--ink-primary)", fontFamily: "var(--font-body)" }}
              placeholder={
                activeTab === "month"
                  ? `Add a new task for ${MONTH_NAMES[month]}...`
                  : rangeStart
                    ? `Add a note for this specific range...`
                    : "Select a date range on the calendar first…"
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={activeTab === "range" && !rangeStart}
              maxLength={500}
              aria-label="Notes text area"
            />
            
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
               <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Tag size={12} className="notes-label" />
                  {(["default", "work", "personal", "important"] as NoteCategory[]).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setInputCategory(cat)}
                      disabled={activeTab === "range" && !rangeStart}
                      style={{
                        fontSize: "0.65rem",
                        padding: "3px 6px",
                        borderRadius: "12px",
                        border: inputCategory === cat ? "1.5px solid var(--ink-primary)" : "1.5px solid transparent",
                        backgroundColor: cat === "default" ? "var(--paper-border)" : 
                                        cat === "work" ? CATEGORY_COLORS.work : 
                                        cat === "personal" ? CATEGORY_COLORS.personal : CATEGORY_COLORS.important,
                        color: cat === "default" ? "var(--ink-primary)" : "#fff",
                        cursor: "pointer",
                        opacity: (activeTab === "range" && !rangeStart) ? 0.5 : 1
                      }}
                    >
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                  ))}
               </div>
               <button 
                  className="btn btn-primary" 
                  onClick={handleAddNote} 
                  disabled={(activeTab === "range" && !rangeStart) || !inputText.trim()}
                  style={{ padding: "6px 14px", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: "4px" }}
               >
                  <Plus size={14} /> Add
               </button>
            </div>
          </div>

          <div className="notes-actions" style={{ marginTop: "4px" }}>
            <span className="notes-char-count">{inputText.length} / 500</span>
            <div className="notes-btns">
              <button className="btn btn-ghost" onClick={processICS} title="Export ICS" aria-label="Export ICS" style={{ padding: "4px 10px", fontSize: "0.75rem" }}>
                <Download size={13} style={{ marginRight: 4 }} />
                Export Notes
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="status"
            aria-live="polite"
          >
            <CheckCircle size={16} style={{ color: "#4ade80" }} />
            Note added!
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
