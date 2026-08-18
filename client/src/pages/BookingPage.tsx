import { useEffect, useState } from "react";

import PublicLayout from "../layouts/PublicLayout";

import DateSelector, { firstBookableDate } from "../components/booking/DateSelector";
import TimeSlotGrid from "../components/booking/TimeSlotGrid";
import MeetingTypeSelector from "../components/booking/MeetingTypeSelector";
import type { MeetingType } from "../components/booking/MeetingTypeSelector";
import BookingDetailsForm from "../components/booking/BookingDetailsForm";

import styles from "./BookingPage.module.css";

function toApiDate(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}

function BookingPage() {
    const [meetingType, setMeetingType] =
        useState<MeetingType>("zoom");

    const [selectedDate, setSelectedDate] = useState<Date>(firstBookableDate);

    const [availableTimes, setAvailableTimes] = useState<string[]>([]);

    const [selectedTime, setSelectedTime] = useState("");

    const formattedDate = selectedDate.toLocaleDateString(
        "en-AU",
        {
            weekday: "short",
            day: "numeric",
            month: "short",
        },
    );

    function handleDateChange(date: Date) {
        if (date.getTime() < firstBookableDate().getTime()) return;
        setSelectedDate(date);
    }


    useEffect(() => {
        const controller = new AbortController();

        async function loadAvailability() {
            const response = await fetch(
                `http://localhost:5050/api/bookings/availability?date=${toApiDate(selectedDate)}`,
                { signal: controller.signal },
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to load availability");
            }

            setAvailableTimes(data.slots);

            setSelectedTime((current) =>
                data.slots.includes(current)
                    ? current
                    : data.slots[0] || "",
            );
        }

        loadAvailability().catch((error) => {
            if (error.name !== "AbortError") {
                console.error(error);
                setAvailableTimes([]);
                setSelectedTime("");
            }
        });

        return () => controller.abort();
    }, [selectedDate]);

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
                                    onChange={handleDateChange}
                                />
                            </div>
                            <div className={styles.scheduleGrid}>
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