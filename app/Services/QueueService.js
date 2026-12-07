import amqplib from "amqplib";

let connection = null;
let channel = null;

async function getChannel() {
    if (channel) return channel;
    connection = await amqplib.connect(process.env.RABBITMQ_URL || "amqp://localhost");
    channel = await connection.createChannel();
    return channel;
}

export default class QueueService {
    static async dispatch(queue, payload) {
        const ch = await getChannel();
        await ch.assertQueue(queue, { durable: true });
        ch.sendToQueue(queue, Buffer.from(JSON.stringify(payload)), {
            persistent: true
        });
    }
}
