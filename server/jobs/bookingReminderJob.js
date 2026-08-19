import { getBookingsCollection } from "../models/booking.js";
import { melbourneWallTimeToUtcDate } from "../utils/melbourneTime.js";
import { signManageToken } from "../utils/manageToken.js";
import { sendBookingReminderEmail } from "../services/emailService.js";

const REMINDER_LEAD_MINUTES = 24 * 60;

const REMINDER_WINDOW_MINUTES = 30;

const CHECK_INTERVAL_MS = 15 * 60 * 1000;

async function checkAndSendReminders() {
    let candidates;

    try {
        candidates = await getBookingsCollection()
            .find({
                status: "confirmed",
                // Matches both "field was never set" (new bookings) and
                // "explicitly reset to null" (after a reschedule).
                reminder24hSentAt: null,
            })
            .toArray();
    } catch (error) {
        console.error("Unable to load bookings for reminder check:", error);
        return;
    }

    const now = Date.now();

    for (const booking of candidates) {
        let startUtc;

        try {
            startUtc = melbourneWallTimeToUtcDate(
                booking.bookingDate,
                booking.startTime,
            );
        } catch (error) {
            console.error(
                `Unable to compute start time for booking ${booking._id}:`,
                error,
            );
            continue;
        }

        const minutesUntil = (startUtc.getTime() - now) / 60000;

        const inWindow =
            minutesUntil > 0 &&
            minutesUntil <= REMINDER_LEAD_MINUTES &&
            minutesUntil > REMINDER_LEAD_MINUTES - REMINDER_WINDOW_MINUTES;

        if (!inWindow) continue;

        const manageToken = signManageToken(booking._id);
        const result = await sendBookingReminderEmail(booking, manageToken);

        if (!result.sent) {
            console.error(
                `Unable to send 24h reminder for booking ${booking._id} — will retry next check.`,
            );
            continue;
        }

        await getBookingsCollection().updateOne(
            { _id: booking._id },
            { $set: { reminder24hSentAt: new Date() } },
        );
    }
}

export function startBookingReminderJob() {
    checkAndSendReminders().catch((error) =>
        console.error("Booking reminder check failed:", error),
    );

    setInterval(() => {
        checkAndSendReminders().catch((error) =>
            console.error("Booking reminder check failed:", error),
        );
    }, CHECK_INTERVAL_MS);
}