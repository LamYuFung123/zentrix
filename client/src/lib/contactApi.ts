import { API_URL } from "./apiConfig";

const CONTACT_API_URL = `${API_URL}/api/contact`;

export interface ContactSubmission {
  firstName: string;
  surname: string;
  email: string;
  phone: string;
  message: string;
  referral: string;
}

export async function submitContactMessage(
  payload: ContactSubmission,
): Promise<{ message: ContactSubmission }> {
  const response = await fetch(CONTACT_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    const message =
      data.details?.join("\n") || data.error || "Unable to send your message";

    throw new Error(message);
  }

  return data;
}