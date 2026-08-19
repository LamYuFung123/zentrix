import db from "../db/connection.js";

const CONTACT_MESSAGES_COLLECTION = "contact_message";

export function getContactMessagesCollection() {
    return db.collection(CONTACT_MESSAGES_COLLECTION);
}

export async function getContactMessageIndexes() {
    const messages = getContactMessagesCollection();

    await messages.createIndex(
        { createdAt: -1 },
        { name: "contact_message_created_at" },
    );
}