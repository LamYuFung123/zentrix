import { API_URL } from "./apiConfig";

const AUTH_API_BASE_URL = `${API_URL}/api/auth`;

async function parseJsonOrThrow(response: Response) {
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
    }

    return data;
}

export async function requestLoginLink(
    email: string,
): Promise<{ message: string }> {
    const response = await fetch(`${AUTH_API_BASE_URL}/request-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
    });

    return parseJsonOrThrow(response);
}

export async function verifyLoginToken(
    token: string,
): Promise<{ email: string }> {
    const response = await fetch(`${AUTH_API_BASE_URL}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token }),
    });

    return parseJsonOrThrow(response);
}

export async function getSession(): Promise<{ email: string }> {
    const response = await fetch(`${AUTH_API_BASE_URL}/session`, {
        credentials: "include",
    });

    return parseJsonOrThrow(response);
}

export async function logout(): Promise<{ message: string }> {
    const response = await fetch(`${AUTH_API_BASE_URL}/logout`, {
        method: "POST",
        credentials: "include",
    });

    return parseJsonOrThrow(response);
}