export interface Holiday {
  name: string;
  color: string;
  emoji: string;
}

const year = new Date().getFullYear();

/**
 * Indian national & gazetted public holidays.
 * Lunar-calendar holidays use their 2026 Gregorian equivalents.
 * Key format: "YYYY-MM-DD"
 */
export const HOLIDAYS: Record<string, Holiday> = {
  // ── Restricted / National Holidays ──────────────────────────
  [`${year}-01-01`]: { name: "New Year's Day",          color: "#f59e0b", emoji: "🎉" },
  [`${year}-01-14`]: { name: "Makar Sankranti / Lohri", color: "#f97316", emoji: "🪁" },
  [`${year}-01-26`]: { name: "Republic Day",            color: "#f43f5e", emoji: "🇮🇳" },

  // ── February ─────────────────────────────────────────────────
  [`${year}-02-02`]: { name: "Vasant Panchami",         color: "#facc15", emoji: "🌼" },
  [`${year}-02-19`]: { name: "Chhatrapati Shivaji Jayanti", color: "#f97316", emoji: "⚔️" },

  // ── March ────────────────────────────────────────────────────
  [`${year}-03-08`]: { name: "Maha Shivaratri",         color: "#7c3aed", emoji: "🕉️" },
  [`${year}-03-29`]: { name: "Holi",                    color: "#ec4899", emoji: "🎨" },
  [`${year}-03-30`]: { name: "Dhulandi (Holi 2nd day)", color: "#a855f7", emoji: "🌈" },

  // ── April ────────────────────────────────────────────────────
  [`${year}-04-06`]: { name: "Ram Navami",              color: "#f59e0b", emoji: "🪔" },
  [`${year}-04-10`]: { name: "Good Friday",             color: "#64748b", emoji: "✝️" },
  [`${year}-04-14`]: { name: "Dr. Ambedkar Jayanti / Tamil New Year", color: "#3b82f6", emoji: "📖" },
  [`${year}-04-30`]: { name: "Eid ul-Fitr (Ramzan Eid)", color: "#22c55e", emoji: "🌙" },

  // ── May ──────────────────────────────────────────────────────
  [`${year}-05-01`]: { name: "Maharashtra Day / Labour Day", color: "#dc2626", emoji: "⚒️" },
  [`${year}-05-12`]: { name: "Buddha Purnima",          color: "#6366f1", emoji: "☸️" },

  // ── June ─────────────────────────────────────────────────────
  [`${year}-06-07`]: { name: "Eid ul-Adha (Bakrid)",   color: "#16a34a", emoji: "🐑" },

  // ── July ─────────────────────────────────────────────────────
  [`${year}-07-04`]: { name: "Muharram",                color: "#0ea5e9", emoji: "☪️" },

  // ── August ───────────────────────────────────────────────────
  [`${year}-08-15`]: { name: "Independence Day",        color: "#f43f5e", emoji: "🇮🇳" },
  [`${year}-08-20`]: { name: "Janmashtami",             color: "#a855f7", emoji: "🦚" },

  // ── September ────────────────────────────────────────────────
  [`${year}-09-04`]: { name: "Milad-un-Nabi / Id-e-Milad", color: "#22c55e", emoji: "🌙" },
  [`${year}-09-09`]: { name: "Ganesh Chaturthi",        color: "#f97316", emoji: "🐘" },

  // ── October ──────────────────────────────────────────────────
  [`${year}-10-02`]: { name: "Gandhi Jayanti",          color: "#16a34a", emoji: "🕊️" },
  [`${year}-10-20`]: { name: "Dussehra (Vijaya Dashami)", color: "#dc2626", emoji: "🏹" },
  [`${year}-10-31`]: { name: "Sardar Patel Jayanti / Halloween", color: "#b45309", emoji: "🌾" },

  // ── November ─────────────────────────────────────────────────
  [`${year}-11-09`]: { name: "Diwali (Lakshmi Puja)",   color: "#f59e0b", emoji: "🪔" },
  [`${year}-11-10`]: { name: "Govardhan Puja",          color: "#facc15", emoji: "🌸" },
  [`${year}-11-11`]: { name: "Bhai Dooj",               color: "#ec4899", emoji: "🤝" },
  [`${year}-11-15`]: { name: "Guru Nanak Jayanti",      color: "#f97316", emoji: "🙏" },

  // ── December ─────────────────────────────────────────────────
  [`${year}-12-25`]: { name: "Christmas Day",           color: "#dc2626", emoji: "🎅" },
  [`${year}-12-31`]: { name: "New Year's Eve",          color: "#7c3aed", emoji: "🥂" },
};
