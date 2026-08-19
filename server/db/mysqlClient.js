// Drop-in stand-in for a MongoDB `Db` object, backed by a real MySQL
// database (server/db/schema.sql) instead of a Mongo connection. Implements
// the same method shapes this app actually calls (find/findOne/insertOne/
// updateOne/deleteOne/deleteMany/createIndex) so models/ and controllers/
// didn't need to change — only server/db/connection.js decides to use this.
//
// This intentionally does NOT try to be a general Mongo-to-SQL query
// translator — it only supports the specific filter/update shapes this app
// uses (flat equality filters, $set with optional dot-paths into JSON
// columns). See TABLES below for the full column list per table.
import mysql from "mysql2/promise";
import { newObjectId } from "../utils/objectId.js";

const pool = mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
});

// Per-table metadata the shim needs: which columns exist (so find({})
// selects an explicit list rather than `SELECT *`, which would also leak
// the internal `confirmedBrokerId` generated column on `booking`), and
// which of those columns hold JSON that needs stringifying/parsing at the
// boundary.
const TABLES = {
    broker: {
        columns: ["_id", "email", "isActive", "createdAt", "updatedAt"],
        jsonColumns: [],
    },
    client: {
        columns: [
            "_id", "first_name", "last_name", "email", "phone",
            "isActive", "createdAt", "updatedAt",
        ],
        jsonColumns: [],
    },
    booking: {
        columns: [
            "_id", "brokerId", "clientId", "bookingDate", "startTime",
            "endTime", "durationMinutes", "timeZone", "meetingType", "note",
            "client", "status", "icsSequence", "reminder24hSentAt",
            "cancelledAt", "createdAt", "updatedAt",
        ],
        jsonColumns: ["client"],
    },
    contact_message: {
        columns: [
            "_id", "firstName", "surname", "email", "phone", "message",
            "referral", "createdAt",
        ],
        jsonColumns: [],
    },
    meeting: {
        columns: [
            "_id", "source", "granolaNoteId", "title", "transcript",
            "summary", "createdAt", "updatedAt",
        ],
        jsonColumns: ["transcript", "summary"],
    },
    used_login_token: {
        columns: ["_id", "jti", "expiresAt", "usedAt"],
        jsonColumns: [],
    },
};

function quoteIdent(name) {
    return `\`${name}\``;
}

// Translates a MongoDB duplicate-key error shape onto a MySQL one, so the
// `error?.code === 11000` checks already scattered through the controllers
// keep working unchanged.
function translateError(err) {
    if (err?.code === "ER_DUP_ENTRY") {
        const dupError = new Error(err.sqlMessage || "Duplicate entry");
        dupError.code = 11000;
        return dupError;
    }

    return err;
}

function buildWhere(filter = {}) {
    const clauses = [];
    const params = [];

    for (const [key, value] of Object.entries(filter)) {
        if (value === null) {
            clauses.push(`${quoteIdent(key)} IS NULL`);
        } else {
            clauses.push(`${quoteIdent(key)} = ?`);
            params.push(value);
        }
    }

    return {
        sql: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "",
        params,
    };
}

function deserializeRow(table, row) {
    if (!row) return row;

    const { jsonColumns } = TABLES[table];
    const result = { ...row };

    for (const column of jsonColumns) {
        const value = result[column];

        // mysql2 parses JSON columns into objects itself in most configs,
        // but a plain string is handled too so behaviour doesn't depend on
        // driver version/config.
        result[column] =
            typeof value === "string" ? JSON.parse(value) : value;
    }

    return result;
}

function serializeValue(table, column, value) {
    if (TABLES[table].jsonColumns.includes(column)) {
        return JSON.stringify(value);
    }

    return value;
}

function makeCollection(table) {
    const { columns } = TABLES[table];
    const selectColumns = columns.map(quoteIdent).join(", ");

    return {
        find(filter = {}, options = {}) {
            const { projection } = options;
            let sortSpec;

            const cursor = {
                sort(spec) {
                    sortSpec = spec;
                    return cursor;
                },
                async toArray() {
                    const { sql: whereSql, params } = buildWhere(filter);

                    const selectList = projection
                        ? Object.keys(projection)
                            .filter((key) => projection[key])
                            .map(quoteIdent)
                            .join(", ")
                        : selectColumns;

                    let orderSql = "";

                    if (sortSpec) {
                        orderSql =
                            "ORDER BY " +
                            Object.entries(sortSpec)
                                .map(
                                    ([key, dir]) =>
                                        `${quoteIdent(key)} ${dir === -1 ? "DESC" : "ASC"}`,
                                )
                                .join(", ");
                    }

                    const [rows] = await pool.execute(
                        `SELECT ${selectList} FROM ${quoteIdent(table)} ${whereSql} ${orderSql}`,
                        params,
                    );

                    return rows.map((row) => deserializeRow(table, row));
                },
            };

            return cursor;
        },

        async findOne(filter = {}) {
            const { sql: whereSql, params } = buildWhere(filter);

            const [rows] = await pool.execute(
                `SELECT ${selectColumns} FROM ${quoteIdent(table)} ${whereSql} LIMIT 1`,
                params,
            );

            return rows[0] ? deserializeRow(table, rows[0]) : null;
        },

        async insertOne(doc) {
            const _id = doc._id || newObjectId();
            const row = { ...doc, _id };

            const insertColumns = Object.keys(row).filter((key) =>
                columns.includes(key),
            );
            const values = insertColumns.map((key) =>
                serializeValue(table, key, row[key]),
            );

            const sql =
                `INSERT INTO ${quoteIdent(table)} (${insertColumns.map(quoteIdent).join(", ")}) ` +
                `VALUES (${insertColumns.map(() => "?").join(", ")})`;

            try {
                await pool.execute(sql, values);
            } catch (err) {
                throw translateError(err);
            }

            return { insertedId: _id };
        },

        async updateOne(filter, update) {
            return runUpdate(table, filter, update, { limit: 1 });
        },

        async updateMany(filter, update) {
            return runUpdate(table, filter, update, { limit: null });
        },

        async deleteOne(filter) {
            const { sql: whereSql, params } = buildWhere(filter);

            const [result] = await pool.execute(
                `DELETE FROM ${quoteIdent(table)} ${whereSql} LIMIT 1`,
                params,
            );

            return { deletedCount: result.affectedRows };
        },

        async deleteMany(filter) {
            const { sql: whereSql, params } = buildWhere(filter);

            const [result] = await pool.execute(
                `DELETE FROM ${quoteIdent(table)} ${whereSql}`,
                params,
            );

            return { deletedCount: result.affectedRows };
        },

        // Indexes/constraints for every table are defined statically in
        // schema.sql, so there's nothing to do at runtime — this only
        // exists so models/*.js (written against the Mongo driver's
        // create-indexes-on-first-use pattern) don't need to change.
        async createIndex() {
            return "noop";
        },
    };
}

async function runUpdate(table, filter, update, { limit }) {
    const setObj = update.$set || {};
    const { sql: whereSql, params: whereParams } = buildWhere(filter);

    const assignments = [];
    const setParams = [];
    const jsonPatches = {};

    for (const [key, value] of Object.entries(setObj)) {
        if (key.includes(".")) {
            const [column, ...pathParts] = key.split(".");
            jsonPatches[column] ??= {};
            jsonPatches[column][pathParts.join(".")] = value;
        } else {
            assignments.push(`${quoteIdent(key)} = ?`);
            setParams.push(serializeValue(table, key, value));
        }
    }

    for (const [column, patch] of Object.entries(jsonPatches)) {
        const setExpr = Object.keys(patch)
            .map((path) => `'$.${path}', CAST(? AS JSON)`)
            .join(", ");

        assignments.push(
            `${quoteIdent(column)} = JSON_SET(${quoteIdent(column)}, ${setExpr})`,
        );

        for (const value of Object.values(patch)) {
            setParams.push(JSON.stringify(value));
        }
    }

    if (assignments.length === 0) {
        return { matchedCount: 0, modifiedCount: 0 };
    }

    const sql =
        `UPDATE ${quoteIdent(table)} SET ${assignments.join(", ")} ${whereSql}` +
        (limit ? ` LIMIT ${limit}` : "");

    try {
        const [result] = await pool.execute(sql, [...setParams, ...whereParams]);

        return {
            matchedCount: result.affectedRows,
            modifiedCount: result.changedRows,
        };
    } catch (err) {
        throw translateError(err);
    }
}

// Used by models/usedLoginToken.js in place of Mongo's TTL index — see the
// comment in schema.sql for why this can't just be a static index.
//
// Compares against a bound `new Date()` rather than SQL's NOW(): mysql2
// serializes a JS Date using the Node process's local timezone, so
// comparing it against NOW() (evaluated in whatever timezone the MySQL
// *server* is configured with) silently breaks unless the two happen to
// match. Binding both sides through the same JS-Date serialization keeps
// the comparison internally consistent regardless of either timezone.
export async function deleteExpiredRows(table, column) {
    await pool.execute(
        `DELETE FROM ${quoteIdent(table)} WHERE ${quoteIdent(column)} < ?`,
        [new Date()],
    );
}

const db = {
    collection(name) {
        if (!TABLES[name]) {
            throw new Error(`Unknown table for collection "${name}"`);
        }

        return makeCollection(name);
    },
};

export default db;
