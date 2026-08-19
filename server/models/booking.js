import db from "../db/connection.js"

const BOOKINGS_COLLECTION = "booking"

export function getBookingsCollection() {
    return db.collection(BOOKINGS_COLLECTION)
}

export async function getBookingIndexes() {
    const bookings = getBookingsCollection();

    await bookings.createIndex(
        { brokerId: 1, bookingDate: 1, startTime: 1 },
        {
            unique: true,
            partialFilterExpression: { status: "confirmed" },
            name: "unique_confirmed_broker_slot",
        },
    );

    await bookings.createIndex({ bookingDate: 1, brokerId: 1 });
}