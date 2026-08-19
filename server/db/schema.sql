-- MySQL schema for the app, replacing the MongoDB collections previously
-- used in server/models/*.js. Column names deliberately match the JS
-- object keys the app already reads/writes (including the mixed
-- camelCase/snake_case that existed in the Mongo documents), so the data
-- access shim in server/db/mysqlClient.js can pass values straight through
-- without a name-mapping layer.
--
-- Run this once against a fresh database, e.g.:
--   mysql -u <user> -p <database> < server/db/schema.sql

CREATE TABLE IF NOT EXISTS broker (
    _id         CHAR(24)     NOT NULL PRIMARY KEY,
    email       VARCHAR(255) NOT NULL,
    isActive    TINYINT(1)   NOT NULL DEFAULT 1,
    createdAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_broker_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS client (
    _id         CHAR(24)     NOT NULL PRIMARY KEY,
    first_name  VARCHAR(255) NOT NULL,
    last_name   VARCHAR(255) NOT NULL,
    email       VARCHAR(255) NULL,
    phone       VARCHAR(50)  NULL,
    isActive    TINYINT(1)   NOT NULL DEFAULT 1,
    createdAt   DATETIME     NOT NULL,
    updatedAt   DATETIME     NOT NULL,
    -- NULL values don't collide in a MySQL UNIQUE index, matching the
    -- original Mongo "sparse unique" indexes on these fields.
    UNIQUE KEY unique_client_email (email),
    UNIQUE KEY unique_client_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS booking (
    _id                CHAR(24)     NOT NULL PRIMARY KEY,
    brokerId           VARCHAR(255) NOT NULL,
    clientId           CHAR(24)     NOT NULL,
    bookingDate        VARCHAR(10)  NOT NULL, -- YYYY-MM-DD, kept as text: the
                                               -- app already does its own
                                               -- string comparisons on this.
    startTime          VARCHAR(5)   NOT NULL, -- HH:MM
    endTime            VARCHAR(5)   NOT NULL,
    durationMinutes    INT          NOT NULL,
    timeZone           VARCHAR(64)  NOT NULL,
    meetingType        VARCHAR(20)  NOT NULL,
    note               TEXT         NULL,
    -- Snapshot of the client's details at booking time (kept separate from
    -- the `client` table on purpose — matches the original Mongo document).
    client             JSON         NOT NULL,
    status             VARCHAR(20)  NOT NULL,
    icsSequence        INT          NOT NULL DEFAULT 0,
    reminder24hSentAt  DATETIME     NULL,
    cancelledAt        DATETIME     NULL,
    createdAt          DATETIME     NOT NULL,
    updatedAt          DATETIME     NOT NULL,
    -- MySQL has no partial/filtered unique index, unlike the Mongo index
    -- this replaces (unique only among status:"confirmed" bookings). This
    -- generated column is NULL for any non-confirmed row, and MySQL never
    -- treats two NULLs as a duplicate in a UNIQUE index — so the
    -- constraint below only ever fires across confirmed bookings, exactly
    -- reproducing the old partialFilterExpression behaviour.
    confirmedBrokerId VARCHAR(255) GENERATED ALWAYS AS (
        CASE WHEN status = 'confirmed' THEN brokerId ELSE NULL END
    ) STORED,
    UNIQUE KEY unique_confirmed_broker_slot (confirmedBrokerId, bookingDate, startTime),
    KEY idx_bookingDate_brokerId (bookingDate, brokerId),
    CONSTRAINT fk_booking_clientId FOREIGN KEY (clientId) REFERENCES client(_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS contact_message (
    _id         CHAR(24)     NOT NULL PRIMARY KEY,
    firstName   VARCHAR(255) NOT NULL,
    surname     VARCHAR(255) NOT NULL,
    email       VARCHAR(255) NOT NULL,
    phone       VARCHAR(50)  NULL,
    message     TEXT         NOT NULL,
    referral    VARCHAR(255) NULL,
    createdAt   DATETIME     NOT NULL,
    KEY idx_contact_message_created_at (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS meeting (
    _id            CHAR(24)     NOT NULL PRIMARY KEY,
    source         VARCHAR(50)  NULL,
    granolaNoteId  VARCHAR(255) NULL,
    title          VARCHAR(255) NULL,
    transcript     JSON         NULL,
    summary        JSON         NULL,
    createdAt      DATETIME     NOT NULL,
    updatedAt      DATETIME     NOT NULL,
    KEY idx_meeting_created_at (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS used_login_token (
    _id        CHAR(24)     NOT NULL PRIMARY KEY,
    jti        VARCHAR(255) NOT NULL,
    expiresAt  DATETIME     NOT NULL,
    usedAt     DATETIME     NOT NULL,
    UNIQUE KEY unique_jti (jti)
    -- Mongo auto-expired these via a TTL index (expireAfterSeconds: 0).
    -- MySQL has no equivalent without the event scheduler (usually
    -- unavailable on shared hosting), so mysqlClient.js does an
    -- opportunistic `DELETE ... WHERE expiresAt < NOW()` instead — see
    -- getUsedLoginTokenIndexes() in models/usedLoginToken.js.
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
