import db from "../db/connection.js";

const BROKERS_COLLECTION = "broker";

export function getBrokersCollection() {
    return db.collection(BROKERS_COLLECTION);
}

export async function getBrokerIndexes() {
    const brokers = getBrokersCollection();

    await brokers.createIndex(
        { email: 1 },
        { unique: true, name: "unique_broker_email" },
    );
}

// Returns true if the given email belongs to an active broker allowed to
// log in to the staff dashboard. This is the single source of truth for
// "who counts as staff" — used by the login flow and by requireStaffAuth,
// so revoking access here takes effect immediately (no server restart).
export async function isStaffEmail(email) {
    const normalized = String(email || "").trim().toLowerCase();

    if (!normalized) return false;

    await getBrokerIndexes();

    const broker = await getBrokersCollection().findOne({
        email: normalized,
        isActive: true,
    });

    return !!broker;
}