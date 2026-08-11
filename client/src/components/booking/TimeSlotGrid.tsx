import styles from "./TimeSlotGrid.module.css";

interface TimeSlotGridProps {
  date: Date;
  times: string[];
  value: string;
  onChange: (time: string) => void;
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
                    key={time}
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