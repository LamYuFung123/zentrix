import styles from "./TimeSlotGrid.module.css";

interface TimeSlotGridProps {
  date: Date;
  times: string[];
  value: string;
  onChange: (time: string) => void;
}

function formatTime(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
}

function TimeSlotGrid({
  date,
  times,
  value,
  onChange,
}: TimeSlotGridProps) {
  const heading = date.toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div>
      <h3 className={styles.heading}>
        {heading}
      </h3>

        <div className={styles.times}>
        {times.map((time) => {
            const selected = time === value;

            return (
                <button
                    key={formatTime(time)}
                    type="button"
                    className={
                    selected ? styles.selected : ""
                    }
                    onClick={() => onChange(time)}
                    aria-pressed={selected}
                >
                    {time}
                </button>
            );
        })}
        </div>
    </div>
  );
}

export default TimeSlotGrid;