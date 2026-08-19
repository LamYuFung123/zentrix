function escapeIcsText(value) {
    return String(value ?? "")
        .replace(/\\/g, "\\\\")
        .replace(/;/g, "\\;")
        .replace(/,/g, "\\,")
        .replace(/\r\n|\n|\r/g, "\\n");
}

function formatIcsDateTimeUtc(date) {
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function foldLine(line) {
    if (Buffer.byteLength(line, "utf8") <= 75) {
        return line;
    }

    const chunks = [];
    let chunk = "";
    let chunkBytes = 0;
    let isFirstChunk = true;

    for (const char of line) {
        const charBytes = Buffer.byteLength(char, "utf8");
        const limit = isFirstChunk ? 75 : 74;

        if (chunkBytes + charBytes > limit) {
            chunks.push(chunk);
            chunk = "";
            chunkBytes = 0;
            isFirstChunk = false;
        }

        chunk += char;
        chunkBytes += charBytes;
    }

    if (chunk) chunks.push(chunk);

    return chunks.join("\r\n ");
}

export function buildBookingIcsEvent({
    uid,
    sequence,
    startUtc,
    endUtc,
    summary,
    description,
    location,
    organizerEmail,
    organizerName,
}) {
    const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Secure Finance Group//Booking//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `SEQUENCE:${sequence}`,
        `DTSTAMP:${formatIcsDateTimeUtc(new Date())}`,
        `DTSTART:${formatIcsDateTimeUtc(startUtc)}`,
        `DTEND:${formatIcsDateTimeUtc(endUtc)}`,
        `SUMMARY:${escapeIcsText(summary)}`,
        `DESCRIPTION:${escapeIcsText(description)}`,
        `LOCATION:${escapeIcsText(location)}`,
        `ORGANIZER;CN=${escapeIcsText(organizerName)}:mailto:${organizerEmail}`,
        "STATUS:CONFIRMED",
        "TRANSP:OPAQUE",
        "END:VEVENT",
        "END:VCALENDAR",
    ];

    return lines.map(foldLine).join("\r\n") + "\r\n";
}