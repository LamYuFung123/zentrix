import {
    getBookingIndexes,
    getBookingsCollection
} from "../models/booking.js"

import { ObjectId } from "mongodb";

import {
    signManageToken,
    verifyManageToken,
} from "../utils/manageToken.js"

import { isStaffEmail } from "../models/broker.js";

import {
    sendBusinessNotificationEmail,
    sendBookingCancelledEmail,
    sendBookingConfirmationEmail,
    sendBookingRescheduledEmail,
} from "../services/emailService.js";

import clientController from "./clientController.js";

const SLOT_DURATION_MINUTES = 30;
const BUSINESS_DAY_START_MINUTES = 9 * 60; // 9:00 AM
const BUSINESS_DAY_END_MINUTES = 17 * 60; // 5:00 PM
const MELBOURNE_TIME_ZONE = "Australia/Melbourne";

function getMelbourneNow() {
    const parts = new Intl.DateTimeFormat("en-AU", {
        timeZone: MELBOURNE_TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(new Date());

    const value = {};

    for (const part of parts) {
        value[part.type] = part.value;
    }

    return {
        date: `${value.year}-${value.month}-${value.day}`,
        minutes: Number(value.hour) * 60 + Number(value.minute),
    };
}

function isPastDate(date, now = getMelbourneNow()) {
    return date < now.date;
}

function isPastSlot(date, time, now = getMelbourneNow()) {
    if (isPastDate(date, now)) return true;
    if (date > now.date) return false;

    const minutes = timeToMinutes(time);

    return minutes === null || minutes <= now.minutes;
}

function isValidBookingDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const date = new Date(`${value}T00:00:00Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().startsWith(value)
    );
}

function minutesToTime(minutes) {
    const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
    const minute = String(minutes % 60).padStart(2, "0");

    return `${hour}:${minute}`;
}

function timeToMinutes(time) {
    const match =
        typeof time === "string" &&
        /^(\d{2}):(\d{2})$/.exec(time);

    if (!match) return null;

    const hours = Number(match[1]);
    const minutes = Number(match[2]);

    if (hours > 23 || minutes > 59) return null;

    return hours * 60 + minutes;
}

function isBookableSlot(time) {
    const minutes = timeToMinutes(time);

    return (
        minutes !== null &&
        minutes >= BUSINESS_DAY_START_MINUTES &&
        minutes + SLOT_DURATION_MINUTES <= BUSINESS_DAY_END_MINUTES &&
        (minutes - BUSINESS_DAY_START_MINUTES) %
        SLOT_DURATION_MINUTES ===
        0
    );
}

function createAllSlots() {
    const slots = [];

    for (
        let minutes = BUSINESS_DAY_START_MINUTES;
        minutes + SLOT_DURATION_MINUTES <= BUSINESS_DAY_END_MINUTES;
        minutes += SLOT_DURATION_MINUTES
    ) {
        slots.push(minutesToTime(minutes));
    }

    return slots;
}

async function requirePrimaryBroker(res, action) {
    const email = String(process.env.PRIMARY_BROKER_EMAIL || "")
        .trim()
        .toLowerCase();

    if (!email || !(await isStaffEmail(email))) {
        console.error(
            `PRIMARY_BROKER_EMAIL is not set to an active broker — unable to ${action}. ` +
            "Set PRIMARY_BROKER_EMAIL in server/.env to a broker's email " +
            "(add one first with: node server/scripts/manageBrokers.js add <email>).",
        );

        res.status(500).json({
            error: "Booking is not available right now. Please contact us directly.",
        });

        return null;
    }

    return { email };
}

function validateBookingInput(body) {
    const { date, time, meetingType, client } = body;
    const errors = [];

    if (!isValidBookingDate(date)) {
        errors.push("date must be a valid YYYY-MM-DD value");
    }

    if (!isBookableSlot(time)) {
        errors.push(
            "time must be an available 30-minute business-hours slot",
        );
    } else if (isValidBookingDate(date) && isPastSlot(date, time)) {
        errors.push("time must be in the future");
    }

    if (!["zoom", "phone"].includes(meetingType)) {
        errors.push("meetingType must be either zoom or phone");
    }

    if (!client?.first_name?.trim()) {
        errors.push("client first name is required");
    }

    if (!client?.last_name?.trim()) {
        errors.push("client last name is required");
    }

    if (!client?.email?.trim()) {
        errors.push("client email is required");
    }

    if (!client?.phone?.trim()) {
        errors.push("client phone is required");
    }

    return errors;
}

// Validates a reschedule request's date/time. Returns an error message
// string, or null if it's fine. Shared by the customer (token) and staff
// (id) reschedule endpoints so the rules can't drift between them.
function validateRescheduleInput(date, time) {
    if (!isValidBookingDate(date)) {
        return "date must be a valid YYYY-MM-DD value";
    }

    if (!isBookableSlot(time)) {
        return "time must be an available 30-minute business-hours slot";
    }

    if (isPastSlot(date, time)) {
        return "time must be in the future";
    }

    return null;
}

export async function getAvailability(req, res) {
    const { date } = req.query;

    if (!isValidBookingDate(date)) {
        return res.status(400).json({
            error: "date must be a valid YYYY-MM-DD value",
        });
    }

    try {
        const primaryBroker = await requirePrimaryBroker(
            res,
            "load availability",
        );

        if (!primaryBroker) return;

        const confirmedBookings = await getBookingsCollection()
            .find(
                {
                    brokerId: primaryBroker.email,
                    bookingDate: date,
                    status: "confirmed",
                },
                {
                    projection: {
                        startTime: 1,
                    },
                },
            )
            .toArray();

        const unavailableTimes = new Set(
            confirmedBookings.map((booking) => booking.startTime),
        );

        const now = getMelbourneNow();

        if (isPastDate(date, now)) {
            return res.json({
                date,
                timeZone: MELBOURNE_TIME_ZONE,
                slotDurationMinutes: SLOT_DURATION_MINUTES,
                slots: [],
            });
        }

        return res.json({
            date,
            timeZone: MELBOURNE_TIME_ZONE,
            slotDurationMinutes: SLOT_DURATION_MINUTES,
            slots: createAllSlots().filter(
                (time) => !unavailableTimes.has(time) &&
                    !isPastSlot(date, time, now),
            ),
        });
    } catch (error) {
        console.error("Unable to load booking availability:", error);

        return res.status(500).json({
            error: "Unable to load booking availability",
        });
    }
}

export async function createBooking(req, res) {
    const errors = validateBookingInput(req.body);

    if (errors.length > 0) {
        return res.status(400).json({
            error: "Invalid booking",
            details: errors,
        });
    }

    try {
        const primaryBroker = await requirePrimaryBroker(
            res,
            "create a booking",
        );

        if (!primaryBroker) return;

        await getBookingIndexes();

        const { date, time, meetingType, note, client } = req.body;

        const savedClient = await clientController.findOrCreate(
            client,
            meetingType
        );
        const startMinutes = timeToMinutes(time);

        const booking = {
            brokerId: primaryBroker.email,
            clientId: savedClient._id,
            bookingDate: date,
            startTime: time,
            endTime: minutesToTime(
                startMinutes + SLOT_DURATION_MINUTES,
            ),
            durationMinutes: SLOT_DURATION_MINUTES,
            timeZone: MELBOURNE_TIME_ZONE,
            meetingType,
            note: note?.trim() || "",

            client: {
                first_name: client.first_name.trim(),
                last_name: client.last_name.trim(),
                email: client.email.trim(),
                phone: client.phone.trim(),
            },

            status: "confirmed",

            icsSequence: 0,

            // Future Microsoft Graph / Outlook integration point.
            /*
            calendar: {
            },
            */

            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await getBookingsCollection().insertOne(
            booking,
        );

        const savedBooking = {
            ...booking,
            _id: result.insertedId,
        };

        try {
            const manageToken = signManageToken(result.insertedId);

            sendBookingConfirmationEmail(savedBooking, manageToken).catch(
                (error) =>
                    console.error(
                        "Unable to send booking confirmation email:",
                        error,
                    ),
            );

            sendBusinessNotificationEmail(savedBooking, manageToken).catch(
                (error) =>
                    console.error(
                        "Unable to send business notification email:",
                        error,
                    ),
            );

        } catch (error) {
            console.error(
                "Unable to prepare booking confirmation email:",
                error,
            );
        }

        return res.status(201).json({
            booking: savedBooking,
        });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({
                error:
                    "This time slot has just been booked. Please choose another time.",
            });
        }

        console.error("Unable to create booking:", error);

        return res.status(500).json({
            error: "Unable to create booking",
        });
    }
}

// Resolves a manage-booking token to the confirmed booking it refers to,
// or null if the token is invalid/expired or the booking can no longer be
// managed (not found).
async function resolveManageableBooking(token) {
    const bookingId = verifyManageToken(token);

    if (!bookingId || !ObjectId.isValid(bookingId)) {
        return null;
    }

    const booking = await getBookingsCollection().findOne({
        _id: new ObjectId(bookingId),
    });

    if (!booking) {
        return null;
    }

    return booking;
}

export async function getBookingByToken(req, res) {
    try {
        const booking = await resolveManageableBooking(req.params.token);

        if (!booking) {
            return res.status(404).json({
                error: "This booking link is invalid or has expired.",
            });
        }

        return res.json({ booking });
    } catch (error) {
        console.error("Unable to load booking:", error);

        return res.status(500).json({
            error: "Unable to load booking",
        });
    }
}

// ---- Shared reschedule/cancel logic --------------------------------------
//
// Used by both the customer-facing (manage-token) and staff-facing (admin,
// by booking id) endpoints below, so the two paths can never drift apart.

async function applyReschedule(booking, date, time) {
    if (booking.status !== "confirmed") {
        return {
            ok: false,
            status: 409,
            error: "This booking has already been cancelled.",
        };
    }

    await getBookingIndexes();

    const startMinutes = timeToMinutes(time);
    const previous = {
        bookingDate: booking.bookingDate,
        startTime: booking.startTime,
        timeZone: booking.timeZone,
    };

    const nextIcsSequence = (booking.icsSequence ?? 0) + 1;

    const updateResult = await getBookingsCollection().updateOne(
        { _id: booking._id, status: "confirmed" },
        {
            $set: {
                bookingDate: date,
                startTime: time,
                endTime: minutesToTime(
                    startMinutes + SLOT_DURATION_MINUTES,
                ),
                icsSequence: nextIcsSequence,
                reminder24hSentAt: null,
                updatedAt: new Date(),
            },
        },
    );

    if (updateResult.matchedCount === 0) {
        return {
            ok: false,
            status: 409,
            error: "This booking has already been cancelled.",
        };
    }

    const updatedBooking = {
        ...booking,
        bookingDate: date,
        startTime: time,
        endTime: minutesToTime(startMinutes + SLOT_DURATION_MINUTES),
        icsSequence: nextIcsSequence,
    };

    // The reschedule already succeeded, so a problem signing the manage
    // link or sending the email must not fail the request — log and move
    // on instead. The customer is always emailed, even when staff are the
    // ones who made the change from the admin dashboard.
    try {
        const manageToken = signManageToken(booking._id);

        sendBookingRescheduledEmail(
            updatedBooking,
            manageToken,
            previous,
        ).catch((error) =>
            console.error(
                "Unable to send booking rescheduled email:",
                error,
            ),
        );
    } catch (error) {
        console.error(
            "Unable to prepare booking rescheduled email:",
            error,
        );
    }

    return { ok: true, booking: updatedBooking };
}

async function applyCancel(booking) {
    if (booking.status !== "confirmed") {
        return { ok: true, booking, alreadyCancelled: true };
    }

    const updateResult = await getBookingsCollection().updateOne(
        { _id: booking._id, status: "confirmed" },
        {
            $set: {
                status: "cancelled",
                cancelledAt: new Date(),
                updatedAt: new Date(),
            },
        },
    );

    if (updateResult.matchedCount === 0) {
        return {
            ok: false,
            status: 409,
            error: "This booking has already been cancelled.",
        };
    }

    const cancelledBooking = { ...booking, status: "cancelled" };

    sendBookingCancelledEmail(cancelledBooking).catch((error) =>
        console.error("Unable to send booking cancelled email:", error),
    );

    return { ok: true, booking: cancelledBooking };
}

// ---- Customer-facing (manage-token) endpoints ----------------------------

export async function rescheduleBooking(req, res) {
    const { date, time } = req.body;

    const inputError = validateRescheduleInput(date, time);

    if (inputError) {
        return res.status(400).json({ error: inputError });
    }

    try {
        const booking = await resolveManageableBooking(req.params.token);

        if (!booking) {
            return res.status(404).json({
                error: "This booking link is invalid or has expired.",
            });
        }

        const result = await applyReschedule(booking, date, time);

        if (!result.ok) {
            return res.status(result.status).json({ error: result.error });
        }

        return res.json({ booking: result.booking });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({
                error:
                    "This time slot has just been booked. Please choose another time.",
            });
        }

        console.error("Unable to reschedule booking:", error);

        return res.status(500).json({
            error: "Unable to reschedule booking",
        });
    }
}

export async function cancelBooking(req, res) {
    try {
        const booking = await resolveManageableBooking(req.params.token);

        if (!booking) {
            return res.status(404).json({
                error: "This booking link is invalid or has expired.",
            });
        }

        const result = await applyCancel(booking);

        if (!result.ok) {
            return res.status(result.status).json({ error: result.error });
        }

        return res.json({ booking: result.booking });
    } catch (error) {
        console.error("Unable to cancel booking:", error);

        return res.status(500).json({
            error: "Unable to cancel booking",
        });
    }
}

// ---- Staff-facing (admin dashboard) endpoints ----------------------------
//
// Scoped to req.staffEmail (set by requireStaffAuth) so a broker only ever
// sees or modifies their own bookings — not every booking in the system.

export async function listBookingsForAdmin(req, res) {
    try {
        const bookings = await getBookingsCollection()
            .find({ brokerId: req.staffEmail })
            .sort({ bookingDate: 1, startTime: 1 })
            .toArray();

        return res.json({ bookings });
    } catch (error) {
        console.error("Unable to load bookings:", error);

        return res.status(500).json({
            error: "Unable to load bookings",
        });
    }
}

export async function adminRescheduleBooking(req, res) {
    const { date, time } = req.body;

    const inputError = validateRescheduleInput(date, time);

    if (inputError) {
        return res.status(400).json({ error: inputError });
    }

    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
        return res.status(404).json({ error: "Booking not found" });
    }

    try {
        const booking = await getBookingsCollection().findOne({
            _id: new ObjectId(id),
        });

        // Returning 404 (not 403) for a booking that exists but belongs to
        // a different broker avoids confirming its existence to someone
        // who shouldn't be able to see it in the first place.
        if (!booking || booking.brokerId !== req.staffEmail) {
            return res.status(404).json({ error: "Booking not found" });
        }

        const result = await applyReschedule(booking, date, time);

        if (!result.ok) {
            return res.status(result.status).json({ error: result.error });
        }

        return res.json({ booking: result.booking });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({
                error:
                    "This time slot has just been booked. Please choose another time.",
            });
        }

        console.error("Unable to reschedule booking:", error);

        return res.status(500).json({
            error: "Unable to reschedule booking",
        });
    }
}

export async function adminCancelBooking(req, res) {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
        return res.status(404).json({ error: "Booking not found" });
    }

    try {
        const booking = await getBookingsCollection().findOne({
            _id: new ObjectId(id),
        });

        if (!booking || booking.brokerId !== req.staffEmail) {
            return res.status(404).json({ error: "Booking not found" });
        }

        const result = await applyCancel(booking);

        if (!result.ok) {
            return res.status(result.status).json({ error: result.error });
        }

        return res.json({ booking: result.booking });
    } catch (error) {
        console.error("Unable to cancel booking:", error);

        return res.status(500).json({
            error: "Unable to cancel booking",
        });
    }
}