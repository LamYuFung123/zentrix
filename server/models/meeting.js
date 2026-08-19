import db from "../db/connection.js";

const MEETINGS_COLLECTION = "meeting";

export function getMeetingsCollection() {
  return db.collection(MEETINGS_COLLECTION);
}