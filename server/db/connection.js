import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

// This host (IE cPanel) doesn't run MongoDB and blocks outbound access to
// any MongoDB Atlas cluster, so the app runs on MySQL instead — the
// database cPanel actually provisions. mysqlClient.js exposes the same
// find/findOne/insertOne/updateOne/... shape models/*.js already used, so
// nothing outside server/db/ needed to know the difference. See
// server/db/schema.sql for the table definitions and the DB_* vars
// required in server/.env.
for (const name of ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"]) {
    if (!process.env[name]) {
        console.warn(
            `${name} is not set in server/.env — the MySQL connection will likely fail. ` +
            "See server/db/schema.sql for setup notes.",
        );
    }
}

const { default: db } = await import("./mysqlClient.js");

export default db;
