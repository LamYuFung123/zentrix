import { useId } from "react";
import type { InputHTMLAttributes } from "react";
import styles from "./Input.module.css";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
}

function Input({
  label,
  helperText,
  error,
  id,
  className = "",
  required,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const descriptionId =
    error || helperText ? `${inputId}-description` : undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
        {required && <span className={styles.required}> *</span>}
      </label>

      <input
        id={inputId}
        className={`${styles.input} ${error ? styles.inputError : ""} ${className}`}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionId}
        {...props}
      />

      {error ? (
        <p id={descriptionId} className={styles.error}>
          {error}
        </p>
      ) : (
        helperText && (
          <p id={descriptionId} className={styles.helper}>
            {helperText}
          </p>
        )
      )}
    </div>
  );
}

export default Input;