"use client";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, CalendarDays } from "lucide-react";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { NotePayload, CATEGORY_COLORS, parseTimeFromText } from "@/lib/calendarUtils";
import { sound } from "@/lib/soundEngine";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectEvent: (dateString: string) => void;
}

export default function AgendaDrawer({ isOpen, onClose, onSelectEvent }: Props) {
  const [notes, setNotes] = useLocalStorage<Record<string, NotePayload[]>>("cal-notes-v3", {});
  const [searchTerm, setSearchTerm] = useState("");

  const [confirmClear, setConfirmClear] = useState(false);

  const filteredEvents = useMemo(() => {
    const term = searchTerm.toLowerCase();
    
    // Flatten array: each event is { key, note }
    const allEvents: Array<{ key: string, note: NotePayload }> = [];
    
    Object.entries(notes).forEach(([key, noteArray]) => {
      noteArray.forEach((note) => {
        if (!note.text) return;
        if (!term || note.text.toLowerCase().includes(term) || key.includes(term)) {
          allEvents.push({ key, note });
        }
      });
    });

    // Sort chronologically by date string key, then functionally by time-of-day
    return allEvents.sort((a, b) => {
       const keyDiff = a.key.localeCompare(b.key);
       if (keyDiff !== 0) return keyDiff;
       return parseTimeFromText(a.note.text) - parseTimeFromText(b.note.text);
    });
  }, [notes, searchTerm]);

  const handleClearEverything = () => {
     if (!confirmClear) {
        sound.playTick();
        setConfirmClear(true);
        setTimeout(() => setConfirmClear(false), 3000);
     } else {
        sound.playSwoosh();
        setNotes({});
        setConfirmClear(false);
     }
  };

  const toggleNoteCompletion = (key: string, id: string) => {
    sound.playTick();
    setNotes((prev) => {
      const nextArray = (prev[key] || []).map(n => 
         n.id === id ? { ...n, completed: !n.completed } : n
      );
      return { ...prev, [key]: nextArray };
    });
  };

  const stats = useMemo(() => {
    let total = 0;
    let completed = 0;
    Object.values(notes).forEach(arr => {
      arr.forEach(n => {
        total++;
        if (n.completed) completed++;
      });
    });
    return { total, completed };
  }, [notes]);

  const highlightMatch = (text: string, term: string) => {
    if (!term) return text;
    const parts = text.split(new RegExp(`(${term})`, "gi"));
    return parts.map((part, i) => 
      part.toLowerCase() === term.toLowerCase() ? (
        <mark key={i} style={{ backgroundColor: "var(--accent-light)", color: "inherit", padding: "0 2px", borderRadius: "2px" }}>{part}</mark>
      ) : part
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
              zIndex: 998,
              cursor: "pointer"
            }}
          />
          <motion.section
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="agenda-drawer"
            role="dialog"
            aria-label="Agenda and Search"
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: "100%",
              maxWidth: "400px",
              background: "var(--paper-surface)",
              boxShadow: "-4px 0 24px rgba(0,0,0,0.15)",
              zIndex: 999,
              display: "flex",
              flexDirection: "column",
              borderLeft: "1.5px solid var(--paper-border)"
            }}
          >
            <div style={{ padding: "20px", borderBottom: "1.5px solid var(--paper-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                 <h2 style={{ fontSize: "1.2rem", fontFamily: "var(--font-display)", margin: 0 }}>Agenda</h2>
                 {Object.keys(notes || {}).length > 0 && (
                   <button 
                     onClick={handleClearEverything}
                     style={{ 
                       background: confirmClear ? "#ef4444" : "transparent",
                       border: confirmClear ? "1px solid #ef4444" : "1px solid var(--ink-disabled)", 
                       color: confirmClear ? "#fff" : "var(--ink-muted)", 
                       padding: "2px 8px", 
                       fontSize: "0.7rem", 
                       borderRadius: "12px", 
                       cursor: "pointer", 
                       transition: "all var(--transition)" 
                     }}
                     onMouseEnter={(e) => { 
                       if(!confirmClear) { 
                         sound.playTick(); 
                         e.currentTarget.style.color = "var(--ink-primary)"; 
                         e.currentTarget.style.borderColor = "var(--ink-primary)"; 
                       } 
                     }}
                     onMouseLeave={(e) => { 
                       if(!confirmClear) { 
                         e.currentTarget.style.color = "var(--ink-muted)"; 
                         e.currentTarget.style.borderColor = "var(--ink-disabled)"; 
                       } 
                     }}
                   >
                     {confirmClear ? "Are you sure?" : "Clear Universe"}
                   </button>
                 )}
              </div>
              <button 
                className="icon-btn" 
                onClick={onClose} 
                aria-label="Close agenda" 
                onMouseEnter={() => sound.playTick()}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: "16px", borderBottom: "1.5px solid var(--paper-border)", background: "var(--accent-faint)" }}>
               <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)", marginBottom: "4px", display: "flex", justifyContent: "space-between" }}>
                  <span>Productivity Hub</span>
                  <span>{stats.completed} / {stats.total} tasks done</span>
               </div>
               <div style={{ width: "100%", height: "4px", background: "var(--paper-border)", borderRadius: "2px", overflow: "hidden" }}>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(stats.completed / (stats.total || 1)) * 100}%` }}
                    style={{ height: "100%", background: "var(--accent)" }} 
                  />
               </div>
            </div>

            <div style={{ padding: "16px", borderBottom: "1.5px solid var(--paper-border)" }}>
              <div style={{ position: "relative" }}>
                <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--ink-muted)" }} />
                <input
                  type="text"
                  placeholder="Search events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px 10px 36px",
                    borderRadius: "var(--radius-md)",
                    border: "1.5px solid var(--paper-border)",
                    background: "var(--paper-bg)",
                    fontSize: "0.9rem",
                    color: "var(--ink-primary)",
                    outline: "none"
                  }}
                />
              </div>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
              {filteredEvents.length === 0 ? (
                <div style={{ textAlign: "center", color: "var(--ink-muted)", marginTop: "40px" }}>
                  <CalendarDays size={32} style={{ margin: "0 auto 12px", opacity: 0.5 }} />
                  <p>No events found.</p>
                </div>
              ) : (
                filteredEvents.map(({ key, note }) => {
                  const badgeColor = note.category ? CATEGORY_COLORS[note.category] : CATEGORY_COLORS.default;
                  return (
                    <div
                      key={note.id}
                      style={{
                        background: "var(--paper-bg)",
                        padding: "16px",
                        borderRadius: "var(--radius-md)",
                        border: "1.5px solid var(--paper-border)",
                        borderLeft: `4px solid ${badgeColor}`,
                        cursor: "default",
                        transition: "all var(--transition)",
                        opacity: note.completed ? 0.6 : 1,
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "12px"
                      }}
                    >
                      <button
                        onClick={() => toggleNoteCompletion(key, note.id)}
                        className="icon-btn"
                        style={{ 
                          width: "20px", height: "20px", flexShrink: 0, padding: 0, borderRadius: "50%", 
                          background: note.completed ? badgeColor : "transparent", 
                          border: `1.5px solid ${badgeColor}`, 
                          color: "var(--paper-surface)",
                          marginTop: "2px",
                          cursor: "pointer"
                        }}
                      >
                         {note.completed && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ width: "12px", height: "12px", display: "block", margin: "0 auto" }}><polyline points="20 6 9 17 4 12" /></svg>}
                      </button>

                      <div 
                        style={{ flex: 1, cursor: "pointer" }}
                        onClick={() => {
                          sound.playPop();
                          onSelectEvent(key);
                          onClose();
                        }}
                      >
                        <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--ink-muted)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          {highlightMatch(key.replace(/~/g, " to "), searchTerm)}
                        </div>
                        <div style={{ fontSize: "0.9rem", lineHeight: 1.4, textDecoration: note.completed ? "line-through" : "none" }}>
                          {highlightMatch(note.text, searchTerm)}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
