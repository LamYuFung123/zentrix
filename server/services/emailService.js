import nodemailer from "nodemailer";

const BUSINESS_NAME = "Secure Finance Group";

let transporter = null;
let warnedNotConfigured = false;

// Lazily builds the SMTP transporter from env vars so the rest of the app
// can boot (and be tested) even before email credentials are configured.
function getTransporter() {
    if (transporter) return transporter;

    const {
        SMTP_HOST,
        SMTP_PORT,
        SMTP_USER,
        SMTP_PASS,
    } = process.env;

    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
        if (!warnedNotConfigured) {
            console.warn(
                "Email is not configured (missing SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS in server/.env). " +
                "Booking emails will be skipped.",
            );
            warnedNotConfigured = true;
        }

        return null;
    }

    transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
        },
    });

    return transporter;
}

function getManageUrl(token) {
    const baseUrl =
        process.env.APP_BASE_URL || "http://localhost:5173";

    return `${baseUrl.replace(/\/$/, "")}/manage-booking?token=${token}`;
}

function formatMeetingType(meetingType) {
    return meetingType === "zoom" ? "Zoom video call" : "phone call";
}

function formatDateTime(booking) {
    const date = new Date(`${booking.bookingDate}T00:00:00`);
    const formattedDate = date.toLocaleDateString("en-AU", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return `${formattedDate} at ${booking.startTime} (${booking.timeZone})`;
}

async function sendMail({ to, subject, html, text }) {
    const client = getTransporter();

    if (!client) return { sent: false };

    try {
        await client.sendMail({
            from: process.env.EMAIL_FROM || process.env.SMTP_USER,
            to,
            subject,
            html,
            text,
        });

        return { sent: true };
    } catch (error) {
        console.error(`Unable to send email ("${subject}"):`, error);

        return { sent: false, error };
    }
}

function wrapHtml(bodyHtml) {
    return `
        <div style="font-family: sans-serif; font-size: 15px; color: #1f2937; line-height: 1.5;">
            ${bodyHtml}
            <p style="margin-top: 24px; color: #6b7280; font-size: 13px;">
                ${BUSINESS_NAME}
            </p>
        </div>
    `;
}

export async function sendBookingConfirmationEmail(booking, manageToken) {
    const manageUrl = getManageUrl(manageToken);
    const when = formatDateTime(booking);

    return sendMail({
        to: booking.client.email,
        subject: `Booking confirmed — ${when}`,
        text:
            `Hi ${booking.client.first_name},\n\n` +
            `Your ${formatMeetingType(booking.meetingType)} is confirmed for ${when}.\n\n` +
            `Need to make changes? Reschedule or cancel here: ${manageUrl}\n\n` +
            `— ${BUSINESS_NAME}`,
        html: wrapHtml(`
            <p>Hi ${booking.client.first_name},</p>
            <p>Your booking is confirmed:</p>
            <p style="padding: 12px 16px; background: #f3f4f6; border-radius: 8px;">
                <strong>${when}</strong><br />
                ${formatMeetingType(booking.meetingType)}
            </p>
            <p>
                Need to make changes? You can
                <a href="${manageUrl}">reschedule or cancel your booking</a> at any time.
            </p>
        `),
    });
}

export async function sendBookingRescheduledEmail(
    booking,
    manageToken,
    previous,
) {
    const manageUrl = getManageUrl(manageToken);
    const when = formatDateTime(booking);
    const previousWhen = formatDateTime(previous);

    return sendMail({
        to: booking.client.email,
        subject: `Booking rescheduled — ${when}`,
        text:
            `Hi ${booking.client.first_name},\n\n` +
            `Your booking has been moved from ${previousWhen} to ${when}.\n\n` +
            `Manage this booking: ${manageUrl}\n\n` +
            `— ${BUSINESS_NAME}`,
        html: wrapHtml(`
            <p>Hi ${booking.client.first_name},</p>
            <p>Your booking has been rescheduled:</p>
            <p style="padding: 12px 16px; background: #f3f4f6; border-radius: 8px;">
                <s style="color: #9ca3af;">${previousWhen}</s><br />
                <strong>${when}</strong><br />
                ${formatMeetingType(booking.meetingType)}
            </p>
            <p>
                Need to make further changes? You can
                <a href="${manageUrl}">reschedule or cancel your booking</a> at any time.
            </p>
        `),
    });
}

export async function sendBookingCancelledEmail(booking) {
    const when = formatDateTime(booking);

    return sendMail({
        to: booking.client.email,
        subject: `Booking cancelled — ${when}`,
        text:
            `Hi ${booking.client.first_name},\n\n` +
            `Your booking for ${when} has been cancelled.\n\n` +
            `If this wasn't you, or you'd like to book a new time, please get in touch.\n\n` +
            `— ${BUSINESS_NAME}`,
        html: wrapHtml(`
            <p>Hi ${booking.client.first_name},</p>
            <p>
                Your booking for <strong>${when}</strong> has been cancelled.
            </p>
            <p>
                If this wasn't you, or you'd like to book a new time, please get in touch.
            </p>
        `),
    });
}