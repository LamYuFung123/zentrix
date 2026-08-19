import nodemailer from "nodemailer";
import { buildBookingIcsEvent } from "../utils/icsBuilder.js";
import { melbourneWallTimeToUtcDate } from "../utils/melbourneTime.js";

const BUSINESS_NAME = "Secure Finance Group";
const ICS_UID_DOMAIN = "securefinancegroup.com.au";

const COLORS = {
    brand: "#0a2772",
    brandDark: "#071d55",
    brandLight: "#edf1f8",
    text: "#17212b",
    textMuted: "#68727c",
    border: "#e5e7eb",
    surfaceMuted: "#f9fafb",
    pageBg: "#f3f4f6",
};

const FONT_STACK =
    "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

let transporter = null;
let warnedNotConfigured = false;
let warnedBusinessEmailNotConfigured = false;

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

function getBookingUrl() {
    const baseUrl =
        process.env.APP_BASE_URL || "http://localhost:5173";

    return `${baseUrl.replace(/\/$/, "")}/book`;
}

function formatMeetingType(meetingType) {
    return meetingType === "zoom" ? "Zoom video call" : "Phone call";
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

async function sendMail({ to, subject, html, text, icalEvent }) {
    const client = getTransporter();

    if (!client) return { sent: false };

    try {
        await client.sendMail({
            from: `"${BUSINESS_NAME}" <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
            to,
            subject,
            html,
            text,
            ...(icalEvent ? { icalEvent } : {}),
        });

        return { sent: true };
    } catch (error) {
        console.error(`Unable to send email ("${subject}"):`, error);

        return { sent: false, error };
    }
}

function buildBookingIcs(booking) {
    const startUtc = melbourneWallTimeToUtcDate(
        booking.bookingDate,
        booking.startTime,
    );
    const endUtc = melbourneWallTimeToUtcDate(
        booking.bookingDate,
        booking.endTime,
    );

    return buildBookingIcsEvent({
        uid: `${booking._id}@${ICS_UID_DOMAIN}`,
        sequence: booking.icsSequence ?? 0,
        startUtc,
        endUtc,
        summary: `${formatMeetingType(booking.meetingType)} with ${BUSINESS_NAME}`,
        description:
            `Appointment with ${BUSINESS_NAME}.\n` +
            `${formatMeetingType(booking.meetingType)} — ${formatDateTime(booking)}.` +
            (booking.note ? `\n\nNote: ${booking.note}` : ""),
        location:
            booking.meetingType === "zoom"
                ? "Zoom (link sent separately)"
                : "Phone call",
        organizerEmail: booking.brokerId,
        organizerName: BUSINESS_NAME,
    });
}

function buildIcalEventOption(booking) {
    return {
        method: "PUBLISH",
        content: buildBookingIcs(booking),
    };
}


// ---- HTML template helpers -------------------------------------------
//
// Email clients have poor CSS support, so everything below is table-based
// layout with inline styles rather than a stylesheet/flexbox.

function renderButton(label, url) {
    if (!label || !url) return "";

    return `
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:24px;">
            <tr>
                <td style="border-radius:8px; background-color:${COLORS.brand};">
                    <a
                        href="${url}"
                        style="display:inline-block; padding:13px 28px; font-family:${FONT_STACK}; font-size:14px; font-weight:600; color:#ffffff; text-decoration:none;"
                    >
                        ${label}
                    </a>
                </td>
            </tr>
        </table>
    `;
}

function renderDetailCard(rows) {
    const rowsHtml = rows
        .map(
            (row) => `
                <tr>
                    <td style="padding:6px 0; font-family:${FONT_STACK}; font-size:13px; color:${COLORS.textMuted}; vertical-align:top; white-space:nowrap;">
                        ${row.label}
                    </td>
                    <td style="padding:6px 0 6px 16px; font-family:${FONT_STACK}; font-size:14px; font-weight:${row.strong ? 600 : 400}; color:${row.strong ? COLORS.brand : COLORS.text}; text-align:right;">
                        ${row.value}
                    </td>
                </tr>
            `,
        )
        .join("");

    return `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${COLORS.brandLight}; border-radius:10px; margin:20px 0;">
            <tr>
                <td style="padding:16px 20px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                        ${rowsHtml}
                    </table>
                </td>
            </tr>
        </table>
    `;
}

function renderChangeCard(previousWhen, newWhen, meetingType) {
    return `
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${COLORS.brandLight}; border-radius:10px; margin:20px 0;">
            <tr>
                <td style="padding:16px 20px; font-family:${FONT_STACK};">
                    <div style="font-size:13px; color:${COLORS.textMuted}; text-decoration:line-through; margin-bottom:4px;">
                        ${previousWhen}
                    </div>
                    <div style="font-size:16px; font-weight:700; color:${COLORS.brand}; margin-bottom:4px;">
                        ${newWhen}
                    </div>
                    <div style="font-size:13px; color:${COLORS.textMuted};">
                        ${meetingType}
                    </div>
                </td>
            </tr>
        </table>
    `;
}

function renderEmail({ heading, introText, bodyHtml, ctaLabel, ctaUrl, footerText }) {
    return `
        <div style="background-color:${COLORS.pageBg}; padding:32px 16px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" align="center" style="max-width:560px; margin:0 auto; background-color:#ffffff; border-radius:14px; overflow:hidden; border:1px solid ${COLORS.border};">
                <tr>
                    <td style="background-color:${COLORS.brand}; padding:24px 32px;">
                        <span style="font-family:${FONT_STACK}; font-size:18px; font-weight:700; letter-spacing:-0.01em; color:#ffffff;">
                            ${BUSINESS_NAME}
                        </span>
                    </td>
                </tr>
                <tr>
                    <td style="padding:32px;">
                        <h1 style="margin:0 0 12px; font-family:${FONT_STACK}; font-size:20px; font-weight:700; color:${COLORS.text};">
                            ${heading}
                        </h1>
                        ${introText ? `<p style="margin:0; font-family:${FONT_STACK}; font-size:14px; line-height:1.5; color:${COLORS.textMuted};">${introText}</p>` : ""}
                        ${bodyHtml || ""}
                        ${renderButton(ctaLabel, ctaUrl)}
                    </td>
                </tr>
                <tr>
                    <td style="padding:18px 32px; background-color:${COLORS.surfaceMuted}; border-top:1px solid ${COLORS.border};">
                        <p style="margin:0; font-family:${FONT_STACK}; font-size:12px; color:${COLORS.textMuted};">
                            ${footerText || `${BUSINESS_NAME} · This is an automated message, please don't reply directly to this email.`}
                        </p>
                    </td>
                </tr>
            </table>
        </div>
    `;
}

// ---- Customer-facing emails --------------------------------------------

export async function sendBookingConfirmationEmail(booking, manageToken) {
    const manageUrl = getManageUrl(manageToken);
    const when = formatDateTime(booking);

    const detailCard = renderDetailCard([
        { label: "Date & time", value: when, strong: true },
        { label: "Meeting", value: formatMeetingType(booking.meetingType) },
    ]);

    return sendMail({
        to: booking.client.email,
        subject: `Booking confirmed — ${when}`,
        text:
            `Hi ${booking.client.first_name},\n\n` +
            `Your ${formatMeetingType(booking.meetingType)} is confirmed for ${when}.\n\n` +
            `Need to make changes? Reschedule or cancel here: ${manageUrl}\n\n` +
            `— ${BUSINESS_NAME}`,
        html: renderEmail({
            heading: "Your booking is confirmed",
            introText: `Hi ${booking.client.first_name}, here are your appointment details.`,
            bodyHtml: detailCard,
            ctaLabel: "Manage your booking",
            ctaUrl: manageUrl,
        }),
        icalEvent: buildIcalEventOption(booking),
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
        html: renderEmail({
            heading: "Your booking has been rescheduled",
            introText: `Hi ${booking.client.first_name}, your new appointment time is below.`,
            bodyHtml: renderChangeCard(
                previousWhen,
                when,
                formatMeetingType(booking.meetingType),
            ),
            ctaLabel: "Manage your booking",
            ctaUrl: manageUrl,
        }),
        icalEvent: buildIcalEventOption(booking),
    });
}

export async function sendBookingCancelledEmail(booking) {
    const when = formatDateTime(booking);

    const detailCard = renderDetailCard([
        { label: "Date & time", value: when },
        { label: "Meeting", value: formatMeetingType(booking.meetingType) },
    ]);

    return sendMail({
        to: booking.client.email,
        subject: `Booking cancelled — ${when}`,
        text:
            `Hi ${booking.client.first_name},\n\n` +
            `Your booking for ${when} has been cancelled.\n\n` +
            `If this wasn't you, or you'd like to book a new time, please get in touch.\n\n` +
            `— ${BUSINESS_NAME}`,
        html: renderEmail({
            heading: "Booking cancelled",
            introText: `Hi ${booking.client.first_name}, this booking has been cancelled.`,
            bodyHtml: detailCard,
            ctaLabel: "Book a new time",
            ctaUrl: getBookingUrl(),
        }),
    });
}

// ---- Internal notification ---------------------------------------------
//
// Sent to the business inbox whenever a new booking comes in, so it never
// depends on anyone checking the database.

export async function sendBusinessNotificationEmail(booking, manageToken) {
    const businessEmail = process.env.SMTP_USER;

    if (!businessEmail) {
        if (!warnedBusinessEmailNotConfigured) {
            console.warn(
                "SMTP_USER is not set in server/.env — skipping the new-booking notification email.",
            );
            warnedBusinessEmailNotConfigured = true;
        }

        return { sent: false };
    }

    const when = formatDateTime(booking);
    const manageUrl = manageToken ? getManageUrl(manageToken) : null;
    const clientName = `${booking.client.first_name} ${booking.client.last_name}`;

    const detailRows = [
        { label: "Date & time", value: when, strong: true },
        { label: "Meeting", value: formatMeetingType(booking.meetingType) },
        { label: "Client", value: clientName },
        { label: "Email", value: booking.client.email },
        { label: "Phone", value: booking.client.phone },
    ];

    if (booking.note) {
        detailRows.push({ label: "Note", value: booking.note });
    }

    return sendMail({
        to: businessEmail,
        subject: `New booking — ${clientName}, ${when}`,
        text:
            `New booking received.\n\n` +
            `Client: ${clientName}\n` +
            `Email: ${booking.client.email}\n` +
            `Phone: ${booking.client.phone}\n` +
            `When: ${when}\n` +
            `Meeting: ${formatMeetingType(booking.meetingType)}\n` +
            (booking.note ? `Note: ${booking.note}\n` : "") +
            (manageUrl ? `\nManage this booking: ${manageUrl}\n` : ""),
        html: renderEmail({
            heading: "New booking received",
            introText: "A client just booked a new appointment.",
            bodyHtml: renderDetailCard(detailRows),
            ctaLabel: manageUrl ? "View / manage booking" : undefined,
            ctaUrl: manageUrl,
        }),
    });
}

export async function sendStaffLoginEmail(email, loginUrl, expiresInMinutes) {
    return sendMail({
        to: email,
        subject: `${BUSINESS_NAME} — your login link`,
        text:
            `Click below to log in to the ${BUSINESS_NAME} staff dashboard.\n\n` +
            `${loginUrl}\n\n` +
            `This link expires in ${expiresInMinutes} minutes and can only be used once. ` +
            `If you didn't request this, you can ignore this email.`,
        html: `
            <div style="background-color:${COLORS.pageBg}; padding:32px 16px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" align="center" style="max-width:520px; margin:0 auto; background-color:#ffffff; border-radius:14px; overflow:hidden; border:1px solid ${COLORS.border};">
                    <tr>
                        <td style="background-color:${COLORS.brand}; padding:24px 32px;">
                            <span style="font-family:${FONT_STACK}; font-size:18px; font-weight:700; color:#ffffff;">${BUSINESS_NAME}</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px;">
                            <h1 style="margin:0 0 12px; font-family:${FONT_STACK}; font-size:20px; font-weight:700; color:${COLORS.text};">
                                Your login link
                            </h1>
                            <p style="margin:0 0 20px; font-family:${FONT_STACK}; font-size:14px; line-height:1.5; color:${COLORS.textMuted};">
                                Click the button below to sign in to the staff dashboard. This link expires in ${expiresInMinutes} minutes and can only be used once.
                            </p>
                            <table role="presentation" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="border-radius:8px; background-color:${COLORS.brand};">
                                        <a
                                            href="${loginUrl}"
                                            style="display:inline-block; padding:13px 28px; font-family:${FONT_STACK}; font-size:14px; font-weight:600; color:#ffffff; text-decoration:none;"
                                        >
                                            Log in
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            <p style="margin:20px 0 0; font-family:${FONT_STACK}; font-size:12px; color:${COLORS.textMuted};">
                                If you didn't request this, you can safely ignore this email.
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:18px 32px; background-color:${COLORS.surfaceMuted}; border-top:1px solid ${COLORS.border};">
                            <p style="margin:0; font-family:${FONT_STACK}; font-size:12px; color:${COLORS.textMuted};">
                                ${BUSINESS_NAME} · This is an automated message.
                            </p>
                        </td>
                    </tr>
                </table>
            </div>
        `,
    });
}
// ---- Contact-form emails -------------------------------------------------

export async function sendContactNotificationEmail(contactMessage) {
    const businessEmail = process.env.SMTP_USER;

    if (!businessEmail) {
        if (!warnedBusinessEmailNotConfigured) {
            console.warn(
                "SMTP_USER is not set in server/.env — skipping the new-enquiry notification email.",
            );
            warnedBusinessEmailNotConfigured = true;
        }

        return { sent: false };
    }

    const fullName = `${contactMessage.firstName} ${contactMessage.surname}`;

    const detailRows = [
        { label: "Name", value: fullName, strong: true },
        { label: "Email", value: contactMessage.email },
    ];

    if (contactMessage.phone) {
        detailRows.push({ label: "Phone", value: contactMessage.phone });
    }

    if (contactMessage.referral) {
        detailRows.push({ label: "Found us via", value: contactMessage.referral });
    }

    const messageBlock = `
        <p style="margin:16px 0 0; font-family:${FONT_STACK}; font-size:14px; line-height:1.5; color:${COLORS.text}; white-space:pre-wrap;">
            ${contactMessage.message}
        </p>
    `;

    return sendMail({
        to: businessEmail,
        subject: `New contact form enquiry — ${fullName}`,
        text:
            `New enquiry received via the contact form.\n\n` +
            `Name: ${fullName}\n` +
            `Email: ${contactMessage.email}\n` +
            (contactMessage.phone ? `Phone: ${contactMessage.phone}\n` : "") +
            (contactMessage.referral
                ? `Found us via: ${contactMessage.referral}\n`
                : "") +
            `\nMessage:\n${contactMessage.message}\n`,
        html: renderEmail({
            heading: "New contact form enquiry",
            introText: "Someone just submitted the contact form on the website.",
            bodyHtml: renderDetailCard(detailRows) + messageBlock,
            ctaLabel: "Reply by email",
            ctaUrl: `mailto:${contactMessage.email}`,
        }),
    });
}

export async function sendContactAcknowledgementEmail(contactMessage) {
    return sendMail({
        to: contactMessage.email,
        subject: `We've received your message — ${BUSINESS_NAME}`,
        text:
            `Hi ${contactMessage.firstName},\n\n` +
            `Thanks for getting in touch — we've received your message and will be in ` +
            `touch soon.\n\n` +
            `Your message:\n${contactMessage.message}\n\n` +
            `In the meantime, you're welcome to book a time directly: ${getBookingUrl()}\n\n` +
            `— ${BUSINESS_NAME}`,
        html: renderEmail({
            heading: "Thanks for reaching out",
            introText: `Hi ${contactMessage.firstName}, we've received your message and will be in touch soon.`,
            bodyHtml: `
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${COLORS.brandLight}; border-radius:10px; margin:20px 0;">
                    <tr>
                        <td style="padding:16px 20px; font-family:${FONT_STACK}; font-size:14px; line-height:1.5; color:${COLORS.text}; white-space:pre-wrap;">
                            ${contactMessage.message}
                        </td>
                    </tr>
                </table>
            `,
            ctaLabel: "Book a meeting instead",
            ctaUrl: getBookingUrl(),
        }),
    });
}

export async function sendBookingReminderEmail(booking, manageToken) {
    const manageUrl = getManageUrl(manageToken);
    const when = formatDateTime(booking);

    const detailCard = renderDetailCard([
        { label: "Date & time", value: when, strong: true },
        { label: "Meeting", value: formatMeetingType(booking.meetingType) },
    ]);

    return sendMail({
        to: booking.client.email,
        subject: `Reminder: your appointment is coming up — ${when}`,
        text:
            `Hi ${booking.client.first_name},\n\n` +
            `Just a reminder that your ${formatMeetingType(booking.meetingType)} is coming up: ${when}.\n\n` +
            `Need to make changes? Reschedule or cancel here: ${manageUrl}\n\n` +
            `— ${BUSINESS_NAME}`,
        html: renderEmail({
            heading: "Your appointment is coming up",
            introText: `Hi ${booking.client.first_name}, just a reminder about your upcoming appointment.`,
            bodyHtml: detailCard,
            ctaLabel: "Manage your booking",
            ctaUrl: manageUrl,
        }),
    });
}