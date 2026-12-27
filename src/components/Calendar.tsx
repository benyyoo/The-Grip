import { useState } from "react";

const toIsoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

type CalendarProps = {
  value: string;
  marked: string[];
  onPick: (date: string) => void;
};

export default function Calendar({ value, marked, onPick }: CalendarProps) {
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const emptyDays = (visibleMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0,
  ).getDate();

  const changeMonth = (offset: number) => {
    setVisibleMonth(
      new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1),
    );
  };

  return (
    <div className="cal">
      <header>
        <button type="button" onClick={() => changeMonth(-1)}>‹</button>
        <b>{visibleMonth.toLocaleDateString("bs-Latn", { month: "long", year: "numeric" })}</b>
        <button type="button" onClick={() => changeMonth(1)}>›</button>
      </header>
      <div className="grid">
        {["Po", "Ut", "Sr", "Če", "Pe", "Su", "Ne"].map((dayName) => (
          <small key={dayName}>{dayName}</small>
        ))}
        {Array.from({ length: emptyDays }, (_, index) => <span key={`empty-${index}`} />)}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const date = toIsoDate(
            new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), index + 1),
          );
          const className = [date === value ? "sel" : "", marked.includes(date) ? "has" : ""]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              type="button"
              key={date}
              disabled={date < toIsoDate(new Date())}
              className={className}
              onClick={() => onPick(date)}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
