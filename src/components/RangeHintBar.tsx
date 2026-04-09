import { X } from "lucide-react";
import { MONTH_NAMES } from "@/lib/calendarUtils";

interface Props {
  rangeStart: Date | null;
  rangeEnd: Date | null;
  selectionStep: "idle" | "selecting";
  onClear: () => void;
}

function fmt(d: Date) {
  const monthNamesShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${monthNamesShort[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export default function RangeHintBar({ rangeStart, rangeEnd, selectionStep, onClear }: Props) {
  const hint = selectionStep === "selecting"
    ? `✦ Click to set the end date…`
    : rangeStart && rangeEnd
      ? null  // show badge instead
      : rangeStart
        ? `✦ Click to set the end date…`
        : `✦ Click a day to start your range selection`;

  if (!rangeStart && selectionStep === "idle") {
    return (
      <div className="range-hint" aria-live="polite">
        <span>{`✦ Click a day to start selecting a date range`}</span>
      </div>
    );
  }

  return (
    <div className="range-hint" aria-live="polite">
      {rangeStart && (
        <span className="range-hint__badge">
          <span className="range-hint__dot" />
          {fmt(rangeStart)}
        </span>
      )}

      {rangeStart && rangeEnd && (
        <>
          <span style={{ color: "var(--ink-muted)" }}>→</span>
          <span className="range-hint__badge">
            <span className="range-hint__dot" />
            {fmt(rangeStart < rangeEnd ? rangeEnd : rangeStart)}
          </span>
          <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>
            {Math.abs(Math.round((rangeEnd.getTime() - rangeStart.getTime()) / 86400000))} days
          </span>
        </>
      )}

      {hint && <span style={{ color: "var(--ink-muted)" }}>{hint}</span>}

      {rangeStart && (
        <button className="range-hint__clear" onClick={onClear} aria-label="Clear date range">
          <X size={11} /> Clear
        </button>
      )}
    </div>
  );
}
