import { useState } from "react";
import styles from "./DateSelector.module.css";

interface DateSelectorProps {
  value: Date;
  onChange: (date: Date) => void;
}

const weekdays = ["M", "T", "W", "T", "F", "S", "S"];

const LAST_SLOT_MINUTES = 16 * 60 + 30;

function firstBookableDate() {
  const now = new Date();

  const midnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const minutes = now.getHours() * 60 + now.getMinutes();

  if (minutes >= LAST_SLOT_MINUTES) {
    midnight.setDate(midnight.getDate() + 1);
  }

  return midnight;
}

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

  const earliest = firstBookableDate();

  const minTime = earliest.getTime();

  const minMonth = new Date(
    earliest.getFullYear(),
    earliest.getMonth(),
    1,
  );

  const atEarliestMonth =
    visibleMonth.getTime() <= minMonth.getTime();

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
    if (atEarliestMonth) return;

    setVisibleMonth(new Date(year, month - 1, 1));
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
            disabled={atEarliestMonth}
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

          const disabled =
            minTime !== null && date.getTime() < minTime;

          return (
            <button
              key={index}
              type="button"
              className={[
                selected ? styles.selected : "",
                disabled ? styles.disabled : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onChange(date)}
              disabled={disabled}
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

export { firstBookableDate };
export default DateSelector;