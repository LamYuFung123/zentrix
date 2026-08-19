// Loads server/db/schema.sql through the mysql2 driver — a fallback for
// hosts (like IE cPanel's jailshell) where the `mysql` CLI binary isn't
// available, even though the server itself is.
//
// Usage: node server/scripts/runSchema.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mysql from "mysql2/promise";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

const schemaPath = path.join(__dirname, "../db/schema.sql");
const schemaSql = fs.readFileSync(schemaPath, "utf8");

async function main() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        multipleStatements: true,
    });

    try {
        await connection.query(schemaSql);
        console.log(`Schema applied to ${process.env.DB_NAME}.`);
    } finally {
        await connection.end();
    }
}

main().catch((error) => {
    console.error("Unable to apply schema:", error);
    process.exit(1);
});
