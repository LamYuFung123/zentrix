import {
    getContactMessageIndexes,
    getContactMessagesCollection,
} from "../models/contactMessage.js";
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

    try {
        await getContactMessageIndexes();

        const { firstName, surname, email, phone, message, referral } =
            req.body;

        const contactMessage = {
            firstName: firstName.trim(),
            surname: surname.trim(),
            email: email.trim(),
            phone: phone?.trim() || "",
            message: message.trim(),
            referral: referral?.trim() || "",
            createdAt: new Date(),
        };

        const result = await getContactMessagesCollection().insertOne(
            contactMessage,
        );

        const savedMessage = {
            ...contactMessage,
            _id: result.insertedId,
        };

        // The message is already saved at this point, so a problem sending
        // either email must never turn into a failed request — log and
        // move on instead, same as booking creation.
        sendContactNotificationEmail(savedMessage).catch((error) =>
            console.error(
                "Unable to send contact notification email:",
                error,
            ),
        );

        sendContactAcknowledgementEmail(savedMessage).catch((error) =>
            console.error(
                "Unable to send contact acknowledgement email:",
                error,
            ),
        );

        return res.status(201).json({ message: savedMessage });
    } catch (error) {
        console.error("Unable to save contact message:", error);

        return res.status(500).json({
            error: "Unable to send your message",
        });
    }
}

export async function listContactMessagesForAdmin(req, res) {
    try {
        const messages = await getContactMessagesCollection()
            .find({})
            .sort({ createdAt: -1 })
            .toArray();

        return res.json({ messages });
    } catch (error) {
        console.error("Unable to load contact messages:", error);

        return res.status(500).json({
            error: "Unable to load contact messages",
        });
    }
}