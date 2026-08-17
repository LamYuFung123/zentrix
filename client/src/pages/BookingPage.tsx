import { useState } from "react";

import PublicLayout from "../layouts/PublicLayout";

import DateSelector from "../components/booking/DateSelector";
import TimeSlotGrid from "../components/booking/TimeSlotGrid";
import MeetingTypeSelector from "../components/booking/MeetingTypeSelector";
import type { MeetingType } from "../components/booking/MeetingTypeSelector";
import BookingDetailsForm from "../components/booking/BookingDetailsForm";

import styles from "./BookingPage.module.css";

const availableTimes = [
  "9:00 AM",
  "10:00 AM",
  "11:30 AM",
  "1:00 PM",
  "2:30 PM",
  "4:00 PM",
];

function BookingPage() {
    const [meetingType, setMeetingType] =
    useState<MeetingType>("zoom");

    const [selectedDate, setSelectedDate] =
    useState<Date>(new Date());

    const [selectedTime, setSelectedTime] =
    useState("10:00 AM");

    const formattedDate = selectedDate.toLocaleDateString(
    "en-AU",
    {
        weekday: "short",
        day: "numeric",
        month: "short",
    },
    );

    return (
        <PublicLayout>
            <section className={styles.page}>
                <div className="container-app">
                    <div className={styles.hero}>
                        <h1>Book an appointment</h1>
                        <p> Choose a convenient time for a 30 minute Zoom or phone call with Shelly.</p>
                    </div>

                    <div className={styles.bookingShell}>
                        <section className={styles.schedulePanel}>
                            <div className={styles.panelHeading}>
                                <div>
                                    <h2>Select a time</h2>
                                </div>
                            </div>

                            <div className={styles.scheduleGrid}>
                                <DateSelector
                                value={selectedDate}
                                onChange={setSelectedDate}
                                />

                                <TimeSlotGrid
                                date={selectedDate}
                                times={availableTimes}
                                value={selectedTime}
                                onChange={setSelectedTime}
                                />
                            </div>

                            <div className={styles.timezone}>
                                <span className={styles.timezoneIcon}>T</span>
                                Melbourne time (AEST)
                            </div>
                        </section>

                        <section className={styles.confirmPanel}>
                            <div className={styles.confirmHeading}>
                                <div>
                                    <h2>Confirm booking</h2>
                                    <p> {formattedDate} · {selectedTime} </p>
                                </div>

                                <span className={styles.confirmDuration}>
                                    30 minute appointment
                                </span>
                            </div>

                            <div className={styles.divider} />

                            <MeetingTypeSelector
                                value={meetingType}
                                onChange={setMeetingType}
                            />

                            <BookingDetailsForm
                                meetingType={meetingType}
                                date={selectedDate}
                                time={selectedTime}
                            />
                        </section>
                    </div>
                </div>
            </section>
        </PublicLayout>
  );
}

export default BookingPage;