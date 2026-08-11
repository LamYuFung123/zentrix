import { useState } from "react";
import styles from "./DateSelector.module.css";

interface DateSelectorProps {
  value: Date;
  onChange: (date: Date) => void;
}

const weekdays = ["M", "T", "W", "T", "F", "S", "S"];

function sameDate(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function DateSelector({
  value,
  onChange,
}: DateSelectorProps) {
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(value.getFullYear(), value.getMonth(), 1),
  );

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();

  const firstDay =
    (new Date(year, month, 1).getDay() + 6) % 7;

  const daysInMonth =
    new Date(year, month + 1, 0).getDate();

  const daysInPreviousMonth =
    new Date(year, month, 0).getDate();

  const monthName = visibleMonth.toLocaleDateString(
    "en-AU",
    {
      month: "long",
      year: "numeric",
    },
  );

  const calendarCells = Array.from(
    { length: 42 },
    (_, index) => {
      const day = index - firstDay + 1;

      if (day < 1) {
        return {
          day: daysInPreviousMonth + day,
          currentMonth: false,
        };
      }

      if (day > daysInMonth) {
        return {
          day: day - daysInMonth,
          currentMonth: false,
        };
      }

      return {
        day,
        currentMonth: true,
      };
    },
  );

  function previousMonth() {
    setVisibleMonth(
      new Date(year, month - 1, 1),
    );
  }

  function nextMonth() {
    setVisibleMonth(
      new Date(year, month + 1, 1),
    );
  }

  return (
    <div className={styles.calendar}>
        <div className={styles.header}>
            <strong>{monthName}</strong>

            <div className={styles.controls}>
                <button
                type="button"
                onClick={previousMonth}
                aria-label="Previous month"
                >
                    &lt;
                </button>

                <button
                type="button"
                onClick={nextMonth}
                aria-label="Next month"
                >
                    &gt;
                </button>
            </div>
        </div>

            <div className={styles.weekdays}>
            {weekdays.map((day, index) => (
                <span key={`${day}-${index}`}>
                {day}
                </span>
            ))}
            </div>

            <div className={styles.days}>
            {calendarCells.map((cell, index) => {
                if (!cell.currentMonth) {
                    return (
                        <span
                        key={index}
                        className={styles.otherMonth}
                        >
                        {cell.day}
                        </span>
                    );
                }

                const date = new Date(
                year,
                month,
                cell.day,
                );

                const selected = sameDate(date, value);

                return (
                    <button
                        key={index}
                        type="button"
                        className={
                        selected ? styles.selected : ""
                        }
                        onClick={() => onChange(date)}
                        aria-pressed={selected}
                    >
                        {cell.day}
                    </button>
                );
            })}
        </div>
    </div>
  );
}

export default DateSelector;