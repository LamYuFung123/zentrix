// Small stand-in for the `mongodb` package's ObjectId, used purely as an
// id generator/validator now that we're on MySQL. Ids are 24 hex chars —
// the same shape Mongo ObjectIds had — so every place that already treated
// `_id` as an opaque 24-char hex string (JWT payloads, URL params, JSON
// responses) keeps working unchanged.
import crypto from "crypto";

export function newObjectId() {
    return crypto.randomBytes(12).toString("hex");
}

export function isValidObjectId(value) {
    return typeof value === "string" && /^[0-9a-f]{24}$/i.test(value);
}
