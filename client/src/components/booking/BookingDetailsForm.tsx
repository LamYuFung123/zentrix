import { useState, SubmitEvent } from "react";

import Input from "../ui/Input/Input";
import Button from "../ui/Button/Button";

import type { MeetingType } from "./MeetingTypeSelector";

import styles from "./BookingDetailsForm.module.css";

interface BookingDetailsFormProps {
  meetingType: MeetingType;
  date: Date;
  time: string;
}

function toApiDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function BookingDetailsForm({
  meetingType,
  date,
  time,
}: BookingDetailsFormProps) {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    try {
      const response = await fetch(
        "http://localhost:5050/api/bookings",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            date: toApiDate(date),
            time,
            meetingType,
            customer: {
              name,
              ...(meetingType === "zoom"
                ? { email: contact }
                : { phone: contact }),
              note,
            },
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        const message =
          data.details?.join("\n") ||
          data.error ||
          "Unable to create booking";

        throw new Error(message);
      }

      console.log("Booking created:", data.booking);
      alert("Your booking has been confirmed.");
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to create booking",
      );
    }
  }

  const isZoom = meetingType === "zoom";

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
    >
      <Input
        label="Name"
        name="name"
        value={name}
        onChange={(event) =>
          setName(event.target.value)
        }
        placeholder="Your name"
        autoComplete="name"
        required
      />

      <Input
        label={isZoom ? "Email" : "Mobile"}
        name={isZoom ? "email" : "mobile"}
        type={isZoom ? "email" : "tel"}
        value={contact}
        onChange={(event) =>
          setContact(event.target.value)
        }
        placeholder={
          isZoom
            ? "name@email.com"
            : "04xx xxx xxx"
        }
        autoComplete={isZoom ? "email" : "tel"}
        required
      />

      <div className={styles.noteField}>
        <label htmlFor="booking-note">
          Note <span>Optional</span>
        </label>

        <textarea
          id="booking-note"
          value={note}
          onChange={(event) =>
            setNote(event.target.value)
          }
          placeholder="Add a short note"
        />
      </div>

      <div className={styles.reminder}>
        <span>✓</span>
        Reminders will be automatically sent before
        your meeting.
      </div>

      <Button type="submit" fullWidth>
        Confirm booking
      </Button>

      <p className={styles.footerNote}>
        You can cancel or reschedule from your
        confirmation email.
      </p>
    </form>
  );
}

export default BookingDetailsForm;