import amqplib from "amqplib";

// Mutable connection state encapsulated in a closure (B3: no module-level let)
const state = { connection: null, channel: null };

async function getChannel() {
    if (state.channel) return state.channel;
    try {
        state.connection = await amqplib.connect(process.env.RABBITMQ_URL || "amqp://localhost");
        state.channel = await state.connection.createChannel();
        return state.channel;
    } catch (err) {
        state.connection = null;
        state.channel = null;
        throw new Error(`QueueService: failed to connect to RabbitMQ — ${err.message}`);
    }
}

export default class QueueService {
    static async dispatch(queue, payload) {
        try {
            const ch = await getChannel();
            await ch.assertQueue(queue, { durable: true });
            ch.sendToQueue(queue, Buffer.from(JSON.stringify(payload)), {
                persistent: true
            });
        } catch (err) {
            // Reset channel so the next call retries the connection
            state.channel = null;
            console.error(`QueueService.dispatch error (queue=${queue}):`, err.message);
            throw err;
        }
    }
}
