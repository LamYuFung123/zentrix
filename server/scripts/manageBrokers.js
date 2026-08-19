// CLI for managing the broker table — there's no admin UI for this, and
// the app can't do anything (bookings, login) until PRIMARY_BROKER_EMAIL
// in server/.env points at an active row here.
//
// Usage:
//   node server/scripts/manageBrokers.js add <email>
//   node server/scripts/manageBrokers.js list
//   node server/scripts/manageBrokers.js deactivate <email>
import { getBrokerIndexes, getBrokersCollection } from "../models/broker.js";
import { newObjectId } from "../utils/objectId.js";

function normalize(email) {
    return String(email || "").trim().toLowerCase();
}

async function add(email) {
    const normalized = normalize(email);

    if (!normalized) {
        console.error("Usage: node server/scripts/manageBrokers.js add <email>");
        return;
    }

    const brokers = getBrokersCollection();
    const existing = await brokers.findOne({ email: normalized });

    if (existing) {
        await brokers.updateOne(
            { _id: existing._id },
            { $set: { isActive: true, updatedAt: new Date() } },
        );
        console.log(`Broker ${normalized} already existed — marked active.`);
        return;
    }

    await brokers.insertOne({
        _id: newObjectId(),
        email: normalized,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
    });

    console.log(`Added broker ${normalized}.`);
}

async function deactivate(email) {
    const normalized = normalize(email);

    if (!normalized) {
        console.error(
            "Usage: node server/scripts/manageBrokers.js deactivate <email>",
        );
        return;
    }

    const brokers = getBrokersCollection();
    const existing = await brokers.findOne({ email: normalized });

    if (!existing) {
        console.error(`No broker found with email ${normalized}.`);
        return;
    }

    await brokers.updateOne(
        { _id: existing._id },
        { $set: { isActive: false, updatedAt: new Date() } },
    );

    console.log(`Deactivated broker ${normalized}.`);
}

async function list() {
    const brokers = await getBrokersCollection().find({}).toArray();

    if (brokers.length === 0) {
        console.log("No brokers yet.");
        return;
    }

    for (const broker of brokers) {
        console.log(`${broker.isActive ? "active  " : "inactive"}  ${broker.email}`);
    }
}

async function main() {
    const [, , command, emailArg] = process.argv;

    await getBrokerIndexes();

    if (command === "add") {
        await add(emailArg);
    } else if (command === "deactivate") {
        await deactivate(emailArg);
    } else if (command === "list") {
        await list();
    } else {
        console.log(
            "Usage: node server/scripts/manageBrokers.js <add|list|deactivate> [email]",
        );
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
