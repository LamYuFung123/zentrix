import styles from "./MeetingTypeSelector.module.css";

export type MeetingType = "zoom" | "phone";

interface MeetingTypeSelectorProps {
  value: MeetingType;
  onChange: (type: MeetingType) => void;
}

function MeetingTypeSelector({
  value,
  onChange,
}: MeetingTypeSelectorProps) {
  return (
    <fieldset className={styles.fieldset}>
        <legend>
            Meeting Method <span className={styles.required}>*</span>
        </legend>

        <div className={styles.options}>
            <button
                type="button"
                className={
                value === "zoom" ? styles.selected : ""
                }
                onClick={() => onChange("zoom")}
                aria-pressed={value === "zoom"}
            >
                <span className={styles.icon}>Z</span>

                <span>
                    <strong>Zoom</strong>
                    <small>Video meeting</small>
                </span>
            </button>

            <button
                type="button"
                className={
                value === "phone" ? styles.selected : ""
                }
                onClick={() => onChange("phone")}
                aria-pressed={value === "phone"}
            >
                <span className={styles.icon}>P</span>

                <span>
                    <strong>Phone</strong>
                    <small>We call you</small>
                </span>
            </button>
        </div>
    </fieldset>
  );
}

export default MeetingTypeSelector;