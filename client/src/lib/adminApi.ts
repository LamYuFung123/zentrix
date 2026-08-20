import { toApiDate, type Booking } from "./bookingApi";
import { API_URL } from "./apiConfig";

const ADMIN_API_BASE_URL = `${API_URL}/api/admin`;

export interface ContactMessage {
  _id: string;
  firstName: string;
  surname: string;
  email: string;
  phone: string;
  message: string;
  referral: string;
  createdAt: string;
}

async function parseJsonOrThrow(response: Response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

export async function fetchAdminBookings(): Promise<{ bookings: Booking[] }> {
  const response = await fetch(`${ADMIN_API_BASE_URL}/bookings`, {
    credentials: "include",
  });

  return parseJsonOrThrow(response);
}

export async function adminRescheduleBooking(
  id: string,
  date: Date,
  time: string,
): Promise<{ booking: Booking }> {
  const response = await fetch(
    `${ADMIN_API_BASE_URL}/bookings/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ date: toApiDate(date), time }),
    },
  );

  return parseJsonOrThrow(response);
}

export async function adminCancelBooking(
  id: string,
): Promise<{ booking: Booking }> {
  const response = await fetch(
    `${ADMIN_API_BASE_URL}/bookings/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  return parseJsonOrThrow(response);
}

export async function fetchAdminContactMessages(): Promise<{
  messages: ContactMessage[];
}> {
  const response = await fetch(`${ADMIN_API_BASE_URL}/contact-messages`, {
    credentials: "include",
  });

  return parseJsonOrThrow(response);
}