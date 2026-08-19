import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import PublicLayout from "../layouts/PublicLayout";

import DateSelector from "../components/booking/DateSelector";
import TimeSlotGrid from "../components/booking/TimeSlotGrid";
import Button from "../components/ui/Button/Button";

import {
    cancelBooking,
    fetchAvailability,
    isPastSlot,
    getBookingByToken,
    rescheduleBooking,
    type Booking,
} from "../lib/bookingApi";

import styles from "./ManageBookingPage.module.css";

function formatMeetingType(meetingType: Booking["meetingType"]) {
    return meetingType === "zoom" ? "Zoom video call" : "Phone call";
}

function formatWhen(booking: Booking) {
    const date = new Date(`${booking.bookingDate}T00:00:00`);

    const formattedDate = date.toLocaleDateString("en-AU", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return `${formattedDate} · ${booking.startTime}`;
}

function ManageBookingPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";

    const [booking, setBooking] = useState<Booking | null>(null);
    const [status, setStatus] = useState<
        "loading" | "ready" | "not-found"
    >("loading");

    const [isRescheduling, setIsRescheduling] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [actionError, setActionError] = useState("");

    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [selectedTime, setSelectedTime] = useState("");

    useEffect(() => {
        if (!token) {
            setStatus("not-found");
            return;
        }

        getBookingByToken(token)
            .then(({ booking: loaded }) => {
                setBooking(loaded);
                setStatus("ready");
            })
            .catch(() => setStatus("not-found"));
    }, [token]);

    useEffect(() => {
        if (!isRescheduling) return;

        const controller = new AbortController();

        fetchAvailability(selectedDate, controller.signal)
            .then((data) => {
                const upcoming = data.slots.filter(
                    (time) => !isPastSlot(selectedDate, time),
                );
                setAvailableTimes(upcoming);
                setSelectedTime((current) =>
                    upcoming.includes(current) ? current : upcoming[0] || "",
                );

            })

            .catch((error) => {
                if (error.name !== "AbortError") {
                    console.error(error);
                    setAvailableTimes([]);
                    setSelectedTime("");
                }
            });

        return () => controller.abort();
    }, [isRescheduling, selectedDate]);

    function startReschedule() {
        if (!booking) return;

        setSelectedDate(new Date(`${booking.bookingDate}T00:00:00`));
        setSelectedTime(booking.startTime);
        setActionError("");
        setIsRescheduling(true);
    }

    async function confirmReschedule() {
        if (!selectedTime) return;

        setIsSaving(true);
        setActionError("");

        try {
            const { booking: updated } = await rescheduleBooking(
                token,
                selectedDate,
                selectedTime,
            );

            setBooking(updated);
            setIsRescheduling(false);
        } catch (error) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : "Unable to reschedule booking",
            );
        } finally {
            setIsSaving(false);
        }
    }

    async function handleCancel() {
        if (!booking) return;

        const confirmed = window.confirm(
            "Cancel this booking? This can't be undone.",
        );

        if (!confirmed) return;

        setIsSaving(true);
        setActionError("");

        try {
            const { booking: updated } = await cancelBooking(token);

            setBooking(updated);
        } catch (error) {
            setActionError(
                error instanceof Error ? error.message : "Unable to cancel booking",
            );
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <PublicLayout>
            <section className={styles.page}>
                <div className="container-app">
                    <div className={styles.hero}>
                        <h1>Manage your booking</h1>
                        <p>Reschedule or cancel your appointment with Shelly.</p>
                    </div>

                    <div className={styles.card}>
                        {status === "loading" && (
                            <p className={styles.state}>Loading your booking…</p>
                        )}

                        {status === "not-found" && (
                            <p className={styles.state}>
                                This booking link is invalid or has expired. Please check
                                your confirmation email for the latest link, or contact us
                                directly.
                            </p>
                        )}

                        {status === "ready" && booking && (
                            <>
                                <div className={styles.summary}>
                                    <div>
                                        <h2>{formatWhen(booking)}</h2>
                                        <p>{formatMeetingType(booking.meetingType)}</p>
                                        <p>
                                            {booking.client.first_name} {booking.client.last_name}
                                        </p>
                                    </div>

                                    <span
                                        className={`${styles.badge} ${booking.status === "confirmed"
                                            ? styles.badgeConfirmed
                                            : styles.badgeCancelled
                                            }`}
                                    >
                                        {booking.status === "confirmed"
                                            ? "Confirmed"
                                            : "Cancelled"}
                                    </span>
                                </div>

                                {booking.status === "cancelled" && (
                                    <p className={styles.state}>
                                        This booking has been cancelled. Head back to the
                                        booking page if you'd like to book a new time.
                                    </p>
                                )}

                                {booking.status === "confirmed" && !isRescheduling && (
                                    <div className={styles.actions}>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            onClick={startReschedule}
                                            disabled={isSaving}
                                        >
                                            Reschedule
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={handleCancel}
                                            disabled={isSaving}
                                        >
                                            Cancel booking
                                        </Button>
                                    </div>
                                )}

                                {booking.status === "confirmed" && isRescheduling && (
                                    <>
                                        <div className={styles.divider} />

                                        <div className={styles.scheduleGrid}>
                                            <DateSelector
                                                value={selectedDate}
                                                onChange={setSelectedDate}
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

                                        <div className={styles.rescheduleActions}>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                onClick={() => setIsRescheduling(false)}
                                                disabled={isSaving}
                                            >
                                                Back
                                            </Button>

                                            <Button
                                                type="button"
                                                onClick={confirmReschedule}
                                                disabled={isSaving || !selectedTime}
                                            >
                                                {isSaving ? "Saving…" : "Confirm new time"}
                                            </Button>
                                        </div>
                                    </>
                                )}

                                {actionError && (
                                    <p className={styles.errorText}>{actionError}</p>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}

export default ManageBookingPage;