const MELBOURNE_TIME_ZONE = "Australia/Melbourne";

export function melbourneWallTimeToUtcDate(dateStr, timeStr) {
    const [year, month, day] = dateStr.split("-").map(Number);
    const [hour, minute] = timeStr.split(":").map(Number);

    const guess = new Date(
        Date.UTC(year, month - 1, day, hour, minute, 0),
    );

    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: MELBOURNE_TIME_ZONE,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    }).formatToParts(guess);

    const value = {};
    for (const part of parts) {
        value[part.type] = part.value;
    }

    const guessInterpretedAsMelbourne = Date.UTC(
        Number(value.year),
        Number(value.month) - 1,
        Number(value.day),
        Number(value.hour),
        Number(value.minute),
        Number(value.second),
    );

    const offsetMs = guess.getTime() - guessInterpretedAsMelbourne;

    return new Date(guess.getTime() + offsetMs);
}