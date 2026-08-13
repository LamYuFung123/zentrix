import {
    getClientIndexes,
    getClientsCollection,
} from "../models/client.js";

class ClientController {
    async findOrCreate(clientDetails, meetingType) {
        await getClientIndexes();

        const clients = getClientsCollection();

        const name = clientDetails.name.trim();
        const email =
            clientDetails.email?.trim().toLowerCase() || null;
        const phone = clientDetails.phone?.trim() || null;

        // Zoom uses email as the client identifier.
        // Phone meetings use phone as the client identifier.
        const lookup =
            meetingType === "zoom"
                ? { email }
                : { phone };

        let client = await clients.findOne(lookup);

        if (client) {
            await clients.updateOne(
                { _id: client._id },
                {
                    $set: {
                        name,
                        ...(email ? { email } : {}),
                        ...(phone ? { phone } : {}),
                        updatedAt: new Date(),
                    },
                },
            );

            return client;
        }

        const newClient = {
            name,
            ...(email ? { email } : {}),
            ...(phone ? { phone } : {}),
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await clients.insertOne(newClient);

        return {
            ...newClient,
            _id: result.insertedId,
        };

    }
}

const clientController = new ClientController();

export default clientController;