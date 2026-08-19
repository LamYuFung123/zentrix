import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import PublicLayout from "../layouts/PublicLayout";
import DateSelector from "../components/booking/DateSelector";
import TimeSlotGrid from "../components/booking/TimeSlotGrid";
import Button from "../components/ui/Button/Button";

import { getSession, logout } from "../lib/authApi";
import { fetchAvailability, isPastSlot, type Booking } from "../lib/bookingApi";
import {
    adminCancelBooking,
    adminRescheduleBooking,
    fetchAdminBookings,
    fetchAdminContactMessages,
    type ContactMessage,
} from "../lib/adminApi";

import styles from "./AdminDashboardPage.module.css";

type Tab = "bookings" | "enquiries";

function formatMeetingType(meetingType: Booking["meetingType"]) {
    return meetingType === "zoom" ? "Zoom video call" : "Phone call";
}

function formatClientLine(booking: Booking) {
    const client = booking.client;

    if (!client) return "Client details unavailable";

    const name =
        [client.first_name, client.last_name].filter(Boolean).join(" ") ||
        "Unnamed client";
    const contact = [client.email, client.phone].filter(Boolean).join(" · ");

    return contact ? `${name} · ${contact}` : name;
}

function formatWhen(booking: Booking) {
    const date = new Date(`${booking.bookingDate}T00:00:00`);

    const formattedDate = date.toLocaleDateString("en-AU", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });

    return `${formattedDate} · ${booking.startTime}`;
}

function formatSubmittedAt(createdAt: string) {
    return new Date(createdAt).toLocaleString("en-AU", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

function AdminDashboardPage() {
    const navigate = useNavigate();

    const [authStatus, setAuthStatus] = useState<"loading" | "ready">(
        "loading",
    );
    const [email, setEmail] = useState<string | null>(null);
    const [tab, setTab] = useState<Tab>("bookings");

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [bookingsStatus, setBookingsStatus] = useState<
        "loading" | "ready" | "error"
    >("loading");

    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [messagesStatus, setMessagesStatus] = useState<
        "loading" | "ready" | "error"
    >("loading");

    const [reschedulingId, setReschedulingId] = useState<string | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [selectedTime, setSelectedTime] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [actionError, setActionError] = useState<Record<string, string>>({});

    useEffect(() => {
        getSession()
            .then(({ email }) => {
                setEmail(email);
                setAuthStatus("ready");
            })
            .catch(() => navigate("/admin/login", { replace: true }));
    }, [navigate]);

    useEffect(() => {
        if (authStatus !== "ready") return;

        fetchAdminBookings()
            .then(({ bookings }) => {
                setBookings(bookings);
                setBookingsStatus("ready");
            })
            .catch(() => setBookingsStatus("error"));

        fetchAdminContactMessages()
            .then(({ messages }) => {
                setMessages(messages);
                setMessagesStatus("ready");
            })
            .catch(() => setMessagesStatus("error"));
    }, [authStatus]);

    useEffect(() => {
        if (!reschedulingId) return;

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
    }, [reschedulingId, selectedDate]);

    async function handleLogout() {
        await logout();
        navigate("/admin/login", { replace: true });
    }

    function startReschedule(booking: Booking) {
        setReschedulingId(booking._id);
        setSelectedDate(new Date(`${booking.bookingDate}T00:00:00`));
        setSelectedTime(booking.startTime);
        setActionError((current) => ({ ...current, [booking._id]: "" }));
    }

    async function confirmReschedule(id: string) {
        if (!selectedTime) return;

        setIsSaving(true);
        setActionError((current) => ({ ...current, [id]: "" }));

        try {
            const { booking: updated } = await adminRescheduleBooking(
                id,
                selectedDate,
                selectedTime,
            );

            setBookings((current) =>
                current.map((booking) => (booking._id === id ? updated : booking)),
            );
            setReschedulingId(null);
        } catch (error) {
            setActionError((current) => ({
                ...current,
                [id]: error instanceof Error ? error.message : "Unable to reschedule",
            }));
        } finally {
            setIsSaving(false);
        }
    }

    async function handleCancel(id: string) {
        const confirmed = window.confirm(
            "Cancel this booking? The client will be notified by email.",
        );

        if (!confirmed) return;

        setIsSaving(true);
        setActionError((current) => ({ ...current, [id]: "" }));

        try {
            const { booking: updated } = await adminCancelBooking(id);

            setBookings((current) =>
                current.map((booking) => (booking._id === id ? updated : booking)),
            );
        } catch (error) {
            setActionError((current) => ({
                ...current,
                [id]: error instanceof Error ? error.message : "Unable to cancel",
            }));
        } finally {
            setIsSaving(false);
        }
    }

    if (authStatus === "loading") {
        return (
            <PublicLayout>
                <section className={styles.page}>
                    <p className={styles.state}>Checking your session…</p>
                </section>
            </PublicLayout>
        );
    }

    return (
        <PublicLayout>
            <section className={styles.page}>
                <div className={styles.header}>
                    <div>
                        <h1>Staff dashboard</h1>
                        <p>Logged in as {email}</p>
                    </div>

                    <Button type="button" variant="ghost" onClick={handleLogout}>
                        Log out
                    </Button>
                </div>

                <div className={styles.tabs}>
                    <button
                        type="button"
                        className={`${styles.tab} ${tab === "bookings" ? styles.tabActive : ""}`}
                        onClick={() => setTab("bookings")}
                    >
                        Bookings ({bookings.length})
                    </button>

                    <button
                        type="button"
                        className={`${styles.tab} ${tab === "enquiries" ? styles.tabActive : ""}`}
                        onClick={() => setTab("enquiries")}
                    >
                        Contact enquiries ({messages.length})
                    </button>
                </div>

                {tab === "bookings" && (
                    <div className={styles.panel}>
                        {bookingsStatus === "loading" && (
                            <p className={styles.state}>Loading bookings…</p>
                        )}

                        {bookingsStatus === "error" && (
                            <p className={styles.state}>Unable to load bookings.</p>
                        )}

                        {bookingsStatus === "ready" && bookings.length === 0 && (
                            <p className={styles.state}>No bookings yet.</p>
                        )}

                        {bookingsStatus === "ready" &&
                            bookings.map((booking) => (
                                <div key={booking._id} className={styles.card}>
                                    <div className={styles.row}>
                                        <div className={styles.rowInfo}>
                                            <h3>{formatWhen(booking)}</h3>
                                            <p>{formatMeetingType(booking.meetingType)}</p>
                                            <p>{formatClientLine(booking)}</p>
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

                                    {booking.status === "confirmed" &&
                                        reschedulingId !== booking._id && (
                                            <div className={styles.actions}>
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    onClick={() => startReschedule(booking)}
                                                    disabled={isSaving}
                                                >
                                                    Reschedule
                                                </Button>

                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    onClick={() => handleCancel(booking._id)}
                                                    disabled={isSaving}
                                                >
                                                    Cancel booking
                                                </Button>
                                            </div>
                                        )}

                                    {reschedulingId === booking._id && (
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
                                                    onClick={() => setReschedulingId(null)}
                                                    disabled={isSaving}
                                                >
                                                    Back
                                                </Button>

                                                <Button
                                                    type="button"
                                                    onClick={() => confirmReschedule(booking._id)}
                                                    disabled={isSaving || !selectedTime}
                                                >
                                                    {isSaving ? "Saving…" : "Confirm new time"}
                                                </Button>
                                            </div>
                                        </>
                                    )}

                                    {actionError[booking._id] && (
                                        <p className={styles.errorText}>
                                            {actionError[booking._id]}
                                        </p>
                                    )}
                                </div>
                            ))}
                    </div>
                )}

                {tab === "enquiries" && (
                    <div className={styles.panel}>
                        {messagesStatus === "loading" && (
                            <p className={styles.state}>Loading enquiries…</p>
                        )}

                        {messagesStatus === "error" && (
                            <p className={styles.state}>Unable to load contact enquiries.</p>
                        )}

                        {messagesStatus === "ready" && messages.length === 0 && (
                            <p className={styles.state}>No enquiries yet.</p>
                        )}

                        {messagesStatus === "ready" &&
                            messages.map((message) => (
                                <div key={message._id} className={styles.card}>
                                    <div className={styles.row}>
                                        <div className={styles.rowInfo}>
                                            <h3>
                                                {message.firstName} {message.surname}
                                            </h3>
                                            <p>
                                                {message.email}
                                                {message.phone ? ` · ${message.phone}` : ""}
                                            </p>
                                            {message.referral && (
                                                <p>Found us via: {message.referral}</p>
                                            )}
                                        </div>

                                        <span className={styles.badge}>
                                            {formatSubmittedAt(message.createdAt)}
                                        </span>
                                    </div>

                                    <p className={styles.messageBody}>{message.message}</p>
                                </div>
                            ))}
                    </div>
                )}
            </section>
        </PublicLayout>
    );
}

export default AdminDashboardPage;