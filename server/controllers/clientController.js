import {
    getClientIndexes,
    getClientsCollection,
} from "../models/client.js";

export async function getClients(req, res) {
  try {
    const clients = await getClientsCollection()
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return res.json(clients);
  } catch (error) {
    console.error("Unable to load clients:", error);

    return res.status(500).json({
      error: "Unable to load clients",
    });
  }
}

class ClientController {
    async findOrCreate(clientDetails, meetingType) {
        await getClientIndexes();

        const clients = getClientsCollection();

        const first_name = clientDetails.first_name.trim();
        const last_name = clientDetails.last_name.trim();
        const email = clientDetails.email.trim();
        const phone = clientDetails.phone.trim();
        let client = await clients.findOne({email});

        if (client) {
            await clients.updateOne(
                { _id: client._id },
                {
                    $set: {
                        updatedAt: new Date(),
                    },
                },
            );

            return client;
        }

        const newClient = {
            first_name,
            last_name,
            email,
            phone,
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