import { API_URL } from "./apiConfig";

export const API_BASE_URL = `${API_URL}/api/bookings`;

export interface BookingClient {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
}

export interface Booking {
  _id: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  timeZone: string;
  meetingType: "zoom" | "phone";
  note: string;
  client: BookingClient;
  status: "confirmed" | "cancelled";
}

export interface AvailabilityResponse {
  date: string;
  timeZone: string;
  slotDurationMinutes: number;
  slots: string[];
}

export function toApiDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function isPastSlot(date: Date, time: string) {
  const [hours, minutes] = time.split(":").map(Number);

  const slotStart = new Date(date);
  slotStart.setHours(hours, minutes, 0, 0);

  return slotStart.getTime() <= Date.now();
}

async function parseJsonOrThrow(response: Response) {
  const data = await response.json();

  if (!response.ok) {
    const message =
      data.details?.join("\n") || data.error || "Something went wrong";

    throw new Error(message);
  }

  return data;
}

export async function fetchAvailability(
  date: Date,
  signal?: AbortSignal,
): Promise<AvailabilityResponse> {
  const response = await fetch(
    `${API_BASE_URL}/availability?date=${toApiDate(date)}`,
    { signal },
  );

  return parseJsonOrThrow(response);
}

export async function createBooking(payload: {
  date: Date;
  time: string;
  meetingType: "zoom" | "phone";
  note: string;
  client: BookingClient;
}): Promise<{ booking: Booking }> {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      date: toApiDate(payload.date),
      time: payload.time,
      meetingType: payload.meetingType,
      note: payload.note,
      client: payload.client,
    }),
  });

  return parseJsonOrThrow(response);
}

export async function getBookingByToken(
  token: string,
): Promise<{ booking: Booking }> {
  const response = await fetch(
    `${API_BASE_URL}/manage/${encodeURIComponent(token)}`,
  );

  return parseJsonOrThrow(response);
}

export async function rescheduleBooking(
  token: string,
  date: Date,
  time: string,
): Promise<{ booking: Booking }> {
  const response = await fetch(
    `${API_BASE_URL}/manage/${encodeURIComponent(token)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: toApiDate(date), time }),
    },
  );

  return parseJsonOrThrow(response);
}

export async function cancelBooking(
  token: string,
): Promise<{ booking: Booking }> {
  const response = await fetch(
    `${API_BASE_URL}/manage/${encodeURIComponent(token)}`,
    { method: "DELETE" },
  );

  return parseJsonOrThrow(response);
}