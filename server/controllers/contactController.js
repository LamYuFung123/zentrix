import {
    sendContactAcknowledgementEmail,
    sendContactNotificationEmail,
} from "../services/emailService.js";

function validateContactInput(body) {
    const { firstName, surname, email, message } = body;
    const errors = [];

    if (!firstName?.trim()) errors.push("first name is required");
    if (!surname?.trim()) errors.push("surname is required");
    if (!email?.trim()) errors.push("email is required");
    if (!message?.trim()) errors.push("message is required");

    return errors;
}

export async function submitContactMessage(req, res) {
    const errors = validateContactInput(req.body);

    if (errors.length > 0) {
        return res.status(400).json({
            error: "Invalid message",
            details: errors,
        });
    }

    const { firstName, surname, email, phone, message, referral } = req.body;

    const contactMessage = {
        firstName: firstName.trim(),
        surname: surname.trim(),
        email: email.trim(),
        phone: phone?.trim() || "",
        message: message.trim(),
        referral: referral?.trim() || "",
    };

    try {
        const [notification, acknowledgement] = await Promise.all([
            sendContactNotificationEmail(contactMessage),
            sendContactAcknowledgementEmail(contactMessage),
        ]);

        if (!notification.sent && !acknowledgement.sent) {
            console.error(
                "Unable to send contact form emails (SMTP not configured or both sends failed).",
            );

            return res.status(502).json({
                error:
                    "Unable to send your message right now. Please try again or call us directly.",
            });
        }

        return res.status(201).json({ message: contactMessage });
    } catch (error) {
        console.error("Unable to send contact form emails:", error);

        return res.status(500).json({ error: "Unable to send your message" });
    }
}