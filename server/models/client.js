import db from "../db/connection.js";

const CLIENTS_COLLECTION = "client";

export function getClientsCollection() {
    return db.collection(CLIENTS_COLLECTION);
}

export async function getClientIndexes() {
    const clients = getClientsCollection();

    await clients.createIndex(
        { email: 1 },
        {
            unique: true,
            sparse: true,
            name: "unique_client_email",
        },
    );

    await clients.createIndex(
        { phone: 1 },
        {
            unique: true,
            sparse: true,
            name: "unique_client_phone",
        },
    );
}